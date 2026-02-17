export interface User {
  id: string;
  email: string;
  phone?: string;
  name?: string;
  role?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}

export interface WalletBalance {
  balance: number;
  currency?: string;
}

export interface WalletLedgerEntry {
  id: string;
  amount: number;
  type: 'credit' | 'debit';
  description: string;
  reference?: string;
  createdAt: string;
  balanceAfter?: number;
}

export type TransactionType =
  | 'airtime'
  | 'data'
  | 'electricity'
  | 'cable'
  | 'exam'
  | 'bulk_sms';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  fee?: number;
  profit?: number;
  status: 'success' | 'pending' | 'failed';
  reference: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  recipient?: string;
  provider?: string;
  description?: string;
}

export interface AgentInfo {
  id: string;
  userId: string;
  businessName?: string;
  commissionRate?: number;
  totalSales?: number;
  totalProfit?: number;
  customersServed?: number;
}

export interface DashboardAnalytics {
  walletBalance: number;
  todaySales: number;
  todayProfit: number;
  weekProfit: number;
  monthProfit: number;
  todayTransactionsCount?: number;
  recentTransactions?: Transaction[];
}

export interface PaystackInitializeResponse {
  authorizationUrl: string;
  reference: string;
  accessCode?: string;
}

export interface SubAgent {
  id: string;
  name: string;
  phone: string;
  commissionPercent: number;
  createdAt?: string;
}

export interface ReceiptData {
  network?: string;
  number: string;
  amount: number;
  date: string;
  status: string;
  reference: string;
  type: string;
  description?: string;
}
