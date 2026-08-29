import React from 'react';

interface Props {
  title: string;
  value: string | number;
  subtext?: string;
  icon: React.ElementType;
  trend?: string;
  variant?: 'default' | 'danger' | 'warning' | 'info' | 'success';
}

export const KpiCard: React.FC<Props> = ({
  title,
  value,
  subtext,
  icon: Icon,
  trend,
  variant = 'default'
}) => {
  let border = 'border-slate-800 bg-slate-900/70';
  let iconBg = 'bg-slate-800 text-slate-300';
  let valColor = 'text-white';

  switch (variant) {
    case 'danger':
      border = 'border-red-900/40 bg-red-950/20';
      iconBg = 'bg-red-900/40 text-red-400';
      valColor = 'text-red-400';
      break;
    case 'warning':
      border = 'border-amber-900/40 bg-amber-950/20';
      iconBg = 'bg-amber-900/40 text-amber-400';
      valColor = 'text-amber-400';
      break;
    case 'info':
      border = 'border-blue-900/40 bg-blue-950/20';
      iconBg = 'bg-blue-900/40 text-blue-400';
      valColor = 'text-blue-400';
      break;
    case 'success':
      border = 'border-emerald-900/40 bg-emerald-950/20';
      iconBg = 'bg-emerald-900/40 text-emerald-400';
      valColor = 'text-emerald-400';
      break;
  }

  return (
    <div className={`p-4 rounded-xl border ${border} flex flex-col justify-between transition-all hover:border-slate-700`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</p>
          <h3 className={`text-2xl font-bold font-mono mt-1 ${valColor}`}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </h3>
        </div>
        <div className={`p-2.5 rounded-lg ${iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {(subtext || trend) && (
        <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <span>{subtext}</span>
          {trend && <span className="font-mono text-slate-300">{trend}</span>}
        </div>
      )}
    </div>
  );
};
