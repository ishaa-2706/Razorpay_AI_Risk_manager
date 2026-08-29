import React from 'react';

interface Props {
  level: string;
  score?: number;
  showScore?: boolean;
}

export const RiskBadge: React.FC<Props> = ({ level, score, showScore = false }) => {
  let bg = 'bg-slate-800 text-slate-300 border-slate-700';
  let dot = 'bg-slate-400';

  switch (level?.toUpperCase()) {
    case 'CRITICAL':
      bg = 'bg-red-950/70 text-red-300 border-red-800/60 font-semibold shadow-sm shadow-red-900/20';
      dot = 'bg-red-500 animate-pulse';
      break;
    case 'HIGH':
      bg = 'bg-orange-950/70 text-orange-300 border-orange-800/60 font-medium';
      dot = 'bg-orange-500';
      break;
    case 'MEDIUM':
      bg = 'bg-yellow-950/70 text-yellow-300 border-yellow-800/60';
      dot = 'bg-yellow-500';
      break;
    case 'GUARDED':
      bg = 'bg-blue-950/70 text-blue-300 border-blue-800/60';
      dot = 'bg-blue-500';
      break;
    case 'LOW':
      bg = 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60';
      dot = 'bg-emerald-500';
      break;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border ${bg}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      <span>{level}</span>
      {showScore && score !== undefined && (
        <span className="font-mono text-[11px] opacity-80 border-l border-current/20 pl-1.5 ml-0.5">
          {(score * 100).toFixed(1)}%
        </span>
      )}
    </span>
  );
};
