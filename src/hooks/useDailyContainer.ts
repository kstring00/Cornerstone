import { useEffect, useState } from 'react';
import { db } from '../data/db';
import type { DailyAnchor, DailyContainer } from '../data/types';
import { todayKey } from '../utils/date';

function uid(): string {
  return crypto.randomUUID();
}

function defaultAnchors(): DailyAnchor[] {
  return [
    { id: uid(), label: 'Morning prayer', done: false },
    { id: uid(), label: 'No gambling today', done: false },
  ];
}

async function getYesterdayKey(): Promise<string | null> {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().slice(0, 10);
}

export function useDailyContainer(dateKey: string = todayKey()) {
  const [container, setContainer] = useState<DailyContainer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      let existing = await db.dailyContainers.get(dateKey);

      if (!existing) {
        const yesterdayKey = await getYesterdayKey();
        const yesterday = yesterdayKey
          ? await db.dailyContainers.get(yesterdayKey)
          : null;

        const anchors =
          yesterday?.anchors.map((a) => ({
            id: uid(),
            label: a.label,
            done: false,
          })) ?? defaultAnchors();

        existing = {
          id: dateKey,
          date: dateKey,
          anchors,
          keptContainer: null,
        };
        await db.dailyContainers.add(existing);
      }

      if (!cancelled) {
        setContainer(existing);
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [dateKey]);

  const save = async (updated: DailyContainer) => {
    await db.dailyContainers.put(updated);
    setContainer(updated);
  };

  const toggleAnchor = async (anchorId: string) => {
    if (!container) return;
    const anchors = container.anchors.map((a) =>
      a.id === anchorId ? { ...a, done: !a.done } : a,
    );
    await save({ ...container, anchors });
  };

  const updateAnchorLabel = async (anchorId: string, label: string) => {
    if (!container) return;
    const anchors = container.anchors.map((a) =>
      a.id === anchorId ? { ...a, label } : a,
    );
    await save({ ...container, anchors });
  };

  const addAnchor = async () => {
    if (!container || container.anchors.length >= 3) return;
    await save({
      ...container,
      anchors: [
        ...container.anchors,
        { id: uid(), label: 'New anchor', done: false },
      ],
    });
  };

  const removeAnchor = async (anchorId: string) => {
    if (!container || container.anchors.length <= 2) return;
    await save({
      ...container,
      anchors: container.anchors.filter((a) => a.id !== anchorId),
    });
  };

  const setKeptContainer = async (kept: boolean) => {
    if (!container) return;
    await save({ ...container, keptContainer: kept });
  };

  return {
    container,
    loading,
    toggleAnchor,
    updateAnchorLabel,
    addAnchor,
    removeAnchor,
    setKeptContainer,
  };
}

export function useContainerHistory(monthsBack = 3) {
  const [history, setHistory] = useState<DailyContainer[]>([]);

  useEffect(() => {
    async function load() {
      const start = new Date();
      start.setMonth(start.getMonth() - monthsBack);
      const startKey = start.toISOString().slice(0, 10);
      const all = await db.dailyContainers
        .where('date')
        .aboveOrEqual(startKey)
        .toArray();
      setHistory(all.sort((a, b) => a.date.localeCompare(b.date)));
    }
    load();
  }, [monthsBack]);

  const keptCount = history.filter((d) => d.keptContainer === true).length;
  const totalDecided = history.filter((d) => d.keptContainer !== null).length;

  return { history, keptCount, totalDecided };
}
