import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, RefreshCw, CheckCircle2, ShieldAlert } from 'lucide-react';
import { searchGlobal } from '../../services/api';
import { SearchResultItem } from '../../types';
import { RiskBadge } from '../common/RiskBadge';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timeStr, setTimeStr] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeStr(new Date().toLocaleTimeString());
    }, 1000);
    setTimeStr(new Date().toLocaleTimeString());
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setQuery(q);
    if (q.trim().length >= 2) {
      setLoading(true);
      try {
        const res = await searchGlobal(q);
        setResults(res.results);
        setIsOpen(true);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    } else {
      setResults([]);
      setIsOpen(false);
    }
  };

  const handleSelectResult = (item: SearchResultItem) => {
    setIsOpen(false);
    setQuery('');
    if (item.type === 'transaction') {
      navigate(`/transactions/${item.id}`);
    } else {
      navigate(`/rings/${item.id}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query.trim()) {
      navigate(`/transactions?search=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
    }
  };

  return (
    <header className="h-16 bg-[#0F1523]/90 backdrop-blur border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Global Search Bar */}
      <div className="relative w-96" ref={searchRef}>
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={handleSearchChange}
            onKeyDown={handleKeyDown}
            placeholder="Search Transaction ID or Ring ID (e.g. 3520953)..."
            className="w-full bg-slate-900 border border-slate-700/80 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
          />
          {loading && (
            <RefreshCw className="w-3.5 h-3.5 text-slate-400 animate-spin absolute right-3" />
          )}
        </div>

        {/* Dropdown Results */}
        {isOpen && (
          <div className="absolute top-full mt-2 w-full bg-[#111827] border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 max-h-80 overflow-y-auto">
            {results.length > 0 ? (
              <div className="p-1">
                {results.map((res) => (
                  <button
                    key={`${res.type}-${res.id}`}
                    onClick={() => handleSelectResult(res)}
                    className="w-full text-left p-2.5 rounded-lg hover:bg-slate-800/80 flex items-center justify-between transition-all border-b border-slate-800/50 last:border-0"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-white">{res.title}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 uppercase font-mono">
                          {res.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{res.subtitle}</p>
                    </div>
                    <RiskBadge level={res.risk_level} score={res.risk_score} showScore />
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-xs text-slate-400">
                No matching transactions or abuse rings found.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Header Right Actions */}
      <div className="flex items-center gap-5 text-xs">
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-800 rounded-full">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-slate-300 font-mono text-[11px]">API Engine: ONLINE</span>
        </div>

        <div className="text-slate-400 font-mono text-[11px]">
          <span className="text-slate-500">Live Time:</span> {timeStr}
        </div>

        <div className="flex items-center gap-2 border-l border-slate-800 pl-5">
          <div className="w-8 h-8 rounded-full bg-blue-900/40 border border-blue-700/50 flex items-center justify-center font-bold text-xs text-blue-300">
            RA
          </div>
          <div>
            <p className="font-medium text-slate-200 text-xs">Risk Ops Analyst</p>
            <p className="text-[10px] text-slate-500 font-mono">Tier-1 Investigation</p>
          </div>
        </div>
      </div>
    </header>
  );
};
