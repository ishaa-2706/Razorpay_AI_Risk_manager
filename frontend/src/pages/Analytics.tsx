import React, { useEffect, useState } from 'react';
import { BarChart3, Sliders, AlertTriangle, RotateCcw, Info } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { fetchRiskAnalytics, fetchThresholdAnalytics } from '../services/api';
import { RiskAnalyticsResponse, ThresholdAnalyticsResponse } from '../types';

export const Analytics: React.FC = () => {
  const [riskData, setRiskData] = useState<RiskAnalyticsResponse | null>(null);
  const [threshData, setThreshData] = useState<ThresholdAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Configurable False Positive Review Cost Assumption (Default ₹50)
  const [fpCostInput, setFpCostInput] = useState<number>(50);

  const loadAnalytics = () => {
    setLoading(true);
    setError(null);
    Promise.all([fetchRiskAnalytics(), fetchThresholdAnalytics()])
      .then(([riskRes, threshRes]) => {
        setRiskData(riskRes);
        setThreshData(threshRes);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to fetch analytics from backend');
        setLoading(false);
      });
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] gap-3 font-mono text-slate-400">
        <BarChart3 className="w-8 h-8 text-blue-500 animate-spin" />
        <p className="text-sm">Computing risk statistical distributions & threshold tradeoffs...</p>
      </div>
    );
  }

  if (error || !riskData || !threshData) {
    return (
      <div className="p-8 text-center min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="p-3 bg-red-950/60 border border-red-800 rounded-full text-red-400">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Analytics Unavailable</h2>
          <p className="text-xs text-slate-400 max-w-md mt-1">{error}</p>
        </div>
        <button
          onClick={loadAnalytics}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retry Loading</span>
        </button>
      </div>
    );
  }

  const selectedRow = threshData.thresholds.find((t) => t.is_selected) || threshData.thresholds.find((t) => t.threshold === 0.75) || threshData.thresholds[0];
  const selectedFpCost = (selectedRow.false_positives * fpCostInput).toLocaleString('en-IN');

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-400" />
            <span>Operational Threshold Analysis & False-Positive Cost Model</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Statistical distribution analysis, score percentiles, precision/recall operating threshold optimization & false-positive review cost analysis.
          </p>
        </div>
        <button
          onClick={loadAnalytics}
          className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-xs border border-slate-800 shrink-0"
          title="Refresh Analytics"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* TRACK 02 REQUIREMENT 4 & 8 — FALSE-POSITIVE COST MODEL & THRESHOLD EXPLANATION */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-start gap-2.5 max-w-3xl">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">FALSE-POSITIVE COST MODEL</h3>
              <p className="text-xs text-slate-300 mt-1">
                Lower thresholds capture more fraudulent transactions but increase the number of false positives and associated review cost. Higher thresholds reduce review volume but may miss more fraud.
              </p>
              <p className="text-[11px] text-amber-300/90 mt-1 italic">
                Estimated operational cost represents the assumed analyst review/verification effort for an incorrectly flagged transaction. This is a configurable cost assumption, not a reported Razorpay financial loss.
              </p>
            </div>
          </div>

          {/* Interactive FP Review Cost Control Input */}
          <div className="bg-slate-900 border border-slate-700/80 p-3 rounded-lg flex items-center gap-3 shrink-0">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Cost per FP Review (₹)
              </label>
              <span className="text-[10px] text-slate-500 block">Configurable Operational Cost Assumption</span>
            </div>
            <div className="relative">
              <span className="absolute left-2.5 top-2 text-xs font-mono text-amber-400 font-bold">₹</span>
              <input
                type="number"
                min="0"
                step="5"
                value={fpCostInput}
                onChange={(e) => setFpCostInput(Math.max(0, Number(e.target.value) || 0))}
                className="w-24 bg-slate-950 border border-slate-700 rounded pl-6 pr-2 py-1.5 text-xs text-white font-mono font-bold focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Selected Production Operating Threshold Summary with Estimated FP Cost */}
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs font-mono">
          <div>
            <span className="text-slate-400 text-[10px] block uppercase font-bold">Production Operating Threshold</span>
            <span className="text-blue-400 font-bold text-base mt-0.5 block">{threshData.selected_threshold.toFixed(3)}</span>
            <span className="text-slate-500 text-[10px] block mt-0.5 font-sans">Prioritizes analyst queue</span>
          </div>

          <div>
            <span className="text-slate-400 text-[10px] block uppercase font-bold">Flagged Transactions</span>
            <span className="text-white font-bold text-base mt-0.5 block">{selectedRow.flagged_transactions.toLocaleString()} ({selectedRow.flagged_percentage}%)</span>
          </div>

          <div>
            <span className="text-slate-400 text-[10px] block uppercase font-bold">Fraud Capture Rate</span>
            <span className="text-emerald-400 font-bold text-base mt-0.5 block">{selectedRow.fraud_capture_percentage}% ({selectedRow.fraud_caught.toLocaleString()} caught)</span>
          </div>

          <div>
            <span className="text-slate-400 text-[10px] block uppercase font-bold">Precision / Recall</span>
            <span className="text-slate-200 font-bold text-base mt-0.5 block">{(selectedRow.precision * 100).toFixed(2)}% / {(selectedRow.recall * 100).toFixed(2)}%</span>
          </div>

          <div>
            <span className="text-slate-400 text-[10px] block uppercase font-bold">False Positives</span>
            <span className="text-amber-400 font-bold text-base mt-0.5 block">{selectedRow.false_positives.toLocaleString()}</span>
          </div>

          <div className="border-l border-slate-800 pl-3">
            <span className="text-amber-300 text-[10px] block uppercase font-bold">Estimated Operational FP Cost</span>
            <span className="text-amber-400 font-extrabold text-base mt-0.5 block">₹{selectedFpCost}</span>
            <span className="text-slate-500 text-[10px] block mt-0.5 font-sans">{selectedRow.false_positives.toLocaleString()} × ₹{fpCostInput}</span>
          </div>
        </div>
      </div>

      {/* Statistical Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="bg-[#0F1523] border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase">Mean Risk Score</p>
          <p className="text-xl font-bold font-mono text-white mt-1">{riskData.mean.toFixed(4)}</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase">Median (P50)</p>
          <p className="text-xl font-bold font-mono text-white mt-1">{riskData.median.toFixed(4)}</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase">75th Percentile</p>
          <p className="text-xl font-bold font-mono text-blue-400 mt-1">{riskData.p75.toFixed(4)}</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase">90th Percentile</p>
          <p className="text-xl font-bold font-mono text-yellow-400 mt-1">{riskData.p90.toFixed(4)}</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase">95th Percentile</p>
          <p className="text-xl font-bold font-mono text-orange-400 mt-1">{riskData.p95.toFixed(4)}</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase">99th Percentile</p>
          <p className="text-xl font-bold font-mono text-red-400 mt-1">{riskData.p99.toFixed(4)}</p>
        </div>
      </div>

      {/* Threshold Performance Tradeoff Chart */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-400" />
              <span>Operational Threshold Tradeoff Curve (Held-Out Test Set Predictions)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Precision, Recall & Fraud Capture % vs. False Positive Queue Volume.
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono rounded-full font-semibold">
            Selected Threshold: {threshData.selected_threshold}
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={threshData.thresholds} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="threshold" stroke="#64748B" fontSize={11} />
              <YAxis stroke="#64748B" fontSize={11} unit="%" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#FFF' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Area type="monotone" dataKey="fraud_capture_percentage" name="Fraud Capture %" stroke="#10B981" fill="#10B981" fillOpacity={0.2} strokeWidth={2} />
              <Area type="monotone" dataKey="precision" name="Precision" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.1} strokeWidth={2} />
              <Area type="monotone" dataKey="recall" name="Recall" stroke="#F97316" fill="#F97316" fillOpacity={0.1} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* THRESHOLD EVALUATION TABLE WITH ESTIMATED FP COST */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white">Operational Threshold Evaluation & False-Positive Cost Table</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400 font-mono uppercase">
                <th className="py-2.5 px-3">Threshold</th>
                <th className="py-2.5 px-3">Flagged Count</th>
                <th className="py-2.5 px-3">Flagged %</th>
                <th className="py-2.5 px-3">Fraud Caught</th>
                <th className="py-2.5 px-3">Fraud Capture %</th>
                <th className="py-2.5 px-3">False Positives</th>
                <th className="py-2.5 px-3 text-amber-300">Estimated FP Cost (₹)</th>
                <th className="py-2.5 px-3">Missed Fraud</th>
                <th className="py-2.5 px-3">Precision</th>
                <th className="py-2.5 px-3">Recall</th>
                <th className="py-2.5 px-3">F1 Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {threshData.thresholds.map((row) => {
                const fpCost = (row.false_positives * fpCostInput).toLocaleString('en-IN');
                return (
                  <tr
                    key={row.threshold}
                    className={`transition-colors ${
                      row.is_selected ? 'bg-blue-950/50 font-bold border-l-2 border-blue-500' : 'hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-3 px-3">
                      <span className="flex items-center gap-1.5">
                        {row.threshold.toFixed(3)}
                        {row.is_selected && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-600 text-white font-sans">
                            SELECTED
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-200">{row.flagged_transactions.toLocaleString()}</td>
                    <td className="py-3 px-3 text-slate-300">{row.flagged_percentage}%</td>
                    <td className="py-3 px-3 text-emerald-400">{row.fraud_caught.toLocaleString()}</td>
                    <td className="py-3 px-3 text-emerald-400">{row.fraud_capture_percentage}%</td>
                    <td className="py-3 px-3 text-amber-400">{row.false_positives.toLocaleString()}</td>
                    <td className="py-3 px-3 text-amber-300 font-bold">₹{fpCost}</td>
                    <td className="py-3 px-3 text-red-400">{row.missed_fraud.toLocaleString()}</td>
                    <td className="py-3 px-3 text-slate-200">{row.precision.toFixed(4)}</td>
                    <td className="py-3 px-3 text-slate-200">{row.recall.toFixed(4)}</td>
                    <td className="py-3 px-3 text-slate-100 font-bold">{row.f1.toFixed(4)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
