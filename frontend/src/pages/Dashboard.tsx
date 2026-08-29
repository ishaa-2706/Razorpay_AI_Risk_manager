import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  AlertTriangle,
  Receipt,
  Network,
  Activity,
  ArrowUpRight,
  Sliders,
  RotateCcw
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { fetchDashboard, fetchThresholdAnalytics } from '../services/api';
import { DashboardSummary, ThresholdAnalyticsResponse } from '../types';
import { KpiCard } from '../components/common/KpiCard';

const RISK_COLORS: Record<string, string> = {
  LOW: '#10B981',
  GUARDED: '#3B82F6',
  MEDIUM: '#EAB308',
  HIGH: '#F97316',
  CRITICAL: '#EF4444'
};

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [threshData, setThreshData] = useState<ThresholdAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    setLoading(true);
    setError(null);
    Promise.all([fetchDashboard(), fetchThresholdAnalytics()])
      .then(([dashRes, threshRes]) => {
        setData(dashRes);
        setThreshData(threshRes);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Unable to connect to Risk Engine Backend');
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] gap-3 font-mono text-slate-400">
        <Activity className="w-8 h-8 text-blue-500 animate-spin" />
        <p className="text-sm">Connecting to Razorpay AI Risk Engine Backend...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="p-3 bg-red-950/60 border border-red-800 rounded-full text-red-400">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Backend Connection Error</h2>
          <p className="text-xs text-slate-400 max-w-md mt-1">{error}</p>
        </div>
        <button
          onClick={loadData}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retry Connection</span>
        </button>
      </div>
    );
  }

  const selectedThreshRow = threshData?.thresholds.find((t) => t.is_selected) ||
    threshData?.thresholds.find((t) => t.threshold === 0.75) || null;

  const selectedThreshVal = threshData?.selected_threshold || (selectedThreshRow ? selectedThreshRow.threshold : 0.75);
  
  const flaggedCountStr = selectedThreshRow ? selectedThreshRow.flagged_transactions.toLocaleString() : 'N/A';
  const flaggedPctStr = selectedThreshRow ? `${selectedThreshRow.flagged_percentage}%` : 'N/A';
  const fraudCaptureStr = selectedThreshRow ? `${selectedThreshRow.fraud_capture_percentage}% (${selectedThreshRow.fraud_caught.toLocaleString()} caught)` : 'N/A';
  const precRecStr = selectedThreshRow ? `${(selectedThreshRow.precision * 100).toFixed(2)}% / ${(selectedThreshRow.recall * 100).toFixed(2)}%` : 'N/A';
  const fpCountStr = selectedThreshRow ? `${selectedThreshRow.false_positives.toLocaleString()} transactions` : 'N/A';
  const fpCostFormatted = selectedThreshRow ? (selectedThreshRow.false_positives * 50).toLocaleString('en-IN') : 'N/A';

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-blue-500" />
            <span>Razorpay Risk Operations Control Center</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time transaction risk scoring, multi-account identity abuse ring detection, and operational review cost optimization.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-400">Inference Engine:</span>
          <span className="px-2.5 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-full font-mono text-xs font-bold">
            LIVE ML INFERENCE
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <KpiCard
          title="Total Transactions"
          value={data.total_transactions}
          subtext="Processed in dataset"
          icon={Receipt}
          variant="default"
        />
        <KpiCard
          title="High Risk (>=0.85)"
          value={data.high_priority_cases}
          subtext="Requires analyst review"
          icon={AlertTriangle}
          variant="warning"
        />
        <KpiCard
          title="Critical Cases"
          value={data.immediate_cases}
          subtext="Immediate action needed"
          icon={ShieldAlert}
          variant="danger"
        />
        <KpiCard
          title={`Flagged @ ${selectedThreshVal.toFixed(3)}`}
          value={selectedThreshRow ? selectedThreshRow.flagged_transactions : 'N/A'}
          subtext={selectedThreshRow ? `${selectedThreshRow.flagged_percentage}% operating rate` : 'Data unavailable'}
          icon={Sliders}
          variant="info"
        />
        <KpiCard
          title="Abuse Rings"
          value={data.critical_rings + data.high_rings}
          subtext={`${data.critical_rings} Critical Rings`}
          icon={Network}
          variant="danger"
        />
        <KpiCard
          title="Immediate Queue"
          value={data.immediate_cases}
          subtext="Analyst SLA < 15 mins"
          icon={Activity}
          variant="danger"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Score Distribution */}
        <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-1">Risk Score Distribution</h3>
          <p className="text-xs text-slate-400 mb-4">Transaction counts by risk level bucket.</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.risk_distribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748B" fontSize={10} />
                <YAxis stroke="#64748B" fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#FFF' }}
                />
                <Bar dataKey="count">
                  {data.risk_distribution.map((entry) => (
                    <Cell key={entry.name} fill={RISK_COLORS[entry.name] || '#3B82F6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white mb-1">Investigation Priority</h3>
            <p className="text-xs text-slate-400 mb-4">Analyst queue urgency allocation.</p>
          </div>
          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.priority_distribution}
                  dataKey="count"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  <Cell fill="#64748B" />
                  <Cell fill="#EAB308" />
                  <Cell fill="#F97316" />
                  <Cell fill="#EF4444" />
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#FFF' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-800/80 pt-3">
            {data.priority_distribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${
                    item.name === 'IMMEDIATE' ? 'bg-red-500' :
                    item.name === 'HIGH' ? 'bg-orange-500' :
                    item.name === 'MEDIUM' ? 'bg-yellow-500' : 'bg-slate-500'
                  }`} />
                  {item.name}
                </span>
                <span className="font-mono text-slate-200">{item.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Operating Threshold Quick View */}
        <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Selected Operating Threshold</h3>
              <span className="text-xs px-2 py-0.5 bg-blue-950 text-blue-300 border border-blue-800 font-mono rounded">
                {selectedThreshVal.toFixed(3)}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Optimized tradeoff between fraud capture rate and false positive queue volume.
            </p>
          </div>

          <div className="space-y-3 my-4 bg-slate-900/80 p-3.5 rounded-lg border border-slate-800 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">Flagged Transactions:</span>
              <span className="font-semibold text-white">{flaggedCountStr} ({flaggedPctStr})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Fraud Capture Rate:</span>
              <span className="font-semibold text-emerald-400">{fraudCaptureStr}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Precision / Recall:</span>
              <span className="text-slate-200">{precRecStr}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">False Positives:</span>
              <span className="text-amber-400">{fpCountStr}</span>
            </div>
            <div className="flex justify-between border-t border-slate-800 pt-2">
              <span className="text-slate-400">Estimated FP Cost (@ ₹50/FP):</span>
              <span className="font-bold text-amber-300">{fpCostFormatted !== 'N/A' ? `₹${fpCostFormatted}` : 'N/A'}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/analytics')}
            className="w-full py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-800/60 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Open Operating Threshold Analytics</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tables Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top High Risk Transactions */}
        <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Top High Risk Transactions</h3>
            <button
              onClick={() => navigate('/transactions')}
              className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono">
                  <th className="py-2 px-3">Tx ID</th>
                  <th className="py-2 px-3">Risk Score</th>
                  <th className="py-2 px-3">Priority</th>
                  <th className="py-2 px-3">Ring Class</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {data.top_transactions.map((tx) => (
                  <tr
                    key={tx.TransactionID}
                    onClick={() => navigate(`/transactions/${tx.TransactionID}`)}
                    className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-3 text-blue-400 font-semibold">#{tx.TransactionID}</td>
                    <td className="py-2.5 px-3 text-red-400 font-bold">{tx.final_risk_score.toFixed(4)}</td>
                    <td className="py-2.5 px-3 text-slate-300">{tx.investigation_priority}</td>
                    <td className="py-2.5 px-3 text-slate-400">{tx.ring_class}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Abuse Rings */}
        <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Top Abuse Rings</h3>
            <button
              onClick={() => navigate('/rings')}
              className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono">
                  <th className="py-2 px-3">Ring ID</th>
                  <th className="py-2 px-3">Ring Class</th>
                  <th className="py-2 px-3">Nodes</th>
                  <th className="py-2 px-3">Max Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {data.top_rings.map((ring) => (
                  <tr
                    key={ring.ring_id}
                    onClick={() => navigate(`/rings/${ring.ring_id}`)}
                    className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-3 text-purple-400 font-semibold">{ring.ring_id}</td>
                    <td className="py-2.5 px-3 text-red-400 font-bold">{ring.ring_class}</td>
                    <td className="py-2.5 px-3 text-slate-300">{ring.network_size}</td>
                    <td className="py-2.5 px-3 text-slate-200">{ring.max_risk_score.toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
