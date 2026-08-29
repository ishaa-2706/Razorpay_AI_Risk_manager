import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldAlert,
  Cpu,
  Network,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Clock,
  Send,
  UserCheck,
  RotateCcw,
  Info
} from 'lucide-react';
import { fetchTransactionDetail, submitAnalystAction } from '../services/api';
import { TransactionItem } from '../types';
import { RiskBadge } from '../components/common/RiskBadge';
import { PriorityBadge } from '../components/common/PriorityBadge';
import { RingClassBadge } from '../components/common/RingClassBadge';

export const TransactionDetail: React.FC = () => {
  const { transactionId } = useParams<{ transactionId: string }>();
  const navigate = useNavigate();

  const [tx, setTx] = useState<TransactionItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [actionStatus, setActionStatus] = useState<string>('UNDER REVIEW');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadDetail = () => {
    if (!transactionId) return;
    setLoading(true);
    setError(null);
    fetchTransactionDetail(transactionId)
      .then((res) => {
        setTx(res);
        setActionStatus(res.analyst_status && res.analyst_status !== 'UNREVIEWED' ? res.analyst_status : 'UNDER REVIEW');
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || `Transaction #${transactionId} not found`);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadDetail();
  }, [transactionId]);

  const handleSubmitAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transactionId) return;

    setSubmitting(true);
    setSuccessMsg(null);
    try {
      await submitAnalystAction(transactionId, actionStatus, notes);
      setSuccessMsg(`Transaction decision updated to ${actionStatus}`);
      setNotes('');
      // Reload detail and audit history directly from backend API
      loadDetail();
    } catch (err: any) {
      alert(err.message || 'Failed to submit action');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Clock className="w-8 h-8 text-blue-500 animate-spin" />
        <p className="text-sm font-mono text-slate-400">Loading transaction investigation dossier #{transactionId}...</p>
      </div>
    );
  }

  if (error || !tx) {
    return (
      <div className="p-8 text-center min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="p-3 bg-red-950/60 border border-red-800 rounded-full text-red-400">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Transaction Not Found</h2>
          <p className="text-xs text-slate-400 max-w-md mt-1">{error}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadDetail}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry Loading</span>
          </button>
          <button
            onClick={() => navigate('/transactions')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs"
          >
            ← Back to Transactions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Top Back Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <button
          onClick={() => navigate('/transactions')}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Transactions Registry</span>
        </button>
        <span className="text-[11px] font-mono font-bold text-indigo-300 bg-indigo-950/80 px-3 py-1 rounded-full border border-indigo-800 shrink-0">
          Defensive Investigation Workflow: Detect → Score → Prioritize → Investigate
        </span>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-400">Status:</span>
          <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 border border-slate-700 font-mono text-xs font-bold uppercase">
            {tx.analyst_status || 'UNREVIEWED'}
          </span>
        </div>
      </div>

      {/* Main Header Banner */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold font-mono text-white">Transaction #{tx.TransactionID}</h1>
            <PriorityBadge priority={tx.investigation_priority} />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Deep Investigation Dossier • AI Ensemble Risk Engine & Sentinel V2 Signals
          </p>
        </div>

        {/* Final Risk Score Metric Card */}
        <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-4 flex items-center gap-6 min-w-[280px]">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Final Risk Score</p>
            <div className="text-3xl font-extrabold font-mono text-white mt-0.5">
              {tx.risk_percentage ? `${tx.risk_percentage.toFixed(1)}%` : `${(tx.final_risk_score * 100).toFixed(1)}%`}
            </div>
          </div>
          <div className="border-l border-slate-800 pl-6">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Final Classification</p>
            <RiskBadge level={tx.risk_level} />
          </div>
        </div>
      </div>

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Model Signals Card */}
        <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Cpu className="w-4 h-4 text-blue-400" />
              <span>ML Model Signals & Ensemble Breakdown</span>
            </h3>

            {/* Architectural Explanation Alert */}
            <div className="my-3 p-3 bg-blue-950/40 border border-blue-800/60 rounded-lg flex items-start gap-2.5 text-xs text-blue-300">
              <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>
                ML probability reflects the behavioral fraud model. Final risk combines ML evidence with Sentinel V2 network and abuse-ring signals.
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400">Behavioral ML Probability (fraud_model.joblib):</span>
                <span className="font-mono font-bold text-blue-400 text-sm">
                  {tx.behavioral_ml_probability != null ? `${(tx.behavioral_ml_probability * 100).toFixed(2)}%` : 'N/A'}
                </span>
              </div>

              <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400">ML Prediction Output:</span>
                <span className={`font-mono font-bold ${tx.ml_prediction === 1 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {tx.ml_prediction != null ? (tx.ml_prediction === 1 ? '1 (FLAGGED FRAUD)' : '0 (SAFE)') : 'N/A'}
                </span>
              </div>

              <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400">Sentinel / Network Risk Score:</span>
                <span className="font-mono font-bold text-purple-300">
                  {tx.network_risk != null ? `${(tx.network_risk * 100).toFixed(2)}%` : `${(tx.ring_confidence * 100).toFixed(2)}%`}
                </span>
              </div>

              <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400">Final Combined Risk Score:</span>
                <span className="font-mono font-extrabold text-white text-sm">
                  {(tx.final_risk_score * 100).toFixed(2)}% ({tx.final_risk_score.toFixed(4)})
                </span>
              </div>

              <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400">Final Risk Level Classification:</span>
                <RiskBadge level={tx.risk_level} />
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 italic text-center pt-2">
            Final risk is calculated from ML and Sentinel V2 signals.
          </p>
        </div>

        {/* Network Signals Card */}
        <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <Network className="w-4 h-4 text-purple-400" />
            <span>Abuse-Ring Sentinel V2 Signals</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400">Ring Class:</span>
              <RingClassBadge ringClass={tx.ring_class} />
            </div>

            <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400">Identity Linkage Confidence:</span>
              <span className="font-mono font-bold text-purple-300">
                {tx.ring_confidence_percentage != null ? `${tx.ring_confidence_percentage}%` : 'N/A'}
              </span>
            </div>

            <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400">Strict Network Size:</span>
              <span className="font-mono text-slate-200">{tx.strict_network_size} connected nodes</span>
            </div>

            <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400">High Risk Neighbors:</span>
              <span className="font-mono font-bold text-orange-400">{tx.strict_high_risk_neighbors} neighboring nodes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Human-Readable Risk Reasons */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <FileText className="w-4 h-4 text-amber-400" />
          <span>Automated Investigation Reasons</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {tx.risk_reasons && tx.risk_reasons.length > 0 ? (
            tx.risk_reasons.map((reason, idx) => (
              <div key={idx} className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 flex items-start gap-2.5 text-xs">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-slate-200 font-medium">{reason}</span>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 italic">No specific risk alerts generated.</p>
          )}
        </div>
      </div>

      {/* Analyst Decision & Audit Trail */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-6">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <UserCheck className="w-4 h-4 text-emerald-400" />
          <span>Analyst Action & Audit Log</span>
        </h3>

        {successMsg && (
          <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-300 rounded-lg text-xs flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmitAction} className="space-y-4 max-w-xl">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Select Investigation Decision:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['UNDER REVIEW', 'CONFIRMED FRAUD', 'FALSE POSITIVE', 'CLEARED'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setActionStatus(st)}
                  className={`py-2 px-3 rounded-lg text-xs font-mono font-semibold border transition-all ${
                    actionStatus === st
                      ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-900/40'
                      : 'bg-slate-900 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Analyst Investigation Notes (Optional):
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Record justification or identity checks..."
              className="w-full bg-slate-900 border border-slate-700/80 rounded-lg p-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-all shadow-lg shadow-emerald-900/30 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Submitting...' : 'Save Decision'}</span>
          </button>
        </form>

        {/* Action History Log */}
        {tx.actions_history && tx.actions_history.length > 0 && (
          <div className="mt-6 pt-4 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              Investigation Audit Trail
            </h4>
            <div className="space-y-2">
              {tx.actions_history.map((act, i) => (
                <div key={i} className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-white">{act.status}</span>
                    {act.notes && <span className="text-slate-400 italic">"{act.notes}"</span>}
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono">
                    <span>{act.analyst_id || 'Analyst-1'}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(act.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
