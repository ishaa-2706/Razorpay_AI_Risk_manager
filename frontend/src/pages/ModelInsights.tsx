import React, { useEffect, useState } from 'react';
import { BrainCircuit, Layers, FileCode, Target, ShieldCheck, CheckCircle2, Info } from 'lucide-react';
import { fetchHealth, fetchModelEvaluation } from '../services/api';
import { HealthResponse, ModelEvaluationResponse } from '../types';

export const ModelInsights: React.FC = () => {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [evaluation, setEvaluation] = useState<ModelEvaluationResponse | null>(null);

  useEffect(() => {
    fetchHealth()
      .then((res) => setHealth(res))
      .catch((err) => console.error(err));

    fetchModelEvaluation()
      .then((res) => setEvaluation(res))
      .catch((err) => console.error(err));
  }, []);

  const featureColumns = [
    { name: 'TransactionDT', type: 'Numeric Delta', desc: 'Transaction timestamp offset.' },
    { name: 'TransactionAmt', type: 'Continuous Float', desc: 'Raw transaction currency amount.' },
    { name: 'ProductCD', type: 'Categorical Product', desc: 'Payment product code identifier.' },
    { name: 'card1', type: 'Frequency Encoded', desc: 'Card issuer prefix mapped using 12,821 train-derived frequency entries.' },
    { name: 'card2', type: 'Numeric Category', desc: 'Secondary payment card attribute.' },
    { name: 'card5', type: 'Numeric Category', desc: 'Payment card type classification.' },
    { name: 'addr1', type: 'Frequency Encoded', desc: 'Billing region mapped using 305 train-derived frequency entries.' },
    { name: 'P_emaildomain', type: 'Categorical Domain', desc: 'Purchaser email domain category.' },
    { name: 'R_emaildomain', type: 'Categorical Domain', desc: 'Recipient email domain category.' },
    { name: 'id_30', type: 'OS Identity', desc: 'Operating system string encoding.' },
    { name: 'id_31', type: 'Browser Identity', desc: 'Browser software string encoding.' },
    { name: 'id_33', type: 'Screen Resolution', desc: 'Device screen aspect ratio and resolution.' },
    { name: 'DeviceType', type: 'Hardware Category', desc: 'Mobile, Desktop, or Tablet hardware classification.' },
    { name: 'DeviceInfo', type: 'Frequency Encoded', desc: 'Device fingerprint mapped using 1,687 train-derived frequency entries.' },
    { name: 'card1_shared_count', type: 'Shared Identity Count', desc: 'Number of transactions linked to the card1 identity.' },
    { name: 'addr1_shared_count', type: 'Shared Identity Count', desc: 'Number of transactions linked to the billing region.' },
    { name: 'DeviceInfo_shared_count', type: 'Shared Identity Count', desc: 'Number of transactions linked to the device fingerprint.' },
    { name: 'connection_score', type: 'Network Graph Score', desc: 'Abuse-Ring Sentinel V2 identity linkage confidence score.' }
  ];

  const modelType = health?.model_type || 'RandomForestClassifier';
  const featureCount = health?.feature_count || 18;
  const isLive = health?.inference_mode === 'LIVE_INFERENCE';

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-indigo-400" />
            <span>Model Insights & Trained ML Architecture</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Technical specifications of the loaded <code className="text-indigo-300 font-mono">{modelType}</code> model, 18-feature vector, and held-out test evaluation.
          </p>
        </div>

        {/* Defense-Only System Statement Banner */}
        <div className="px-3 py-1.5 bg-emerald-950/80 border border-emerald-800 rounded-lg flex items-center gap-2 text-xs font-medium text-emerald-300 shrink-0 font-mono">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Defense-only system: detects, scores and prioritizes risk for analyst investigation.</span>
        </div>
      </div>

      {/* Model Benchmark Performance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0F1523] border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Estimator</p>
          <p className="text-xl font-bold font-mono text-indigo-300 mt-1">{modelType}</p>
          <p className="text-[11px] text-slate-500 mt-1">Loaded via fraud_model.joblib</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Feature Vector</p>
          <p className="text-xl font-bold font-mono text-emerald-400 mt-1">{featureCount} Features</p>
          <p className="text-[11px] text-slate-500 mt-1">feature_columns.json order</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Entity Frequency Maps</p>
          <p className="text-xl font-bold font-mono text-purple-400 mt-1">3 Mappings</p>
          <p className="text-[11px] text-slate-500 mt-1">12.8k card1, 305 addr1, 1.6k device</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Engine Mode</p>
          <p className={`text-xl font-bold font-mono mt-1 ${isLive ? 'text-emerald-400' : 'text-amber-400'}`}>
            {isLive ? 'LIVE ML INFERENCE' : 'DEV MOCK INFERENCE'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Real-time predict_proba()</p>
        </div>
      </div>

      {/* TRACK 02 REQUIREMENT 1 — MODEL EVALUATION: HELD-OUT TEST SET */}
      <div className="bg-[#0F1523] border border-indigo-800/80 rounded-xl p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Target className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Model Evaluation — Held-Out Test Set</h3>
              <p className="text-xs text-indigo-300 font-mono mt-0.5">
                Evaluation on unseen transactions excluded from model training.
              </p>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 bg-indigo-950 text-indigo-300 border border-indigo-800 rounded-full font-mono font-bold shrink-0">
            HELD-OUT TEST SET
          </span>
        </div>

        <div className="p-3 bg-slate-900/80 border border-slate-800 text-xs text-slate-300 rounded-lg font-mono">
          Evaluation uses an 80/20 stratified split. Test transactions are excluded from model training. Metrics shown here are calculated only on transactions excluded from model training.
        </div>

        {evaluation ? (
          <div className="space-y-4">
            {/* Metric Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs font-mono">
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Evaluation</span>
                <span className="text-white font-bold block mt-1">HELD-OUT TEST SET</span>
                <span className="text-indigo-400 text-[10px] mt-0.5 block font-sans">Unseen Data</span>
              </div>

              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Train Samples</span>
                <span className="text-slate-200 font-bold block mt-1">{evaluation.train_samples.toLocaleString()}</span>
                <span className="text-slate-500 text-[10px] mt-0.5 block font-sans">80% Training Set</span>
              </div>

              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Held-out Test Samples</span>
                <span className="text-indigo-300 font-bold block mt-1">{evaluation.test_samples.toLocaleString()}</span>
                <span className="text-indigo-400 text-[10px] mt-0.5 block font-sans">20% Unseen Test Set</span>
              </div>

              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Precision</span>
                <span className="text-blue-400 font-bold block mt-1">{(evaluation.precision * 100).toFixed(2)}% ({evaluation.precision.toFixed(4)})</span>
                <span className="text-slate-400 text-[10px] mt-0.5 block font-sans">TP / (TP + FP)</span>
              </div>

              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Recall</span>
                <span className="text-orange-400 font-bold block mt-1">{(evaluation.recall * 100).toFixed(2)}% ({evaluation.recall.toFixed(4)})</span>
                <span className="text-slate-400 text-[10px] mt-0.5 block font-sans">TP / (TP + FN)</span>
              </div>

              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">F1 Score</span>
                <span className="text-emerald-400 font-bold block mt-1">{evaluation.f1_score.toFixed(4)}</span>
                <span className="text-slate-400 text-[10px] mt-0.5 block font-sans">Harmonic Mean</span>
              </div>

              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">PR-AUC / ROC-AUC</span>
                <span className="text-purple-300 font-bold block mt-1">{evaluation.pr_auc.toFixed(4)} / {evaluation.roc_auc.toFixed(4)}</span>
                <span className="text-slate-400 text-[10px] mt-0.5 block font-sans">Area Under Curve</span>
              </div>
            </div>

            {/* REQUIREMENT 7: COMPACT TECHNICAL EVALUATION PROVENANCE BLOCK */}
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-3 text-xs font-mono">
              <h4 className="font-bold text-white uppercase tracking-wider text-[11px] flex items-center gap-2">
                <Info className="w-4 h-4 text-indigo-400" />
                <span>Evaluation Provenance & Audit Trail</span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-[11px] text-slate-300 border-t border-slate-800/80 pt-3">
                <div>
                  <span className="text-slate-500 block text-[10px]">Evaluation:</span>
                  <span className="text-white font-bold block mt-0.5">HELD-OUT TEST SET</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Split:</span>
                  <span className="text-slate-200 font-bold block mt-0.5">80/20 Stratified</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Training:</span>
                  <span className="text-slate-200 font-bold block mt-0.5">94,486 transactions</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Held-out test:</span>
                  <span className="text-indigo-300 font-bold block mt-0.5">23,622 transactions</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Test data:</span>
                  <span className="text-emerald-400 font-bold block mt-0.5">Excluded from training</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Evaluation threshold:</span>
                  <span className="text-amber-300 font-bold block mt-0.5">0.750</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Metrics:</span>
                  <span className="text-purple-300 font-bold block mt-0.5">Held-out predictions</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-slate-900 rounded-lg text-xs font-mono text-slate-400">
            Loading held-out test evaluation artifact from backend...
          </div>
        )}
      </div>

      {/* Architecture Flow Diagram */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-400" />
          <span>Inference & Risk Scoring Pipeline Flow</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 flex flex-col justify-between">
            <span className="font-mono text-slate-400 text-[10px] uppercase font-bold">Step 1</span>
            <p className="font-bold text-white mt-1">Raw Payload</p>
            <p className="text-slate-400 text-[11px] mt-1">Card, Address, DeviceInfo, Email domain attributes.</p>
          </div>

          <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 flex flex-col justify-between">
            <span className="font-mono text-slate-400 text-[10px] uppercase font-bold">Step 2</span>
            <p className="font-bold text-blue-300 mt-1">Frequency Encoding</p>
            <p className="text-slate-400 text-[11px] mt-1">Train-derived frequency maps (unseen map to 0).</p>
          </div>

          <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 flex flex-col justify-between">
            <span className="font-mono text-slate-400 text-[10px] uppercase font-bold">Step 3</span>
            <p className="font-bold text-purple-300 mt-1">18-Feature Vector</p>
            <p className="text-slate-400 text-[11px] mt-1">Strict ordering from feature_columns.json.</p>
          </div>

          <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 flex flex-col justify-between">
            <span className="font-mono text-slate-400 text-[10px] uppercase font-bold">Step 4</span>
            <p className="font-bold text-amber-300 mt-1">RandomForest ML Model</p>
            <p className="text-slate-400 text-[11px] mt-1">predict() and predict_proba() execution.</p>
          </div>

          <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 flex flex-col justify-between">
            <span className="font-mono text-slate-400 text-[10px] uppercase font-bold">Step 5</span>
            <p className="font-bold text-emerald-300 mt-1">Risk Classification</p>
            <p className="text-slate-400 text-[11px] mt-1">CRITICAL, HIGH, MEDIUM, GUARDED, LOW routing.</p>
          </div>
        </div>
      </div>

      {/* Feature Matrix Specifications */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <FileCode className="w-4 h-4 text-blue-400" />
          <span>Authoritative 18 Feature Vector Matrix</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400 font-mono uppercase">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Feature Column</th>
                <th className="py-2.5 px-3">Encoding Type</th>
                <th className="py-2.5 px-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {featureColumns.map((feat, idx) => (
                <tr key={feat.name} className="hover:bg-slate-800/50">
                  <td className="py-3 px-3 text-slate-500">{idx + 1}</td>
                  <td className="py-3 px-3 font-bold text-blue-400">{feat.name}</td>
                  <td className="py-3 px-3 text-slate-300 font-sans">{feat.type}</td>
                  <td className="py-3 px-3 text-slate-400 font-sans">{feat.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
