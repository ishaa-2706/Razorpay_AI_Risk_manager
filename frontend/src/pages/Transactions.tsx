import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, RefreshCw, ArrowUpDown, AlertTriangle, RotateCcw } from 'lucide-react';
import { fetchTransactions } from '../services/api';
import { TransactionPaginatedResponse } from '../types';
import { RiskBadge } from '../components/common/RiskBadge';
import { PriorityBadge } from '../components/common/PriorityBadge';
import { RingClassBadge } from '../components/common/RingClassBadge';
import { Pagination } from '../components/common/Pagination';

export const Transactions: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [data, setData] = useState<TransactionPaginatedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [riskLevel, setRiskLevel] = useState(searchParams.get('risk_level') || '');
  const [priority, setPriority] = useState(searchParams.get('priority') || '');
  const [ringClass, setRingClass] = useState(searchParams.get('ring_class') || '');
  const [minScore, setMinScore] = useState<string>(searchParams.get('min_score') || '');
  const [maxScore, setMaxScore] = useState<string>(searchParams.get('max_score') || '');
  const [sortBy, setSortBy] = useState('final_risk_score');
  const [sortOrder, setSortOrder] = useState('desc');

  const loadData = () => {
    setLoading(true);
    setError(null);
    fetchTransactions({
      page,
      limit: 50,
      search: search.trim(),
      risk_level: riskLevel,
      priority,
      ring_class: ringClass,
      min_score: minScore !== '' ? Number(minScore) : undefined,
      max_score: maxScore !== '' ? Number(maxScore) : undefined,
      sort_by: sortBy,
      sort_order: sortOrder
    })
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to fetch transactions from server');
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, [page, riskLevel, priority, ringClass, sortBy, sortOrder]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadData();
  };

  const handleResetFilters = () => {
    setSearch('');
    setRiskLevel('');
    setPriority('');
    setRingClass('');
    setMinScore('');
    setMaxScore('');
    setPage(1);
  };

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Transaction Investigation Table</h1>
          <p className="text-xs text-slate-400 mt-1">
            Searchable & filterable monitoring registry backed by server-side query processing.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
          Total Filtered Records: <strong className="text-white">{data?.total.toLocaleString() || 0}</strong>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-4 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Transaction ID..."
              className="w-full bg-slate-900 border border-slate-700/80 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <select
            value={riskLevel}
            onChange={(e) => { setRiskLevel(e.target.value); setPage(1); }}
            className="bg-slate-900 border border-slate-700/80 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 font-mono"
          >
            <option value="">All Risk Levels</option>
            <option value="CRITICAL">CRITICAL (&gt;=0.95)</option>
            <option value="HIGH">HIGH (0.85-0.95)</option>
            <option value="MEDIUM">MEDIUM (0.65-0.85)</option>
            <option value="GUARDED">GUARDED (0.50-0.65)</option>
            <option value="LOW">LOW (&lt;0.50)</option>
          </select>

          <select
            value={priority}
            onChange={(e) => { setPriority(e.target.value); setPage(1); }}
            className="bg-slate-900 border border-slate-700/80 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 font-mono"
          >
            <option value="">All Priorities</option>
            <option value="IMMEDIATE">IMMEDIATE</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>

          <select
            value={ringClass}
            onChange={(e) => { setRingClass(e.target.value); setPage(1); }}
            className="bg-slate-900 border border-slate-700/80 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 font-mono"
          >
            <option value="">All Ring Classes</option>
            <option value="CRITICAL RING">CRITICAL RING</option>
            <option value="HIGH RING">HIGH RING</option>
            <option value="SUSPICIOUS NETWORK">SUSPICIOUS NETWORK</option>
            <option value="LINKED">LINKED</option>
            <option value="ISOLATED">ISOLATED</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>

          {(search || riskLevel || priority || ringClass || minScore || maxScore) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-all"
            >
              Reset Filters
            </button>
          )}
        </form>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-6 bg-red-950/40 border border-red-800 rounded-xl text-center space-y-3">
          <AlertTriangle className="w-6 h-6 text-red-400 mx-auto" />
          <p className="text-xs text-red-300 font-mono">{error}</p>
          <button
            onClick={loadData}
            className="px-4 py-2 bg-red-900 hover:bg-red-800 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry Query</span>
          </button>
        </div>
      )}

      {/* Main Table */}
      {!error && (
        <div className="bg-[#0F1523] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400 font-mono uppercase tracking-wider">
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white"
                    onClick={() => toggleSort('TransactionID')}
                  >
                    <div className="flex items-center gap-1">
                      <span>Transaction ID</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white"
                    onClick={() => toggleSort('final_risk_score')}
                  >
                    <div className="flex items-center gap-1">
                      <span>Final Risk Score</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Ring Class</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Net Size</th>
                  <th className="py-3 px-4">High Risk Neighbors</th>
                  <th className="py-3 px-4">Analyst Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400 font-mono">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-500" />
                      Executing server query...
                    </td>
                  </tr>
                ) : data && data.items.length > 0 ? (
                  data.items.map((tx) => (
                    <tr
                      key={tx.TransactionID}
                      onClick={() => navigate(`/transactions/${tx.TransactionID}`)}
                      className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-semibold text-blue-400">
                        #{tx.TransactionID}
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <RiskBadge level={tx.risk_level} score={tx.final_risk_score} showScore />
                      </td>
                      <td className="py-3.5 px-4">
                        <RiskBadge level={tx.risk_level} />
                      </td>
                      <td className="py-3.5 px-4">
                        <PriorityBadge priority={tx.investigation_priority} />
                      </td>
                      <td className="py-3.5 px-4">
                        <RingClassBadge ringClass={tx.ring_class} />
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {tx.ring_confidence_percentage}%
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {tx.strict_network_size}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {tx.strict_high_risk_neighbors}
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          tx.analyst_status === 'CONFIRMED FRAUD' ? 'bg-red-950 text-red-300 border-red-800' :
                          tx.analyst_status === 'FALSE POSITIVE' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                          tx.analyst_status === 'UNDER REVIEW' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                          tx.analyst_status === 'CLEARED' ? 'bg-blue-950 text-blue-300 border-blue-800' :
                          'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          {tx.analyst_status || 'UNREVIEWED'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-blue-400 hover:underline font-medium">Investigate →</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400">
                      No matching transaction records found in dataset.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {data && (
            <Pagination
              page={data.page}
              totalPages={data.total_pages}
              totalItems={data.total}
              limit={data.limit}
              onPageChange={(p) => setPage(p)}
            />
          )}
        </div>
      )}
    </div>
  );
};
