import { useCallback, useEffect, useState } from 'react';
import { db } from '../data/db';
import type { Weapon, WeaponType } from '../data/types';

export interface VictoryWeaponEntry {
  text: string;
  fromVictory: boolean;
  weaponId?: string;
  pinned?: boolean;
  type?: WeaponType;
}

export function useWeapons() {
  const [weapons, setWeapons] = useState<Weapon[]>([]);
  const [victoryWeapons, setVictoryWeapons] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [w, victories] = await Promise.all([
      db.weapons.toArray(),
      db.victoryRecords.orderBy('timestamp').reverse().toArray(),
    ]);

    setWeapons(w);

    const seen = new Set<string>();
    const fromVictories: string[] = [];
    for (const v of victories) {
      const text = v.weapon?.trim();
      if (text && !seen.has(text.toLowerCase())) {
        seen.add(text.toLowerCase());
        fromVictories.push(text);
      }
    }
    setVictoryWeapons(fromVictories);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addWeapon = async (text: string, type: WeaponType) => {
    const weapon: Weapon = {
      id: crypto.randomUUID(),
      text: text.trim(),
      type,
      pinned: false,
      winCount: 0,
    };
    await db.weapons.add(weapon);
    await refresh();
  };

  const togglePin = async (id: string) => {
    const weapon = await db.weapons.get(id);
    if (!weapon) return;
    await db.weapons.update(id, { pinned: !weapon.pinned });
    await refresh();
  };

  const pinVictoryWeapon = async (text: string, type: WeaponType = 'action') => {
    const existing = weapons.find(
      (w) => w.text.toLowerCase() === text.toLowerCase(),
    );
    if (existing) {
      if (!existing.pinned) await db.weapons.update(existing.id, { pinned: true });
    } else {
      await db.weapons.add({
        id: crypto.randomUUID(),
        text: text.trim(),
        type,
        pinned: true,
        winCount: 0,
      });
    }
    await refresh();
  };

  const removeWeapon = async (id: string) => {
    await db.weapons.delete(id);
    await refresh();
  };

  const mergedList = (): VictoryWeaponEntry[] => {
    const map = new Map<string, VictoryWeaponEntry>();

    for (const w of weapons) {
      map.set(w.text.toLowerCase(), {
        text: w.text,
        fromVictory: false,
        weaponId: w.id,
        pinned: w.pinned,
        type: w.type,
      });
    }

    for (const text of victoryWeapons) {
      const key = text.toLowerCase();
      if (!map.has(key)) {
        map.set(key, { text, fromVictory: true });
      } else {
        map.set(key, { ...map.get(key)!, fromVictory: true });
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return a.text.localeCompare(b.text);
    });
  };

  return {
    weapons,
    victoryWeapons,
    loading,
    addWeapon,
    togglePin,
    pinVictoryWeapon,
    removeWeapon,
    mergedList,
    refresh,
  };
}
