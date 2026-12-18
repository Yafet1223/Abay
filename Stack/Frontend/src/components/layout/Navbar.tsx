import React from 'react';
import { Bell, RefreshCw, ShieldCheck, User } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onRefresh,
  isRefreshing = false
}) => {
  const titles: Record<string, { title: string; subtitle: string }> = {
    dashboard: { title: 'Executive Overview', subtitle: 'Real-time performance, active policies & claim metrics' },
    customers: { title: 'Customer Management', subtitle: 'Manage corporate & individual insurance policyholders' },
    policies: { title: 'Insurance Policies', subtitle: 'Track policy issuances, start/end terms & coverage limits' },
    claims: { title: 'Claims Center', subtitle: 'Process incoming insurance claims and verify policy coverage' },
    payments: { title: 'Premium Payments', subtitle: 'Monitor policy premium collections and transaction records' },
    products: { title: 'Insurance Products', subtitle: 'Primary coverage lines offered by Abay Insurance S.C.' },
    packages: { title: 'Product Packages', subtitle: 'Tiered premium plans and customizable policy options' },
    employees: { title: 'Employee & Staff Access', subtitle: 'Manage CRM access roles and underwriting agents' },
  };

  const current = titles[currentPage] || { title: 'Abay Insurance CRM', subtitle: 'Core Insurance Enterprise System' };

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between shrink-0 shadow-xs">
      <div>
        <h2 className="text-lg font-bold text-slate-900 tracking-tight">
          {current.title}
        </h2>
        <p className="text-xs text-slate-500 hidden sm:block">
          {current.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh Data"
            className="p-2 text-slate-500 hover:text-abay-brand hover:bg-slate-50 rounded-lg transition-colors border border-slate-200/60"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-abay-brand' : ''}`} />
          </button>
        )}

        <div className="h-6 w-px bg-slate-200 mx-1" />

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-1">
          <div className="w-8 h-8 rounded-full bg-abay-50 border border-abay-200 flex items-center justify-center text-abay-brand font-bold text-xs">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden md:block text-left">
            <div className="text-xs font-bold text-slate-900 leading-none">
              Admin Underwriter
            </div>
            <div className="flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3 h-3 text-emerald-500" />
              <span className="text-[10px] text-slate-500 font-medium">Headquarters</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

