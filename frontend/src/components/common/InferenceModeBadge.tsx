import React from 'react';
import { Cpu, AlertCircle } from 'lucide-react';

interface Props {
  mode: string;
}

export const InferenceModeBadge: React.FC<Props> = ({ mode }) => {
  const isLive = mode === 'LIVE_INFERENCE';

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border ${
      isLive 
        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60' 
        : 'bg-amber-950/80 text-amber-300 border-amber-700/60'
    }`}>
      {isLive ? (
        <>
          <Cpu className="w-3.5 h-3.5 text-emerald-400" />
          <span>LIVE ML INFERENCE</span>
        </>
      ) : (
        <>
          <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
          <span>DEVELOPMENT / MOCK INFERENCE</span>
        </>
      )}
    </div>
  );
};
