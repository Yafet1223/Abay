import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  DollarSign
} from 'lucide-react';
import { api } from '../services/api';
import { Payment, InsurancePolicy, PaymentMethod, PaymentStatus } from '../types';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';

export const Payments: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    policy_id: '',
    amount: '',
    payment_method: 'bank_transfer' as PaymentMethod,
    transaction_reference: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [payData, polData] = await Promise.all([
        api.payments.getAll(),
        api.policies.getAll(),
      ]);
      setPayments(payData);
      setPolicies(polData);
    } catch (err) {
      console.error('Error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formData.policy_id || !formData.amount) {
      setErrorMsg('Policy and payment amount are required.');
      return;
    }

    try {
      setSubmitting(true);
      await api.payments.create({
        policy_id: Number(formData.policy_id),
        amount: Number(formData.amount),
        payment_method: formData.payment_method,
        transaction_reference: formData.transaction_reference.trim() ? formData.transaction_reference : undefined,
      });

      setFormData({
        policy_id: '',
        amount: '',
        payment_method: 'bank_transfer',
        transaction_reference: '',
      });
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (paymentId: number, status: PaymentStatus) => {
    try {
      await api.payments.update(paymentId, { status });
      fetchData();
    } catch (err) {
      alert('Failed to update payment status');
    }
  };

  const getPolicyNumber = (policyId: number) => {
    const pol = policies.find(p => p.id === policyId);
    return pol ? pol.policy_number : `Policy #${policyId}`;
  };

  const filtered = payments.filter(p =>
    getPolicyNumber(p.policy_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.transaction_reference && p.transaction_reference.toLowerCase().includes(searchTerm.toLowerCase())) ||
    p.payment_method.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statusColors: Record<PaymentStatus, string> = {
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    failed: 'bg-red-50 text-red-700 border-red-200',
    refunded: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Premium Payment Receipts
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Collection ledger for policy installments, bank transfers, and mobile money
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          Record Premium Payment
        </Button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="w-full sm:w-80">
          <Input
            placeholder="Search payments by policy or tx reference..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading collection records...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <CreditCard className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">No Payments Recorded</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              Record a client premium settlement against an issued policy contract.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/70">
                <tr>
                  <th className="px-6 py-3.5">Receipt ID</th>
                  <th className="px-6 py-3.5">Policy Contract</th>
                  <th className="px-6 py-3.5">Amount Paid</th>
                  <th className="px-6 py-3.5">Payment Method</th>
                  <th className="px-6 py-3.5">Tx Reference</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">
                      #{p.id}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-abay-brand text-xs">
                      {getPolicyNumber(p.policy_id)}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-slate-900">
                      {Number(p.amount).toLocaleString()} ETB
                    </td>
                    <td className="px-6 py-4 capitalize text-slate-600 font-medium">
                      {p.payment_method.replace('_', ' ')}
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">
                      {p.transaction_reference || '—'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold capitalize border ${
                        statusColors[p.status]
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <select
                        value={p.status}
                        onChange={(e) => handleStatusChange(p.id, e.target.value as PaymentStatus)}
                        className="text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-700 focus:outline-none"
                      >
                        <option value="completed">Completed</option>
                        <option value="pending">Pending</option>
                        <option value="failed">Failed</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Premium Settlement"
        subtitle="Log an incoming customer payment for a policy invoice"
      >
        <form onSubmit={handleCreatePayment} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Policy Contract *
            </label>
            <select
              value={formData.policy_id}
              onChange={(e) => setFormData({ ...formData, policy_id: e.target.value })}
              required
              className="block w-full rounded-lg text-sm border border-slate-300 px-3.5 py-2 focus:border-abay-brand focus:ring-abay-100 focus:outline-none"
            >
              <option value="">-- Choose Target Policy --</option>
              {policies.map(pol => (
                <option key={pol.id} value={pol.id}>
                  {pol.policy_number} (Annual Premium: {Number(pol.premium_amount).toLocaleString()} ETB)
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Payment Amount (ETB) *"
            type="number"
            step="0.01"
            placeholder="e.g. 15000"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Settlement Method *
            </label>
            <select
              value={formData.payment_method}
              onChange={(e) => setFormData({ ...formData, payment_method: e.target.value as PaymentMethod })}
              className="block w-full rounded-lg text-sm border border-slate-300 px-3.5 py-2 focus:border-abay-brand focus:ring-abay-100 focus:outline-none"
            >
              <option value="bank_transfer">Bank Transfer (CBE, Awash, Abay Bank, Dashen)</option>
              <option value="mobile_money">Mobile Money (Telebirr, CBE Birr)</option>
              <option value="credit_card">Debit / Credit Card</option>
              <option value="cash">Cash Settlement (Branch Cashier)</option>
            </select>
          </div>

          <Input
            label="Bank Transaction / Slip Reference"
            placeholder="e.g. TXN-ABAY-984210 / FT2409192"
            value={formData.transaction_reference}
            onChange={(e) => setFormData({ ...formData, transaction_reference: e.target.value })}
          />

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
              Record Payment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

