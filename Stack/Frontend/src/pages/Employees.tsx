import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  Shield,
  UserCheck,
  Mail,
  User,
  Key
} from 'lucide-react';
import { api } from '../services/api';
import { User as EmployeeUser, UserRole } from '../types';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';

export const Employees: React.FC = () => {
  const [employees, setEmployees] = useState<EmployeeUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    role: 'underwriter' as UserRole,
    password: '',
  });

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await api.users.getAll();
      setEmployees(data);
    } catch (err) {
      console.error('Error fetching employees:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formData.full_name || !formData.email) {
      setErrorMsg('Full name and email are required.');
      return;
    }

    try {
      setSubmitting(true);
      await api.users.create({
        full_name: formData.full_name,
        email: formData.email,
        role: formData.role,
        password: formData.password || 'TemporaryPassword123!',
      });
      setFormData({
        full_name: '',
        email: '',
        role: 'underwriter',
        password: '',
      });
      setIsModalOpen(false);
      fetchEmployees();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Failed to create employee');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (id: number) => {
    if (window.confirm('Are you sure you want to revoke system access for this employee?')) {
      try {
        await api.users.deactivate(id);
        fetchEmployees();
      } catch (err) {
        alert('Failed to deactivate employee');
      }
    }
  };

  const filtered = employees.filter(emp =>
    emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const roleColors: Record<UserRole, string> = {
    admin: 'bg-red-50 text-red-700 border-red-200',
    underwriter: 'bg-blue-50 text-blue-700 border-blue-200',
    claims_officer: 'bg-amber-50 text-amber-700 border-amber-200',
    sales_agent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Staff & Employees
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Underwriters, claims examiners, sales reps, and administrative officers
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          Add Staff Member
        </Button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="w-full sm:w-80">
          <Input
            placeholder="Search staff by name, email or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading staff directory...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">No Staff Records</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              Add underwriters or claims agents to access policy data.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/70">
                <tr>
                  <th className="px-6 py-3.5">Staff Name</th>
                  <th className="px-6 py-3.5">Corporate Email</th>
                  <th className="px-6 py-3.5">Assigned Role</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(emp => (
                  <tr key={emp.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <div>{emp.full_name}</div>
                        <span className="text-[10px] text-slate-400 font-normal">Staff ID: #{emp.id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">{emp.email}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold capitalize border ${
                        roleColors[emp.role] || 'bg-slate-100 text-slate-700'
                      }`}>
                        {emp.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        emp.is_active ? 'text-emerald-700' : 'text-slate-400'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${emp.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        {emp.is_active ? 'Active Access' : 'Revoked'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {emp.is_active ? (
                        <button
                          onClick={() => handleDeactivate(emp.id)}
                          className="text-xs text-red-600 hover:text-red-800 font-semibold transition-colors"
                        >
                          Revoke Access
                        </button>
                      ) : (
                        <span className="text-xs text-slate-300">Disabled</span>
                      )}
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
        title="Register Staff Member"
        subtitle="Provision employee access into Abay Insurance System"
      >
        <form onSubmit={handleCreateEmployee} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <Input
            label="Full Name *"
            placeholder="e.g. Almaz Kebede"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            required
          />

          <Input
            label="Corporate Email *"
            type="email"
            placeholder="almaz@abayinsurance.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Assigned Operational Role *
            </label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
              className="block w-full rounded-lg text-sm border border-slate-300 px-3.5 py-2 focus:border-abay-brand focus:ring-abay-100 focus:outline-none"
            >
              <option value="underwriter">Underwriter (Policy Issuance & Risk Assessment)</option>
              <option value="claims_officer">Claims Officer (Incident Review & Settlement)</option>
              <option value="sales_agent">Sales Agent (Customer Acquisition)</option>
              <option value="admin">System Administrator (Full Access)</option>
            </select>
          </div>

          <Input
            label="Initial Access Password"
            type="password"
            placeholder="••••••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            helperText="Default temporary password will be assigned if left empty."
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
              Save Employee
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

