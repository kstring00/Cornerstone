import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import type { WeaponType } from '../../data/types';
import { useWeapons } from '../../hooks/useWeapons';

const TYPES: { value: WeaponType; label: string }[] = [
  { value: 'scripture', label: 'Scripture' },
  { value: 'action', label: 'Action' },
  { value: 'call', label: 'Call someone' },
  { value: 'place', label: 'Go somewhere' },
];

export function WeaponsScreen() {
  const { loading, mergedList, addWeapon, togglePin, pinVictoryWeapon, removeWeapon } =
    useWeapons();
  const [newText, setNewText] = useState('');
  const [newType, setNewType] = useState<WeaponType>('action');

  const list = mergedList();

  const handleAdd = async () => {
    if (!newText.trim()) return;
    await addWeapon(newText, newType);
    setNewText('');
  };

  return (
    <div className="space-y-8 animate-gentle-in pb-4">
      <header>
        <p className="text-stone-500 text-sm tracking-wide uppercase mb-1">
          Weapons
        </p>
        <h1 className="text-xl text-stone-800 font-medium">Pin what works</h1>
        <p className="text-stone-500 text-sm mt-1">
          Pinned weapons appear on the Hold screen. Light for now — full Arsenal is Phase 4.
        </p>
      </header>

      {loading ? (
        <p className="text-stone-400">Loading…</p>
      ) : list.length === 0 ? (
        <p className="text-stone-400 text-sm text-center py-8">
          Log a victory or add a weapon below.
        </p>
      ) : (
        <ul className="space-y-2">
          {list.map((entry) => (
            <li
              key={entry.text}
              className="bg-white rounded-2xl p-4 border border-stone-100 flex items-center gap-3"
            >
              <button
                type="button"
                onClick={async () => {
                  if (entry.weaponId) {
                    await togglePin(entry.weaponId);
                  } else {
                    await pinVictoryWeapon(entry.text, entry.type ?? 'action');
                  }
                }}
                className={`shrink-0 w-10 h-10 rounded-full text-lg flex items-center justify-center transition-colors ${
                  entry.pinned
                    ? 'bg-stone-600 text-stone-50'
                    : 'bg-stone-100 text-stone-400'
                }`}
                aria-label={entry.pinned ? 'Unpin' : 'Pin'}
              >
                ★
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-stone-800">{entry.text}</p>
                <p className="text-stone-400 text-xs">
                  {entry.fromVictory && !entry.weaponId
                    ? 'From victory log'
                    : entry.type}
                </p>
              </div>
              {entry.weaponId && (
                <button
                  type="button"
                  onClick={() => removeWeapon(entry.weaponId!)}
                  className="text-stone-300 hover:text-stone-500 px-2 text-sm"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <section className="bg-stone-100/80 rounded-3xl p-5 space-y-3">
        <h2 className="text-stone-700 font-medium text-sm">Add a weapon</h2>
        <select
          value={newType}
          onChange={(e) => setNewType(e.target.value as WeaponType)}
          className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white min-h-[48px]"
        >
          {TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="What helps you resist?"
          className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white min-h-[48px]"
        />
        <Button variant="secondary" className="w-full" onClick={handleAdd}>
          Add weapon
        </Button>
      </section>

      <Link to="/settings" className="text-stone-400 text-sm">
        ← Back to settings
      </Link>
    </div>
  );
}
