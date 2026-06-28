import { useEffect, useState } from 'react';
import { db } from '../data/db';
import type { QuickSelectChip } from '../data/types';

export function useQuickSelectChips(category: QuickSelectChip['category']) {
  const [chips, setChips] = useState<QuickSelectChip[]>([]);

  useEffect(() => {
    db.quickSelectChips
      .where('category')
      .equals(category)
      .toArray()
      .then(setChips);
  }, [category]);

  return chips;
}
