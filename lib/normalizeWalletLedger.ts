/**
 * Wallet ledger API returns: { success, data: [ { id, amount, entry_type, description, reference, created_at, ... } ], pagination }
 */
export interface WalletLedgerEntryRaw {
  id: string;
  amount: number;
  entry_type?: string;
  description?: string;
  reference?: string;
  created_at?: string;
}

export interface WalletLedgerEntry {
  id: string;
  amount: number;
  type: string;
  description: string;
  reference?: string;
  createdAt: string;
}

export function parseWalletLedgerResponse(data: unknown): WalletLedgerEntry[] {
  if (!data || typeof data !== 'object') return [];
  const d = data as Record<string, unknown>;
  let arr: unknown[] = [];
  if (Array.isArray(d.data)) {
    arr = d.data;
  } else if (d.data && typeof d.data === 'object' && Array.isArray((d.data as Record<string, unknown>).entries)) {
    arr = (d.data as { entries: unknown[] }).entries;
  } else if (Array.isArray((d as { entries?: unknown[] }).entries)) {
    arr = (d as { entries: unknown[] }).entries;
  } else if (Array.isArray((d as { transactions?: unknown[] }).transactions)) {
    arr = (d as { transactions: unknown[] }).transactions;
  }
  return arr.map((item) => {
    const t = item as WalletLedgerEntryRaw;
    return {
      id: t.id,
      amount: Number(t.amount) || 0,
      type: t.entry_type ?? 'credit',
      description: t.description ?? (t.entry_type === 'credit' ? 'Wallet funding' : 'Debit'),
      reference: t.reference,
      createdAt: t.created_at ?? new Date().toISOString(),
    };
  });
}
