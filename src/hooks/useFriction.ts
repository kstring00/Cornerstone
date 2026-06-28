import { useCallback, useEffect, useState } from 'react';
import { db, getRenewalReminders } from '../data/db';
import type {
  AccountabilityPartner,
  FrictionBarrier,
  FrictionBarrierStatus,
  FrictionBarrierType,
} from '../data/types';

export function useFriction() {
  const [barriers, setBarriers] = useState<FrictionBarrier[]>([]);
  const [partner, setPartner] = useState<AccountabilityPartner | null>(null);
  const [renewals, setRenewals] = useState<FrictionBarrier[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [b, partners, r] = await Promise.all([
      db.frictionBarriers.toArray(),
      db.accountabilityPartners.toArray(),
      getRenewalReminders(),
    ]);
    setBarriers(b);
    setPartner(partners[0] ?? null);
    setRenewals(r);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateBarrier = async (barrier: FrictionBarrier) => {
    await db.frictionBarriers.put(barrier);
    await refresh();
  };

  const addBarrier = async (
    type: FrictionBarrierType,
    label: string,
    whyItHelps?: string,
  ) => {
    await db.frictionBarriers.add({
      id: crypto.randomUUID(),
      type,
      label: label.trim(),
      status: 'not_started',
      sharedWithPartner: false,
      whyItHelps,
    });
    await refresh();
  };

  const removeBarrier = async (id: string) => {
    await db.frictionBarriers.delete(id);
    await refresh();
  };

  const savePartner = async (name: string, relationship?: string) => {
    const existing = await db.accountabilityPartners.toCollection().first();
    const entry: AccountabilityPartner = {
      id: existing?.id ?? crypto.randomUUID(),
      name: name.trim(),
      relationship: relationship?.trim(),
    };
    await db.accountabilityPartners.put(entry);
    await refresh();
  };

  const toggleShare = async (id: string) => {
    const b = await db.frictionBarriers.get(id);
    if (!b) return;
    await db.frictionBarriers.update(id, {
      sharedWithPartner: !b.sharedWithPartner,
    });
    await refresh();
  };

  const setStatus = async (id: string, status: FrictionBarrierStatus) => {
    await db.frictionBarriers.update(id, { status });
    await refresh();
  };

  return {
    barriers,
    partner,
    renewals,
    loading,
    updateBarrier,
    addBarrier,
    removeBarrier,
    savePartner,
    toggleShare,
    setStatus,
    refresh,
  };
}
