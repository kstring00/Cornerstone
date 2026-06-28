import { useCallback, useEffect, useState } from 'react';
import { db } from '../data/db';
import type { LedgerItem, VisionEntry, VisionHorizon, VisionRoad } from '../data/types';

export function useVisionEntries(road?: VisionRoad) {
  const [entries, setEntries] = useState<VisionEntry[]>([]);

  const refresh = useCallback(async () => {
    let q = db.visionEntries.orderBy('createdAt').reverse();
    const all = await q.toArray();
    setEntries(road ? all.filter((e) => e.road === road) : all);
  }, [road]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addEntry = async (
    horizon: VisionHorizon,
    road: VisionRoad,
    text: string,
  ) => {
    await db.visionEntries.add({
      id: crypto.randomUUID(),
      horizon,
      road,
      text: text.trim(),
      createdAt: Date.now(),
    });
    await refresh();
  };

  return { entries, addEntry, refresh };
}

export function useLedgerForFork() {
  const [items, setItems] = useState<LedgerItem[]>([]);

  useEffect(() => {
    db.ledgerItems.toArray().then(setItems);
  }, []);

  return items;
}
