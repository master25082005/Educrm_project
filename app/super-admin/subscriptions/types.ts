export interface SubscriptionRecord {
  id: string;
  institute: string;
  code: string;
  plan: 'Professional' | 'Enterprise' | 'Basic';
  billingCycle: 'Annual' | 'Monthly' | 'Quarterly';
  status: 'Active' | 'Expiring Soon' | 'Expired';
  startDate: string;
  nextBillingDate: string;
  amount: string;
  paymentMethod: string;
  paymentMask: string;
}

export interface StatsCard {
  title: string;
  value: string;
  growth: string;
  isPositive: boolean;
}
