import React, { useEffect, useState } from 'react';
import {
  Layers,
  Plus,
  Search,
  CheckCircle2,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';
import { InsuranceProduct } from '../types';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';

export const Products: React.FC = () => {
  const [products, setProducts] = useState<InsuranceProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await api.products.getAll();
      setProducts(data);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formData.name) {
      setErrorMsg('Product name is required.');
      return;
    }

    try {
      setSubmitting(true);
      await api.products.create({
        name: formData.name,
        description: formData.description.trim() ? formData.description : undefined,
      });
      setFormData({ name: '', description: '' });
      setIsModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Failed to create product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (id: number) => {
    if (window.confirm('Are you sure you want to deactivate this product line?')) {
      try {
        await api.products.deactivate(id);
        fetchProducts();
      } catch (err) {
        alert('Failed to deactivate product');
      }
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Insurance Product Lines
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Primary underwriting portfolios offered across Ethiopian markets
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          Add Product Line
        </Button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="w-full sm:w-80">
          <Input
            placeholder="Search products by title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-slate-400">Loading insurance products...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-12 text-center">
          <Layers className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-700">No Products Registered</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Add lines like Motor Insurance, Fire & Lightning, Marine Cargo, or Life Cover.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(prod => (
            <div
              key={prod.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-abay-50 text-abay-brand flex items-center justify-center font-bold shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold ${
                    prod.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${prod.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    {prod.is_active ? 'Active Line' : 'Discontinued'}
                  </span>
                </div>
                <h3 className="font-bold text-base text-slate-900">{prod.name}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-3 leading-relaxed">
                  {prod.description || 'General commercial & personal risk mitigation product.'}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Product Code: #{prod.id}</span>
                {prod.is_active && (
                  <button
                    onClick={() => handleDeactivate(prod.id)}
                    className="text-xs text-slate-400 hover:text-red-600 font-medium transition-colors"
                  >
                    Deactivate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Insurance Product Line"
        subtitle="Define a primary underwriting category for Abay Insurance"
      >
        <form onSubmit={handleCreateProduct} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <Input
            label="Product Title *"
            placeholder="e.g. Comprehensive Motor Vehicle Insurance"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Portfolio Description
            </label>
            <textarea
              rows={3}
              className="block w-full rounded-lg text-sm border border-slate-300 p-3 focus:border-abay-brand focus:ring-abay-100 focus:outline-none"
              placeholder="Outlines coverage terms, target demographics, and liability thresholds..."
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
              Create Product
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

