import { useEffect, useState } from 'react';
import { db } from '../data/db';
import type { DailySelfCheck, SelfCareItem } from '../data/types';
import { todayKey } from '../utils/date';

function uid(): string {
  return crypto.randomUUID();
}

const DEFAULT_SELF_CARE: Omit<SelfCareItem, 'id'>[] = [
  { label: 'Exercise or movement', done: false },
  { label: 'A hobby I enjoy', done: false },
  { label: 'Time with people', done: false },
];

export function useDailySelfCheck(dateKey: string = todayKey()) {
  const [check, setCheck] = useState<DailySelfCheck | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      let existing = await db.dailySelfChecks.get(dateKey);

      if (!existing) {
        existing = {
          id: dateKey,
          date: dateKey,
          selfCare: DEFAULT_SELF_CARE.map((s) => ({ ...s, id: uid() })),
          mood: 5,
        };
        await db.dailySelfChecks.add(existing);
      }

      if (!cancelled) {
        setCheck(existing);
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [dateKey]);

  const save = async (updated: DailySelfCheck) => {
    await db.dailySelfChecks.put(updated);
    setCheck(updated);
  };

  const toggleSelfCare = async (itemId: string) => {
    if (!check) return;
    const selfCare = check.selfCare.map((s) =>
      s.id === itemId ? { ...s, done: !s.done } : s,
    );
    await save({ ...check, selfCare });
  };

  const addSelfCare = async (label: string) => {
    if (!check) return;
    await save({
      ...check,
      selfCare: [
        ...check.selfCare,
        { id: uid(), label: label.trim(), done: false },
      ],
    });
  };

  const setMood = async (mood: number) => {
    if (!check) return;
    await save({ ...check, mood });
  };

  const setMoodNote = async (moodNote: string) => {
    if (!check) return;
    await save({ ...check, moodNote });
  };

  return {
    check,
    loading,
    toggleSelfCare,
    addSelfCare,
    setMood,
    setMoodNote,
  };
}
