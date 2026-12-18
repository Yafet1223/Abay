import axios from 'axios';
import {
  Customer,
  User,
  InsuranceProduct,
  InsurancePackage,
  InsurancePolicy,
  Payment,
  InsuranceClaim
} from '../types';

// Use relative URL so Vite proxy directs to http://127.0.0.1:8000/api
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // System Health
  checkHealth: () => axios.get('/health'),
  checkDbHealth: () => axios.get('/health/db'),

  // Customers
  customers: {
    getAll: () => apiClient.get<Customer[]>('/customers/').then(r => r.data),
    getById: (id: number) => apiClient.get<Customer>(`/customers/${id}`).then(r => r.data),
    create: (data: Omit<Customer, 'id' | 'is_active' | 'created_at'>) =>
      apiClient.post<Customer>('/customers/', data).then(r => r.data),
    update: (id: number, data: Partial<Customer>) =>
      apiClient.patch<Customer>(`/customers/${id}`, data).then(r => r.data),
    deactivate: (id: number) =>
      apiClient.patch<Customer>(`/customers/${id}/deactivate`).then(r => r.data),
  },

  // Users (Employees)
  users: {
    getAll: () => apiClient.get<User[]>('/users/').then(r => r.data),
    getById: (id: number) => apiClient.get<User>(`/users/${id}`).then(r => r.data),
    create: (data: { full_name: string; email: string; role: string; password?: string }) =>
      apiClient.post<User>('/users/', data).then(r => r.data),
    update: (id: number, data: Partial<User>) =>
      apiClient.patch<User>(`/users/${id}`, data).then(r => r.data),
    deactivate: (id: number) =>
      apiClient.patch<User>(`/users/${id}/deactivate`).then(r => r.data),
  },

  // Insurance Products
  products: {
    getAll: () => apiClient.get<InsuranceProduct[]>('/insurance-products/').then(r => r.data),
    getById: (id: number) => apiClient.get<InsuranceProduct>(`/insurance-products/${id}`).then(r => r.data),
    create: (data: { name: string; description?: string }) =>
      apiClient.post<InsuranceProduct>('/insurance-products/', data).then(r => r.data),
    update: (id: number, data: Partial<InsuranceProduct>) =>
      apiClient.patch<InsuranceProduct>(`/insurance-products/${id}`, data).then(r => r.data),
    deactivate: (id: number) =>
      apiClient.patch<InsuranceProduct>(`/insurance-products/${id}/deactivate`).then(r => r.data),
  },

  // Insurance Packages
  packages: {
    getAll: () => apiClient.get<InsurancePackage[]>('/insurance-packages/').then(r => r.data),
    getById: (id: number) => apiClient.get<InsurancePackage>(`/insurance-packages/${id}`).then(r => r.data),
    getByProductId: (productId: number) =>
      apiClient.get<InsurancePackage[]>(`/insurance-packages/product/${productId}`).then(r => r.data),
    create: (data: {
      product_id: number;
      name: string;
      description?: string;
      base_premium: number;
      coverage_limit?: number | null;
    }) => apiClient.post<InsurancePackage>('/insurance-packages/', data).then(r => r.data),
    update: (id: number, data: Partial<InsurancePackage>) =>
      apiClient.patch<InsurancePackage>(`/insurance-packages/${id}`, data).then(r => r.data),
    deactivate: (id: number) =>
      apiClient.patch<InsurancePackage>(`/insurance-packages/${id}/deactivate`).then(r => r.data),
  },

  // Insurance Policies
  policies: {
    getAll: () => apiClient.get<InsurancePolicy[]>('/insurance-policies/').then(r => r.data),
    getById: (id: number) => apiClient.get<InsurancePolicy>(`/insurance-policies/${id}`).then(r => r.data),
    getByCustomerId: (customerId: number) =>
      apiClient.get<InsurancePolicy[]>(`/insurance-policies/customer/${customerId}`).then(r => r.data),
    create: (data: {
      customer_id: number;
      package_id: number;
      start_date: string;
      end_date: string;
      premium_amount: number;
      coverage_amount: number;
    }) => apiClient.post<InsurancePolicy>('/insurance-policies/', data).then(r => r.data),
    update: (id: number, data: Partial<InsurancePolicy>) =>
      apiClient.patch<InsurancePolicy>(`/insurance-policies/${id}`, data).then(r => r.data),
  },

  // Payments
  payments: {
    getAll: () => apiClient.get<Payment[]>('/payments/').then(r => r.data),
    getById: (id: number) => apiClient.get<Payment>(`/payments/${id}`).then(r => r.data),
    getByPolicyId: (policyId: number) =>
      apiClient.get<Payment[]>(`/payments/policy/${policyId}`).then(r => r.data),
    create: (data: {
      policy_id: number;
      amount: number;
      payment_method: string;
      transaction_reference?: string;
    }) => apiClient.post<Payment>('/payments/', data).then(r => r.data),
    update: (id: number, data: Partial<Payment>) =>
      apiClient.patch<Payment>(`/payments/${id}`, data).then(r => r.data),
  },

  // Insurance Claims
  claims: {
    getAll: () => apiClient.get<InsuranceClaim[]>('/insurance-claims/').then(r => r.data),
    getById: (id: number) => apiClient.get<InsuranceClaim>(`/insurance-claims/${id}`).then(r => r.data),
    getByPolicyId: (policyId: number) =>
      apiClient.get<InsuranceClaim[]>(`/insurance-claims/policy/${policyId}`).then(r => r.data),
    create: (data: {
      policy_id: number;
      incident_date: string;
      description: string;
      claimed_amount: number;
    }) => apiClient.post<InsuranceClaim>('/insurance-claims/', data).then(r => r.data),
    update: (id: number, data: Partial<InsuranceClaim>) =>
      apiClient.patch<InsuranceClaim>(`/insurance-claims/${id}`, data).then(r => r.data),
  },
};

