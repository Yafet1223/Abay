import React, { useEffect, useState } from 'react';
import {
  Box,
  Plus,
  Search,
  Check,
  Shield,
  Layers,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { InsurancePackage, InsuranceProduct } from '../types';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';

export const Packages: React.FC = () => {
  const [packages, setPackages] = useState<InsurancePackage[]>([]);
  const [products, setProducts] = useState<InsuranceProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    product_id: '',
    name: '',
    description: '',
    base_premium: '',
    coverage_limit: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [packData, prodData] = await Promise.all([
        api.packages.getAll(),
        api.products.getAll(),
      ]);
      setPackages(packData);
      setProducts(prodData);
    } catch (err) {
      console.error('Error fetching packages/products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formData.product_id || !formData.name || !formData.base_premium) {
      setErrorMsg('Product line, package title, and base premium are required.');
      return;
    }

    try {
      setSubmitting(true);
      await api.packages.create({
        product_id: Number(formData.product_id),
        name: formData.name,
        description: formData.description.trim() ? formData.description : undefined,
        base_premium: Number(formData.base_premium),
        coverage_limit: formData.coverage_limit ? Number(formData.coverage_limit) : null,
      });

      setFormData({
        product_id: '',
        name: '',
        description: '',
        base_premium: '',
        coverage_limit: '',
      });
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Failed to create package');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (id: number) => {
    if (window.confirm('Are you sure you want to deactivate this package tier?')) {
      try {
        await api.packages.deactivate(id);
        fetchData();
      } catch (err) {
        alert('Failed to deactivate package');
      }
    }
  };

  const getProductName = (productId: number) => {
    const p = products.find(prod => prod.id === productId);
    return p ? p.name : `Product #${productId}`;
  };

  const filtered = packages.filter(pkg => {
    const matchesSearch =
      pkg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getProductName(pkg.product_id).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProduct =
      selectedProductId === 'all' || pkg.product_id.toString() === selectedProductId;
    return matchesSearch && matchesProduct;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Insurance Packages & Tiers
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configurable premium schedules and maximum coverage brackets
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          Add Plan Package
        </Button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="w-full sm:w-80">
          <Input
            placeholder="Search packages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="w-full sm:w-auto flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 shrink-0">Filter Product:</span>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-1 focus:ring-abay-brand"
          >
            <option value="all">All Product Lines</option>
            {products.map(p => (
              <option key={p.id} value={p.id.toString()}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading plan packages...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <Box className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">No Packages Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              Add customized tier options (e.g. Gold Fleet, Standard Life, Third Party Liability).
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/70">
                <tr>
                  <th className="px-6 py-3.5">Package Title</th>
                  <th className="px-6 py-3.5">Parent Product Line</th>
                  <th className="px-6 py-3.5">Base Premium (ETB)</th>
                  <th className="px-6 py-3.5">Coverage Limit (ETB)</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(pkg => (
                  <tr key={pkg.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-abay-50 text-abay-brand flex items-center justify-center font-bold text-xs shrink-0">
                        <Box className="w-4 h-4" />
                      </div>
                      <div>
                        <div>{pkg.name}</div>
                        <p className="text-[11px] text-slate-400 font-normal max-w-xs truncate">
                          {pkg.description || 'Standard policy tier specifications.'}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs">
                        <Layers className="w-3 h-3 text-abay-brand" />
                        {getProductName(pkg.product_id)}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {Number(pkg.base_premium).toLocaleString()} ETB
                    </td>
                    <td className="px-6 py-4 text-emerald-700 font-semibold">
                      {pkg.coverage_limit
                        ? `${Number(pkg.coverage_limit).toLocaleString()} ETB`
                        : 'Unlimited / Negotiated'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        pkg.is_active ? 'text-emerald-700' : 'text-slate-400'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${pkg.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        {pkg.is_active ? 'Available' : 'Retired'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {pkg.is_active ? (
                        <button
                          onClick={() => handleDeactivate(pkg.id)}
                          className="text-xs text-red-600 hover:text-red-800 font-semibold transition-colors"
                        >
                          Deactivate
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
        title="Add Insurance Package"
        subtitle="Configure a rate tier for a specific product portfolio"
      >
        <form onSubmit={handleCreatePackage} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Parent Product Line *
            </label>
            <select
              value={formData.product_id}
              onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
              required
              className="block w-full rounded-lg text-sm border border-slate-300 px-3.5 py-2 focus:border-abay-brand focus:ring-abay-100 focus:outline-none"
            >
              <option value="">-- Choose Insurance Line --</option>
              {products.filter(p => p.is_active).map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <Input
            label="Package Plan Name *"
            placeholder="e.g. Gold Commercial Comprehensive"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Base Premium (ETB) *"
              type="number"
              step="0.01"
              placeholder="e.g. 15000"
              value={formData.base_premium}
              onChange={(e) => setFormData({ ...formData, base_premium: e.target.value })}
              required
            />
            <Input
              label="Coverage Limit (ETB)"
              type="number"
              step="0.01"
              placeholder="e.g. 500000"
              value={formData.coverage_limit}
              onChange={(e) => setFormData({ ...formData, coverage_limit: e.target.value })}
              helperText="Leave empty for unlimited coverage"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Package Inclusions / Description
            </label>
            <textarea
              rows={3}
              className="block w-full rounded-lg text-sm border border-slate-300 p-3 focus:border-abay-brand focus:ring-abay-100 focus:outline-none"
              placeholder="e.g. Free roadside assistance, third-party bodily injury cover..."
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
              Save Package
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

