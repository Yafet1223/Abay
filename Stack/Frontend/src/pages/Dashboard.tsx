import React, { useEffect, useState } from 'react';
import {
  Users,
  FileCheck,
  CreditCard,
  ShieldAlert,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  Plus
} from 'lucide-react';
import { api } from '../services/api';
import { Customer, InsurancePolicy, Payment, InsuranceClaim } from '../types';
import { Button } from '../components/common/Button';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [c, pol, pay, clm] = await Promise.all([
        api.customers.getAll().catch(() => []),
        api.policies.getAll().catch(() => []),
        api.payments.getAll().catch(() => []),
        api.claims.getAll().catch(() => []),
      ]);
      setCustomers(c);
      setPolicies(pol);
      setPayments(pay);
      setClaims(clm);
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalCollected = payments.reduce((acc, p) => acc + Number(p.amount || 0), 0);
  const activePolicies = policies.filter(p => p.status === 'active').length;
  const pendingClaims = claims.filter(c => c.status === 'submitted' || c.status === 'under_review').length;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-abay-brand to-abay-700 p-8 text-white shadow-xl shadow-abay-brand/10">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-md mb-3 text-white border border-white/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Abay Insurance Enterprise Portal
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome to Abay Insurance CRM
          </h1>
          <p className="mt-2 text-sm text-abay-100 font-normal leading-relaxed">
            Monitor real-time customer registrations, issue active policies, track premium payments,
            and review incident claims across all corporate branches.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              variant="secondary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => onNavigate('customers')}
            >
              Add Customer
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-white/30 text-white hover:bg-white/10"
              icon={<ArrowUpRight className="w-4 h-4" />}
              onClick={() => onNavigate('policies')}
            >
              Issue Policy
            </Button>
          </div>
        </div>

        {/* Decorative Wave/Emblem background styling */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-12 top-6 opacity-10 text-9xl font-black select-none pointer-events-none">
          ዓባይ
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Customers Stat */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Customers
            </span>
            <div className="w-9 h-9 rounded-xl bg-abay-50 text-abay-brand flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              {loading ? '...' : customers.length}
            </span>
            <span className="text-xs text-slate-500">Registered</span>
          </div>
        </div>

        {/* Policies Stat */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Active Policies
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FileCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              {loading ? '...' : activePolicies}
            </span>
            <span className="text-xs text-slate-500">of {policies.length} Total</span>
          </div>
        </div>

        {/* Payments Stat */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Premiums Collected
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-2xl font-black text-slate-900">
              {loading ? '...' : `${totalCollected.toLocaleString()} ETB`}
            </span>
          </div>
        </div>

        {/* Claims Stat */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Pending Claims
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              {loading ? '...' : pendingClaims}
            </span>
            <span className="text-xs text-slate-500">Need Review</span>
          </div>
        </div>
      </div>

      {/* Two-Column Section: Recent Policies & Recent Claims */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        {/* Policies Widget */}
        <div className="bg-white rounded-2xl border border-slate-200/70 shadow-xs p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Latest Policies Issued</h3>
              <p className="text-xs text-slate-500">Recent customer coverage records</p>
            </div>
            <button
              onClick={() => onNavigate('policies')}
              className="text-xs font-semibold text-abay-brand hover:text-abay-brandDark flex items-center gap-1"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">Loading policies...</div>
          ) : policies.length === 0 ? (
            <div className="py-12 text-center border-2 border-dashed border-slate-100 rounded-xl">
              <FileCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-600">No policies issued yet</p>
              <p className="text-xs text-slate-400 mt-0.5">Click "Issue Policy" above to start</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {policies.slice(0, 5).map(pol => (
                <div key={pol.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{pol.policy_number}</div>
                    <div className="text-xs text-slate-500">
                      Term: {pol.start_date} ~ {pol.end_date}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-slate-900">
                      {Number(pol.premium_amount).toLocaleString()} ETB
                    </span>
                    <span className={`block text-[10px] font-bold uppercase rounded px-1.5 py-0.5 mt-0.5 ${
                      pol.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {pol.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Claims Widget */}
        <div className="bg-white rounded-2xl border border-slate-200/70 shadow-xs p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Recent Incident Claims</h3>
              <p className="text-xs text-slate-500">Incoming indemnity requests</p>
            </div>
            <button
              onClick={() => onNavigate('claims')}
              className="text-xs font-semibold text-abay-brand hover:text-abay-brandDark flex items-center gap-1"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">Loading claims...</div>
          ) : claims.length === 0 ? (
            <div className="py-12 text-center border-2 border-dashed border-slate-100 rounded-xl">
              <ShieldAlert className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-600">No claims submitted yet</p>
              <p className="text-xs text-slate-400 mt-0.5">Claims filed against policies will appear here</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {claims.slice(0, 5).map(clm => (
                <div key={clm.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{clm.claim_number}</div>
                    <div className="text-xs text-slate-500">Incident: {clm.incident_date}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-amber-700">
                      {Number(clm.claimed_amount).toLocaleString()} ETB
                    </span>
                    <span className="block text-[10px] font-bold uppercase rounded px-1.5 py-0.5 mt-0.5 bg-amber-50 text-amber-700">
                      {clm.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

