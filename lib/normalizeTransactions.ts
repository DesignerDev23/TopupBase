/**
 * Backend returns: { success, data: [{ id, transaction_type, amount, status, internal_reference, created_at, ... }], pagination }
 * Normalize to app Transaction shape.
 */
export interface ApiTransactionRaw {
  id: string;
  transaction_type?: string;
  type?: string;
  amount: number;
  status: string;
  internal_reference?: string;
  external_reference?: string;
  reference?: string;
  created_at?: string;
  createdAt?: string;
  recipient?: string;
  provider?: string;
}

const CREDIT_TYPES = ['wallet_funding', 'funding', 'credit', 'deposit', 'transfer_in'];

export interface TransactionNormalized {
  id: string;
  type: string;
  amount: number;
  status: string;
  reference: string;
  createdAt: string;
  isCredit: boolean;
  recipient?: string;
  provider?: string;
}

export function normalizeTransaction(item: ApiTransactionRaw): TransactionNormalized {
  const rawType = (item.transaction_type ?? item.type ?? 'transaction') as string;
  const type = rawType.replace(/_/g, ' ');
  const ref = item.internal_reference ?? item.external_reference ?? item.reference ?? item.id;
  const createdAt = item.created_at ?? item.createdAt ?? new Date().toISOString();
  const status = item.status === 'completed' ? 'success' : item.status;
  const amount = Number(item.amount) || 0;
  const isCredit = CREDIT_TYPES.some((t) => rawType.toLowerCase().includes(t));
  return {
    id: item.id,
    type,
    amount: Math.abs(amount),
    status,
    reference: ref,
    createdAt,
    isCredit,
    recipient: item.recipient,
    provider: item.provider,
  };
}

export function parseTransactionsResponse(data: unknown): TransactionNormalized[] {
  if (!data || typeof data !== 'object') return [];
  const d = data as Record<string, unknown>;
  // API returns { data: [...] } or { data: { transactions: [...] } }
  let arr: unknown[] = [];
  if (Array.isArray(d.data)) {
    arr = d.data;
  } else if (d.data && typeof d.data === 'object' && Array.isArray((d.data as Record<string, unknown>).transactions)) {
    arr = (d.data as { transactions: unknown[] }).transactions;
  } else if (Array.isArray(d.transactions)) {
    arr = d.transactions;
  }
  return arr.map((t) => normalizeTransaction(t as ApiTransactionRaw));
}
