import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  Network,
  BarChart3,
  BrainCircuit,
  Activity,
  ShieldCheck,
  Search
} from 'lucide-react';
import { InferenceModeBadge } from '../common/InferenceModeBadge';

interface Props {
  inferenceMode?: string;
}

export const Sidebar: React.FC<Props> = ({ inferenceMode = 'DEV_MOCK_INFERENCE' }) => {
  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Transactions', path: '/transactions', icon: Receipt },
    { label: 'Abuse Rings', path: '/rings', icon: Network },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Model Insights', path: '/model-insights', icon: BrainCircuit },
    { label: 'System Health', path: '/system-health', icon: Activity },
  ];

  return (
    <aside className="w-64 bg-[#0F1523] border-r border-slate-800 flex flex-col justify-between h-screen sticky top-0 shrink-0 select-none">
      <div>
        {/* Brand Logo */}
        <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-900/30">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm text-white tracking-tight">RAZORPAY AI</h1>
            <p className="text-[11px] text-blue-400 font-medium tracking-wider uppercase">Risk Manager</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          <p className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            Core Operations
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-900/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Operating Status */}
      <div className="p-4 border-t border-slate-800/80 bg-[#0B0F17]/50 space-y-2">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Engine Mode
        </p>
        <InferenceModeBadge mode={inferenceMode} />
        <div className="text-[11px] text-slate-500 pt-1 flex justify-between items-center">
          <span>Sentinel V2: <strong className="text-slate-300">ACTIVE</strong></span>
          <span>v1.0.0</span>
        </div>
      </div>
    </aside>
  );
};
