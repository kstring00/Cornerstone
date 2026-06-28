import { useCallback, useEffect, useState } from 'react';
import { db } from '../data/db';
import type { LedgerDomain, LedgerItem } from '../data/types';

export function useLedger() {
  const [items, setItems] = useState<LedgerItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const all = await db.ledgerItems.toArray();
    setItems(all);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addItem = async (domain: LedgerDomain, text: string) => {
    const item: LedgerItem = {
      id: crypto.randomUUID(),
      domain,
      text: text.trim(),
    };
    await db.ledgerItems.add(item);
    await refresh();
  };

  const updateItem = async (item: LedgerItem) => {
    await db.ledgerItems.put(item);
    await refresh();
  };

  const removeItem = async (id: string) => {
    await db.ledgerItems.delete(id);
    await refresh();
  };

  const byDomain = (domain: LedgerDomain) =>
    items.filter((i) => i.domain === domain);

  return { items, loading, addItem, updateItem, removeItem, byDomain, refresh };
}
