import React from 'react';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Layers,
  Box,
  FileCheck,
  CreditCard,
  ShieldAlert,
  ChevronRight,
  Database
} from 'lucide-react';
import logo from '../../assets/logo.png';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  dbStatus?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  dbStatus = 'connected'
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'customers', label: 'Customers', icon: Users, badge: 'CRM' },
    { id: 'policies', label: 'Policies', icon: FileCheck },
    { id: 'claims', label: 'Claims', icon: ShieldAlert },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'products', label: 'Products', icon: Layers },
    { id: 'packages', label: 'Packages', icon: Box },
    { id: 'employees', label: 'Employees', icon: Briefcase },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col h-screen select-none shrink-0 shadow-sm">
      {/* Brand & Logo Header */}
      <div className="p-5 border-b border-slate-100 flex items-center gap-3.5 bg-gradient-to-b from-slate-50/50 to-white">
        <div className="w-12 h-12 rounded-xl bg-white p-1 border border-slate-200/70 shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
          <img
            src={logo}
            alt="Abay Insurance Logo"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="overflow-hidden">
          <h1 className="font-extrabold text-base tracking-tight text-slate-900 leading-tight">
            Abay Insurance
          </h1>
          <p className="text-[11px] font-semibold text-abay-brand uppercase tracking-wider">
            S.C. • ዓባይ ኢንሹራንስ
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Main Navigation
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`
                w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group
                ${isActive
                  ? 'bg-abay-brand text-white shadow-md shadow-abay-brand/20 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-abay-brand'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge ? (
                <span
                  className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-abay-50 text-abay-brand'
                  }`}
                >
                  {item.badge}
                </span>
              ) : isActive ? (
                <ChevronRight className="w-3.5 h-3.5 text-white/80" />
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* System & DB Status Badge at bottom */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/60">
        <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-200/60 shadow-xs">
          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-xs font-semibold text-slate-700">Database</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                dbStatus === 'connected' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
            <span className="text-[11px] font-medium text-slate-600 capitalize">
              {dbStatus}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

