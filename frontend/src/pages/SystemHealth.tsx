import React, { useEffect, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, RotateCcw, Server, Database, Cpu, Network, ShieldCheck, FileJson, Layers } from 'lucide-react';
import { fetchHealth } from '../services/api';
import { HealthResponse } from '../types';
import { InferenceModeBadge } from '../components/common/InferenceModeBadge';

export const SystemHealth: React.FC = () => {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHealth = () => {
    setLoading(true);
    setError(null);
    fetchHealth()
      .then((res) => {
        setHealth(res);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to fetch backend health status');
        setLoading(false);
      });
  };

  useEffect(() => {
    loadHealth();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] gap-3 font-mono text-slate-400">
        <Activity className="w-8 h-8 text-emerald-400 animate-spin" />
        <p className="text-sm">Checking platform system health and engine status...</p>
      </div>
    );
  }

  if (error || !health) {
    return (
      <div className="p-8 text-center min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="p-3 bg-red-950/60 border border-red-800 rounded-full text-red-400">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">System Health Check Failed</h2>
          <p className="text-xs text-slate-400 max-w-md mt-1">{error}</p>
        </div>
        <button
          onClick={loadHealth}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retry Connection</span>
        </button>
      </div>
    );
  }

  const isLive = health.inference_ready && health.inference_mode === 'LIVE_INFERENCE';

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            <span>System Health & Live ML Inference Pipeline</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Backend API availability, 8-point platform consistency verification, and production ML binary checklist.
          </p>
        </div>
        <button
          onClick={loadHealth}
          className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-xs border border-slate-800 shrink-0"
          title="Refresh System Health"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Defense-Only System Statement */}
      <div className="p-3.5 bg-emerald-950/80 border border-emerald-800 rounded-xl flex items-center justify-between text-xs text-emerald-300 font-mono">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Defense-only system: detects, scores and prioritizes potentially fraudulent transactions for analyst investigation.</span>
        </div>
        <span className="font-bold text-[10px] uppercase bg-emerald-900/60 px-2 py-0.5 rounded border border-emerald-700">Strictly Defensive</span>
      </div>

      {/* Main Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0F1523] border border-slate-800 p-5 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">FastAPI Service</span>
            <span className="px-2.5 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-full font-mono text-xs font-bold">
              {health.api_available ? 'ONLINE' : 'OFFLINE'}
            </span>
          </div>
          <p className="text-2xl font-bold font-mono text-white">Port 8000 API</p>
          <p className="text-xs text-slate-400">REST Endpoints Operational</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 p-5 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Inference Pipeline</span>
            <InferenceModeBadge mode={health.inference_mode} />
          </div>
          <p className="text-2xl font-bold font-mono text-white">
            {isLive ? health.model_type || 'RandomForestClassifier' : 'DEV MOCK INFERENCE'}
          </p>
          <p className="text-xs text-slate-400">
            {isLive ? `${health.feature_count || 18}-Feature Vector + Sentinel V2` : 'Pre-computed Signals'}
          </p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 p-5 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Dataset Memory</span>
            <span className="px-2.5 py-1 bg-blue-950 text-blue-300 border border-blue-800 rounded-full font-mono text-xs font-bold">
              {health.dataset_loaded ? 'LOADED' : 'NOT LOADED'}
            </span>
          </div>
          <p className="text-2xl font-bold font-mono text-white">
            {health.total_transactions.toLocaleString()} rows
          </p>
          <p className="text-xs text-slate-400">{health.loaded_rings} Abuse Rings Processed</p>
        </div>
      </div>

      {/* 8-Point Backend Consistency Verification Grid */}
      <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Backend Platform Health & Consistency Verification</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <Server className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="text-slate-400 text-[10px] block">API Service</span>
              <span className="text-white font-bold">{health.api_available ? 'ONLINE (200)' : 'UNAVAILABLE'}</span>
            </div>
          </div>

          <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <Database className="w-4 h-4 text-blue-400 shrink-0" />
            <div>
              <span className="text-slate-400 text-[10px] block">Dataset Store</span>
              <span className="text-white font-bold">{health.dataset_loaded ? '118,108 ROWS' : 'MISSING'}</span>
            </div>
          </div>

          <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <Cpu className="w-4 h-4 text-indigo-400 shrink-0" />
            <div>
              <span className="text-slate-400 text-[10px] block">Model Artifact</span>
              <span className="text-white font-bold">{health.model_loaded ? 'fraud_model.joblib' : 'MISSING'}</span>
            </div>
          </div>

          <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <FileJson className="w-4 h-4 text-purple-400 shrink-0" />
            <div>
              <span className="text-slate-400 text-[10px] block">Feature Schema</span>
              <span className="text-white font-bold">{health.feature_schema_loaded ? '18 COLUMNS' : 'UNALIGNED'}</span>
            </div>
          </div>

          <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <Layers className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <span className="text-slate-400 text-[10px] block">Frequency Maps</span>
              <span className="text-white font-bold">{health.frequency_maps_loaded ? '3 ENTITIES' : 'UNLOADED'}</span>
            </div>
          </div>

          <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <FileJson className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="text-slate-400 text-[10px] block">Metadata Config</span>
              <span className="text-white font-bold">{health.metadata_loaded ? 'metadata.json' : 'MISSING'}</span>
            </div>
          </div>

          <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <Network className="w-4 h-4 text-purple-400 shrink-0" />
            <div>
              <span className="text-slate-400 text-[10px] block">Sentinel V2 Graph</span>
              <span className="text-white font-bold">{health.sentinel_engine_available ? 'NetworkX ACTIVE' : 'DISABLED'}</span>
            </div>
          </div>

          <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="text-slate-400 text-[10px] block">Inference Pipeline</span>
              <span className="text-emerald-400 font-bold">{health.inference_ready ? 'LIVE & READY' : 'NOT READY'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Production Live Inference Status Panel */}
      {isLive ? (
        <div className="bg-[#0F1523] border border-emerald-800/80 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
            <div className="p-2 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-lg">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Production ML Inference Pipeline</h3>
              <p className="text-xs text-emerald-400 font-mono mt-0.5">
                Live ML inference is active. The production inference pipeline is using the loaded fraud model, train-derived frequency maps, feature schema and metadata.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs font-mono">
            <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Model Artifact</span>
              <span className="text-indigo-300 font-bold block mt-1">fraud_model.joblib</span>
              <span className="text-emerald-400 text-[10px] mt-0.5 block font-sans">LOADED & ACTIVE</span>
            </div>

            <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Feature Schema</span>
              <span className="text-indigo-300 font-bold block mt-1">feature_columns.json</span>
              <span className="text-emerald-400 text-[10px] mt-0.5 block font-sans">{health.feature_count || 18} Features Aligned</span>
            </div>

            <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Frequency Maps</span>
              <span className="text-indigo-300 font-bold block mt-1">entity_frequency_maps.joblib</span>
              <span className="text-emerald-400 text-[10px] mt-0.5 block font-sans">card1, addr1, DeviceInfo</span>
            </div>

            <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Metadata</span>
              <span className="text-indigo-300 font-bold block mt-1">metadata.json</span>
              <span className="text-emerald-400 text-[10px] mt-0.5 block font-sans">Thresholds & Risk Ranges</span>
            </div>

            <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Inference Mode</span>
              <span className="text-emerald-400 font-bold block mt-1">LIVE ML INFERENCE</span>
              <span className="text-emerald-400 text-[10px] mt-0.5 block font-sans">predict_proba() Active</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#0F1523] border border-amber-800/80 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">Development / Mock Inference Active</h3>
          </div>
          <p className="text-xs text-slate-400">
            Backend artifacts incomplete. Required files in <code className="text-blue-400">backend/artifacts/</code>:
          </p>
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            {health.missing_artifacts.map((a) => (
              <span key={a} className="px-2 py-1 bg-amber-950 text-amber-300 border border-amber-800 rounded">
                Missing: {a}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
