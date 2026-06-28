import { useEffect, useState } from 'react';
import { db } from '../data/db';
import type { UrgeEvent, VictoryRecord } from '../data/types';

export function useVictories() {
  const [victories, setVictories] = useState<VictoryRecord[]>([]);
  const [urgeEvents, setUrgeEvents] = useState<UrgeEvent[]>([]);

  const refresh = async () => {
    const [v, u] = await Promise.all([
      db.victoryRecords.orderBy('timestamp').reverse().toArray(),
      db.urgeEvents.orderBy('timestamp').toArray(),
    ]);
    setVictories(v);
    setUrgeEvents(u);
  };

  useEffect(() => {
    refresh();
  }, []);

  const addVictory = async (
    record: Omit<VictoryRecord, 'id' | 'timestamp'>,
  ) => {
    const entry: VictoryRecord = {
      ...record,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    await db.victoryRecords.add(entry);
    await refresh();
    return entry;
  };

  return {
    victories,
    urgeEvents,
    victoryCount: victories.length,
    refresh,
    addVictory,
  };
}
