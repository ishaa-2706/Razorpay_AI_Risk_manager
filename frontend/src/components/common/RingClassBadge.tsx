import React from 'react';
import { ShieldAlert, Network, Share2, AlertTriangle, Disc } from 'lucide-react';

interface Props {
  ringClass: string;
}

export const RingClassBadge: React.FC<Props> = ({ ringClass }) => {
  let bg = 'bg-slate-800 text-slate-300 border-slate-700';
  let Icon = Disc;

  switch (ringClass?.toUpperCase()) {
    case 'CRITICAL RING':
      bg = 'bg-red-950/80 text-red-200 border-red-700/80 font-semibold';
      Icon = ShieldAlert;
      break;
    case 'HIGH RING':
      bg = 'bg-orange-950/80 text-orange-200 border-orange-700/80 font-medium';
      Icon = AlertTriangle;
      break;
    case 'SUSPICIOUS NETWORK':
      bg = 'bg-purple-950/80 text-purple-200 border-purple-700/80';
      Icon = Network;
      break;
    case 'LINKED':
      bg = 'bg-blue-950/80 text-blue-200 border-blue-700/80';
      Icon = Share2;
      break;
    case 'ISOLATED':
      bg = 'bg-slate-900 text-slate-400 border-slate-800';
      Icon = Disc;
      break;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border ${bg}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{ringClass}</span>
    </span>
  );
};
