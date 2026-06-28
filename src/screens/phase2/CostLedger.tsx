import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import {
  LEDGER_DOMAIN_LABELS,
  type LedgerDomain,
  type LedgerItem,
} from '../../data/types';
import { useLedger } from '../../hooks/useLedger';

const DOMAINS = Object.keys(LEDGER_DOMAIN_LABELS) as LedgerDomain[];

export function CostLedgerScreen() {
  const { loading, addItem, updateItem, removeItem, byDomain } = useLedger();
  const [newDomain, setNewDomain] = useState<LedgerDomain>('calling');
  const [newText, setNewText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!newText.trim()) return;
    await addItem(newDomain, newText);
    setNewText('');
  };

  return (
    <div className="space-y-8 animate-gentle-in pb-4">
      <header>
        <p className="text-stone-500 text-sm tracking-wide uppercase mb-1">
          Cost Ledger
        </p>
        <h1 className="text-xl text-stone-800 font-medium">What you protect</h1>
        <p className="text-stone-500 text-sm mt-1">
          These appear on the Hold screen — motivation, not fear.
        </p>
      </header>

      {loading ? (
        <p className="text-stone-400">Loading…</p>
      ) : (
        DOMAINS.map((domain) => {
          const domainItems = byDomain(domain);
          if (domainItems.length === 0) return null;
          return (
            <section
              key={domain}
              className="bg-white rounded-3xl p-5 border border-stone-100 space-y-3"
            >
              <h2 className="text-stone-600 text-sm font-medium">
                {LEDGER_DOMAIN_LABELS[domain]}
              </h2>
              <ul className="space-y-2">
                {domainItems.map((item) => (
                  <LedgerRow
                    key={item.id}
                    item={item}
                    editing={editingId === item.id}
                    onEdit={() => setEditingId(item.id)}
                    onDone={() => setEditingId(null)}
                    onUpdate={updateItem}
                    onRemove={() => removeItem(item.id)}
                  />
                ))}
              </ul>
            </section>
          );
        })
      )}

      <section className="bg-stone-100/80 rounded-3xl p-5 space-y-3">
        <h2 className="text-stone-700 font-medium text-sm">Add something</h2>
        <select
          value={newDomain}
          onChange={(e) => setNewDomain(e.target.value as LedgerDomain)}
          className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white min-h-[48px]"
        >
          {DOMAINS.map((d) => (
            <option key={d} value={d}>
              {LEDGER_DOMAIN_LABELS[d]}
            </option>
          ))}
        </select>
        <input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="What are you protecting?"
          className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white min-h-[48px]"
        />
        <Button variant="secondary" className="w-full" onClick={handleAdd}>
          Add to ledger
        </Button>
      </section>

      <Link to="/settings" className="text-stone-400 text-sm">
        ← Back to settings
      </Link>
    </div>
  );
}

function LedgerRow({
  item,
  editing,
  onEdit,
  onDone,
  onUpdate,
  onRemove,
}: {
  item: LedgerItem;
  editing: boolean;
  onEdit: () => void;
  onDone: () => void;
  onUpdate: (item: LedgerItem) => void;
  onRemove: () => void;
}) {
  if (editing) {
    return (
      <li className="flex gap-2">
        <input
          autoFocus
          value={item.text}
          onChange={(e) => onUpdate({ ...item, text: e.target.value })}
          onBlur={onDone}
          onKeyDown={(e) => e.key === 'Enter' && onDone()}
          className="flex-1 px-3 py-2 rounded-xl border border-stone-200 min-h-[44px]"
        />
        <button
          type="button"
          onClick={onRemove}
          className="text-stone-300 hover:text-stone-500 px-2"
          aria-label="Remove"
        >
          ×
        </button>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        onClick={onEdit}
        className="w-full text-left text-stone-700 py-2 min-h-[44px]"
      >
        {item.text}
      </button>
    </li>
  );
}
