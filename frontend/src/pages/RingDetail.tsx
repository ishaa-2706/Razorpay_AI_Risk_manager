import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Network, ShieldAlert, Cpu, AlertTriangle, RotateCcw } from 'lucide-react';
import { fetchRingDetail } from '../services/api';
import { RingDetail as RingDetailType } from '../types';
import { RingClassBadge } from '../components/common/RingClassBadge';
import { RiskBadge } from '../components/common/RiskBadge';
import { PriorityBadge } from '../components/common/PriorityBadge';
import { RingGraphViewer } from '../components/graph/RingGraphViewer';

export const RingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [ring, setRing] = useState<RingDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRing = () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    fetchRingDetail(id)
      .then((res) => {
        setRing(res);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || `Abuse Ring #${id} not found`);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadRing();
  }, [id]);

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Network className="w-8 h-8 text-purple-400 animate-spin" />
        <p className="text-sm font-mono text-slate-400">Loading NetworkX graph topology for Abuse Ring #{id}...</p>
      </div>
    );
  }

  if (error || !ring) {
    return (
      <div className="p-8 text-center min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="p-3 bg-red-950/60 border border-red-800 rounded-full text-red-400">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Abuse Ring Not Found</h2>
          <p className="text-xs text-slate-400 max-w-md mt-1">{error}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadRing}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry Loading</span>
          </button>
          <button
            onClick={() => navigate('/rings')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs"
          >
            ← Back to Abuse Rings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Back Navigation */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <button
          onClick={() => navigate('/rings')}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Abuse Rings Explorer</span>
        </button>

        <RingClassBadge ringClass={ring.ring_class} />
      </div>

      {/* Ring Header Banner */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold font-mono text-purple-300">Abuse Ring {ring.ring_id}</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Sentinel V2 Network Topology • {ring.network_size} Connected Transactions • {ring.high_risk_neighbors} High Risk Neighbors
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Max Risk Score</p>
            <p className="text-2xl font-bold font-mono text-red-400">{(ring.max_risk_score * 100).toFixed(1)}%</p>
          </div>
          <div className="border-l border-slate-800 pl-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Identity Confidence</p>
            <p className="text-2xl font-bold font-mono text-purple-300">{ring.ring_confidence_percentage}%</p>
          </div>
        </div>
      </div>

      {/* Interactive Graph Viewer */}
      <RingGraphViewer
        nodes={ring.nodes}
        edges={ring.edges}
        onSelectNode={(nodeId) => navigate(`/transactions/${nodeId}`)}
      />

      {/* Associated Transactions Table */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white">Associated Ring Transactions ({ring.transactions.length})</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase">
                <th className="py-2.5 px-3">Transaction ID</th>
                <th className="py-2.5 px-3">Risk Score</th>
                <th className="py-2.5 px-3">Risk Level</th>
                <th className="py-2.5 px-3">Priority</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {ring.transactions.map((tx) => (
                <tr
                  key={tx.TransactionID}
                  onClick={() => navigate(`/transactions/${tx.TransactionID}`)}
                  className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-3 font-mono font-semibold text-blue-400">#{tx.TransactionID}</td>
                  <td className="py-3 px-3">
                    <RiskBadge level={tx.risk_level} score={tx.final_risk_score} showScore />
                  </td>
                  <td className="py-3 px-3">
                    <RiskBadge level={tx.risk_level} />
                  </td>
                  <td className="py-3 px-3">
                    <PriorityBadge priority={tx.investigation_priority} />
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="text-blue-400 hover:underline font-medium">Inspect Transaction →</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
