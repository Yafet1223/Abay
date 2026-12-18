import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Plus,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { api } from '../services/api';
import { InsuranceClaim, InsurancePolicy, ClaimStatus } from '../types';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';

export const Claims: React.FC = () => {
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ClaimStatus>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    policy_id: '',
    incident_date: todayStr,
    claimed_amount: '',
    description: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [claimData, polData] = await Promise.all([
        api.claims.getAll(),
        api.policies.getAll(),
      ]);
      setClaims(claimData);
      setPolicies(polData);
    } catch (err) {
      console.error('Error fetching claims:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formData.policy_id || !formData.incident_date || !formData.claimed_amount || !formData.description) {
      setErrorMsg('All fields are required to register an insurance incident claim.');
      return;
    }

    try {
      setSubmitting(true);
      await api.claims.create({
        policy_id: Number(formData.policy_id),
        incident_date: formData.incident_date,
        claimed_amount: Number(formData.claimed_amount),
        description: formData.description,
      });

      setFormData({
        policy_id: '',
        incident_date: todayStr,
        claimed_amount: '',
        description: '',
      });
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Failed to file claim');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (claimId: number, status: ClaimStatus) => {
    try {
      await api.claims.update(claimId, { status });
      fetchData();
    } catch (err) {
      alert('Failed to update claim status');
    }
  };

  const getPolicyNumber = (policyId: number) => {
    const pol = policies.find(p => p.id === policyId);
    return pol ? pol.policy_number : `Policy #${policyId}`;
  };

  const filtered = claims.filter(c => {
    const matchesSearch =
      c.claim_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getPolicyNumber(c.policy_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusColors: Record<ClaimStatus, string> = {
    submitted: 'bg-blue-50 text-blue-700 border-blue-200',
    under_review: 'bg-amber-50 text-amber-700 border-amber-200',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    settled: 'bg-purple-50 text-purple-700 border-purple-200',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Insurance Claims Operations
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Indemnity claim notifications, loss assessments, and settlement authorization
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          Submit Loss Claim
        </Button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="w-full sm:w-80">
          <Input
            placeholder="Search claims by number or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto w-full sm:w-auto">
          <span className="text-xs font-semibold text-slate-500 mr-1">Status:</span>
          {(['all', 'submitted', 'under_review', 'approved', 'rejected', 'settled'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-abay-brand text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading claims ledger...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <ShieldAlert className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">No Claims on Record</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              File a loss or damage claim against an active insurance policy.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/70">
                <tr>
                  <th className="px-6 py-3.5">Claim Number</th>
                  <th className="px-6 py-3.5">Underlying Policy</th>
                  <th className="px-6 py-3.5">Incident Date</th>
                  <th className="px-6 py-3.5">Claimed Amount</th>
                  <th className="px-6 py-3.5">Incident Summary</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Process Claim</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900 text-xs">
                      {c.claim_number}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-abay-brand text-xs">
                      {getPolicyNumber(c.policy_id)}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {c.incident_date}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-slate-900">
                      {Number(c.claimed_amount).toLocaleString()} ETB
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600 max-w-xs truncate" title={c.description}>
                      {c.description}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold capitalize border ${
                        statusColors[c.status]
                      }`}>
                        {c.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <select
                        value={c.status}
                        onChange={(e) => handleStatusChange(c.id, e.target.value as ClaimStatus)}
                        className="text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-700 focus:outline-none"
                      >
                        <option value="submitted">Submitted</option>
                        <option value="under_review">Under Review</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="settled">Settled</option>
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
        title="Submit New Incident Claim"
        subtitle="Initiate an insurance claim review against an active policy"
      >
        <form onSubmit={handleCreateClaim} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Covered Policy *
            </label>
            <select
              value={formData.policy_id}
              onChange={(e) => setFormData({ ...formData, policy_id: e.target.value })}
              required
              className="block w-full rounded-lg text-sm border border-slate-300 px-3.5 py-2 focus:border-abay-brand focus:ring-abay-100 focus:outline-none"
            >
              <option value="">-- Choose Insured Policy --</option>
              {policies.filter(p => p.status === 'active').map(pol => (
                <option key={pol.id} value={pol.id}>
                  {pol.policy_number} (Coverage Limit: {Number(pol.coverage_amount).toLocaleString()} ETB)
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1">
              Note: Only policies in 'Active' state can have claims filed against them.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Incident Date *"
              type="date"
              max={todayStr}
              value={formData.incident_date}
              onChange={(e) => setFormData({ ...formData, incident_date: e.target.value })}
              required
            />
            <Input
              label="Total Claimed Amount (ETB) *"
              type="number"
              step="0.01"
              placeholder="e.g. 45000"
              value={formData.claimed_amount}
              onChange={(e) => setFormData({ ...formData, claimed_amount: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Incident Description & Loss Cause *
            </label>
            <textarea
              rows={4}
              required
              className="block w-full rounded-lg text-sm border border-slate-300 p-3 focus:border-abay-brand focus:ring-abay-100 focus:outline-none"
              placeholder="Provide exact details of loss: location, cause of accident/damage, third party involvement, police report number..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
              File Claim Document
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

