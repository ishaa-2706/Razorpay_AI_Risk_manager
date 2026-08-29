import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Network, ArrowUpDown, RefreshCw, AlertTriangle, RotateCcw } from 'lucide-react';
import { fetchRings } from '../services/api';
import { RingPaginatedResponse } from '../types';
import { RingClassBadge } from '../components/common/RingClassBadge';
import { Pagination } from '../components/common/Pagination';

export const AbuseRings: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<RingPaginatedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [ringClass, setRingClass] = useState('');
  const [minSize, setMinSize] = useState<number | ''>('');
  const [sortBy, setSortBy] = useState('max_risk_score');
  const [sortOrder, setSortOrder] = useState('desc');

  const loadData = () => {
    setLoading(true);
    setError(null);
    fetchRings({
      page,
      limit: 20,
      ring_class: ringClass,
      min_size: minSize !== '' ? Number(minSize) : undefined,
      sort_by: sortBy,
      sort_order: sortOrder
    })
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to fetch abuse ring clusters');
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, [page, ringClass, minSize, sortBy, sortOrder]);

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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Network className="w-5 h-5 text-purple-400" />
            <span>Abuse-Ring Sentinel V2 Clusters</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Network graph analysis detecting payment identity linkages, shared cards & device pools.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
          Active Ring Clusters: <strong className="text-purple-300">{data?.total.toLocaleString() || 0}</strong>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center gap-3">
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
        </select>

        <select
          value={minSize}
          onChange={(e) => { setMinSize(e.target.value ? Number(e.target.value) : ''); setPage(1); }}
          className="bg-slate-900 border border-slate-700/80 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 font-mono"
        >
          <option value="">All Cluster Sizes</option>
          <option value="5">Min 5 Transactions</option>
          <option value="10">Min 10 Transactions</option>
          <option value="20">Min 20 Transactions</option>
          <option value="50">Min 50 Transactions</option>
        </select>

        {(ringClass || minSize !== '') && (
          <button
            onClick={() => { setRingClass(''); setMinSize(''); setPage(1); }}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-all"
          >
            Reset Filters
          </button>
        )}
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

      {/* Rings Table */}
      {!error && (
        <div className="bg-[#0F1523] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400 font-mono uppercase tracking-wider">
                  <th className="py-3 px-4">Ring Cluster ID</th>
                  <th className="py-3 px-4">Ring Class</th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white"
                    onClick={() => toggleSort('ring_confidence')}
                  >
                    <div className="flex items-center gap-1">
                      <span>Identity Confidence</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white"
                    onClick={() => toggleSort('network_size')}
                  >
                    <div className="flex items-center gap-1">
                      <span>Network Size</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4">Max Degree</th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white"
                    onClick={() => toggleSort('max_risk_score')}
                  >
                    <div className="flex items-center gap-1">
                      <span>Max Risk Score</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4">Critical Nodes</th>
                  <th className="py-3 px-4 text-right">Topology Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 font-mono">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-purple-500" />
                      Building NetworkX abuse ring topology...
                    </td>
                  </tr>
                ) : data && data.items.length > 0 ? (
                  data.items.map((ring) => (
                    <tr
                      key={ring.ring_id}
                      onClick={() => navigate(`/rings/${ring.ring_id}`)}
                      className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-purple-400">
                        {ring.ring_id}
                      </td>
                      <td className="py-3.5 px-4">
                        <RingClassBadge ringClass={ring.ring_class} />
                      </td>
                      <td className="py-3.5 px-4 font-mono text-purple-300 font-semibold">
                        {ring.ring_confidence_percentage}%
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-200">
                        {ring.network_size} transactions
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {ring.network_degree}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-extrabold text-red-400">
                        {(ring.max_risk_score * 100).toFixed(1)}%
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-red-950/80 text-red-300 font-mono border border-red-800">
                          {ring.critical_count} critical
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-purple-400 hover:underline font-medium">Explore Topology →</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      No abuse rings found matching the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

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
