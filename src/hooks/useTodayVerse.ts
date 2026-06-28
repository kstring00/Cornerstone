import { useEffect, useState } from 'react';
import { db } from '../data/db';
import type { ScriptureVerse } from '../data/types';
import { dayOfYearIndex } from '../utils/date';

export function useTodayVerse() {
  const [verse, setVerse] = useState<ScriptureVerse | null>(null);

  useEffect(() => {
    async function load() {
      const verses = await db.scriptureVerses.toArray();
      if (verses.length === 0) return;
      const index = dayOfYearIndex() % verses.length;
      setVerse(verses[index]);
    }
    load();
  }, []);

  return verse;
}

export function useScriptureVerses() {
  const [verses, setVerses] = useState<ScriptureVerse[]>([]);

  useEffect(() => {
    db.scriptureVerses.toArray().then(setVerses);
  }, []);

  const refresh = () => db.scriptureVerses.toArray().then(setVerses);

  const updateVerse = async (verse: ScriptureVerse) => {
    await db.scriptureVerses.put(verse);
    await refresh();
  };

  return { verses, updateVerse, refresh };
}
