import React, { useEffect, useState } from 'react';
import {
  FileCheck,
  Plus,
  Search,
  Calendar,
  User,
  Box,
  Shield,
  Clock,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { api } from '../services/api';
import { InsurancePolicy, Customer, InsurancePackage, PolicyStatus } from '../types';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';

export const Policies: React.FC = () => {
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [packages, setPackages] = useState<InsurancePackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PolicyStatus>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Default dates: today and one year from now
  const todayStr = new Date().toISOString().split('T')[0];
  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);
  const nextYearStr = nextYear.toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    customer_id: '',
    package_id: '',
    start_date: todayStr,
    end_date: nextYearStr,
    premium_amount: '',
    coverage_amount: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [polData, custData, packData] = await Promise.all([
        api.policies.getAll(),
        api.customers.getAll(),
        api.packages.getAll(),
      ]);
      setPolicies(polData);
      setCustomers(custData);
      setPackages(packData);
    } catch (err) {
      console.error('Error fetching policies data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePackageChange = (packageIdStr: string) => {
    const pkg = packages.find(p => p.id.toString() === packageIdStr);
    setFormData(prev => ({
      ...prev,
      package_id: packageIdStr,
      premium_amount: pkg ? pkg.base_premium.toString() : prev.premium_amount,
      coverage_amount: pkg && pkg.coverage_limit ? pkg.coverage_limit.toString() : prev.coverage_amount,
    }));
  };

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formData.customer_id || !formData.package_id || !formData.premium_amount || !formData.coverage_amount) {
      setErrorMsg('Please select customer, package, and enter premium/coverage amounts.');
      return;
    }

    try {
      setSubmitting(true);
      await api.policies.create({
        customer_id: Number(formData.customer_id),
        package_id: Number(formData.package_id),
        start_date: formData.start_date,
        end_date: formData.end_date,
        premium_amount: Number(formData.premium_amount),
        coverage_amount: Number(formData.coverage_amount),
      });

      setFormData({
        customer_id: '',
        package_id: '',
        start_date: todayStr,
        end_date: nextYearStr,
        premium_amount: '',
        coverage_amount: '',
      });
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Failed to issue policy');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (policy: InsurancePolicy, newStatus: PolicyStatus) => {
    try {
      await api.policies.update(policy.id, { status: newStatus });
      fetchData();
    } catch (err) {
      alert('Failed to update policy status');
    }
  };

  const getCustomerName = (customerId: number) => {
    const c = customers.find(cust => cust.id === customerId);
    return c ? c.name : `Customer #${customerId}`;
  };

  const getPackageName = (packageId: number) => {
    const p = packages.find(pkg => pkg.id === packageId);
    return p ? p.name : `Package #${packageId}`;
  };

  const filtered = policies.filter(p => {
    const matchesSearch =
      p.policy_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getCustomerName(p.customer_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getPackageName(p.package_id).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusBadges: Record<PolicyStatus, string> = {
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    expired: 'bg-slate-100 text-slate-600 border-slate-200',
    cancelled: 'bg-red-50 text-red-700 border-red-200',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Insurance Policy Registry
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Active underwriting contracts, policy terms, and insured asset coverage
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          Issue New Policy
        </Button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="w-full sm:w-80">
          <Input
            placeholder="Search by policy number or customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto w-full sm:w-auto">
          <span className="text-xs font-semibold text-slate-500 mr-1">Status:</span>
          {(['all', 'active', 'pending', 'expired', 'cancelled'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-abay-brand text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Policies Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading policy contracts...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <FileCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">No Policies Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              Issue an insurance policy to link a client to an active package plan.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/70">
                <tr>
                  <th className="px-6 py-3.5">Policy Number</th>
                  <th className="px-6 py-3.5">Policyholder</th>
                  <th className="px-6 py-3.5">Insurance Package</th>
                  <th className="px-6 py-3.5">Coverage Term</th>
                  <th className="px-6 py-3.5">Annual Premium</th>
                  <th className="px-6 py-3.5">Coverage Limit</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(pol => (
                  <tr key={pol.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4 font-bold text-abay-brand">
                      <div className="font-mono text-xs">{pol.policy_number}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {getCustomerName(pol.customer_id)}
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      {getPackageName(pol.package_id)}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      {pol.start_date} → {pol.end_date}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-slate-900">
                      {Number(pol.premium_amount).toLocaleString()} ETB
                    </td>
                    <td className="px-6 py-4 text-emerald-700 font-bold">
                      {Number(pol.coverage_amount).toLocaleString()} ETB
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold uppercase border ${
                        statusBadges[pol.status]
                      }`}>
                        {pol.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <select
                        value={pol.status}
                        onChange={(e) => handleStatusChange(pol, e.target.value as PolicyStatus)}
                        className="text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-700 focus:outline-none"
                      >
                        <option value="active">Active</option>
                        <option value="pending">Pending</option>
                        <option value="expired">Expired</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Issue Policy Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Issue New Insurance Policy"
        subtitle="Underwrite policy coverage for a registered policyholder"
      >
        <form onSubmit={handleCreatePolicy} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Policyholder / Customer *
            </label>
            <select
              value={formData.customer_id}
              onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
              required
              className="block w-full rounded-lg text-sm border border-slate-300 px-3.5 py-2 focus:border-abay-brand focus:ring-abay-100 focus:outline-none"
            >
              <option value="">-- Choose Registered Customer --</option>
              {customers.filter(c => c.is_active).map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.customer_type}) - {c.phone}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Package Plan *
            </label>
            <select
              value={formData.package_id}
              onChange={(e) => handlePackageChange(e.target.value)}
              required
              className="block w-full rounded-lg text-sm border border-slate-300 px-3.5 py-2 focus:border-abay-brand focus:ring-abay-100 focus:outline-none"
            >
              <option value="">-- Choose Package Plan --</option>
              {packages.filter(p => p.is_active).map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} (Base Premium: {Number(p.base_premium).toLocaleString()} ETB)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Policy Start Date *"
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              required
            />
            <Input
              label="Policy Expiry Date *"
              type="date"
              value={formData.end_date}
              onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Agreed Premium Amount (ETB) *"
              type="number"
              step="0.01"
              placeholder="e.g. 15000"
              value={formData.premium_amount}
              onChange={(e) => setFormData({ ...formData, premium_amount: e.target.value })}
              required
            />
            <Input
              label="Total Coverage Limit (ETB) *"
              type="number"
              step="0.01"
              placeholder="e.g. 500000"
              value={formData.coverage_amount}
              onChange={(e) => setFormData({ ...formData, coverage_amount: e.target.value })}
              required
            />
          </div>

          <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={submitting}
            >
              Issue Policy Document
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

