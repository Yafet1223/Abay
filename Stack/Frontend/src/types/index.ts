export type CustomerType = 'individual' | 'business';

export interface Customer {
  id: number;
  customer_type: CustomerType;
  name: string;
  email?: string | null;
  phone: string;
  address?: string | null;
  is_active: boolean;
  created_at: string;
}

export type UserRole = 'admin' | 'underwriter' | 'claims_officer' | 'sales_agent';

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface InsuranceProduct {
  id: number;
  name: string;
  description?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface InsurancePackage {
  id: number;
  product_id: number;
  name: string;
  description?: string | null;
  base_premium: number;
  coverage_limit?: number | null;
  is_active: boolean;
  created_at: string;
}

export type PolicyStatus = 'pending' | 'active' | 'expired' | 'cancelled';

export interface InsurancePolicy {
  id: number;
  policy_number: string;
  customer_id: number;
  package_id: number;
  start_date: string;
  end_date: string;
  premium_amount: number;
  coverage_amount: number;
  status: PolicyStatus;
  created_at: string;
}

export type PaymentMethod = 'cash' | 'bank_transfer' | 'credit_card' | 'mobile_money';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface Payment {
  id: number;
  policy_id: number;
  amount: number;
  payment_method: PaymentMethod;
  transaction_reference?: string | null;
  status: PaymentStatus;
  paid_at?: string | null;
  created_at: string;
}

export type ClaimStatus = 'submitted' | 'under_review' | 'approved' | 'rejected' | 'settled';

export interface InsuranceClaim {
  id: number;
  claim_number: string;
  policy_id: number;
  incident_date: string;
  description: string;
  claimed_amount: number;
  approved_amount?: number | null;
  status: ClaimStatus;
  created_at: string;
}

