import React from 'react';

interface Props {
  priority: string;
}

export const PriorityBadge: React.FC<Props> = ({ priority }) => {
  let style = 'bg-slate-800 text-slate-300 border-slate-700';

  switch (priority?.toUpperCase()) {
    case 'IMMEDIATE':
      style = 'bg-red-500/20 text-red-300 border-red-500/40 font-bold';
      break;
    case 'HIGH':
      style = 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-semibold';
      break;
    case 'MEDIUM':
      style = 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40';
      break;
    case 'LOW':
      style = 'bg-slate-700/40 text-slate-400 border-slate-600/30';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono border uppercase tracking-wider ${style}`}>
      {priority}
    </span>
  );
};
