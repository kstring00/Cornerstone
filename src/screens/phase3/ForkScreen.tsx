import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { LEDGER_DOMAIN_LABELS } from '../../data/types';
import { useLedgerForFork, useVisionEntries } from '../../hooks/useVision';

const GAMBLING_CONSEQUENCES = [
  'Money gone — again',
  'Trust spent with the people who matter',
  'Attention split; prayer dulled',
  'Shame knocking — but it doesn\'t get the last word',
];

const OBEDIENCE_GIFTS = [
  'Tonight: peace in the room, phone down, sleep intact',
  'Tomorrow: a clear morning, no secret to carry',
  'This week: trust compounding, bandwidth returned for what God gave you',
];

export function ForkScreen({ compact = false }: { compact?: boolean }) {
  const ledger = useLedgerForFork();
  const { entries: visionEntries, addEntry } = useVisionEntries('god');
  const [journalText, setJournalText] = useState('');
  const [showWoop, setShowWoop] = useState(false);
  const [woop, setWoop] = useState({ wish: '', outcome: '', obstacle: '', plan: '' });
  const [saved, setSaved] = useState(false);

  const latestVision = visionEntries[0];

  const handleSaveJournal = async () => {
    const text = showWoop
      ? `Wish: ${woop.wish}\nOutcome: ${woop.outcome}\nObstacle: ${woop.obstacle}\nPlan: ${woop.plan}`
      : journalText;
    if (!text.trim()) return;
    await addEntry('1y', 'god', text.trim());
    setSaved(true);
    setJournalText('');
    setWoop({ wish: '', outcome: '', obstacle: '', plan: '' });
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className={`space-y-6 animate-gentle-in ${compact ? '' : 'pb-4'}`}>
      {!compact && (
        <header>
          <p className="text-stone-500 text-sm tracking-wide uppercase mb-1">
            The Fork
          </p>
          <h1 className="text-xl text-stone-800 font-medium">Two roads</h1>
          <p className="text-stone-500 text-sm mt-1">
            Honest consequences — and a vivid, warm alternative.
          </p>
        </header>
      )}

      <div className="grid gap-4">
        <section className="bg-stone-200/60 rounded-3xl p-5 space-y-3">
          <h2 className="text-stone-600 font-medium text-sm">The gambling road</h2>
          <p className="text-stone-500 text-xs">Tonight → tomorrow → this week</p>
          <ul className="space-y-2">
            {GAMBLING_CONSEQUENCES.map((c) => (
              <li key={c} className="text-stone-600 text-sm">
                · {c}
              </li>
            ))}
          </ul>
          {ledger.length > 0 && (
            <div className="pt-2 border-t border-stone-300/50">
              <p className="text-stone-500 text-xs mb-2">What you&apos;d put at risk:</p>
              {ledger.map((item) => (
                <p key={item.id} className="text-stone-600 text-sm">
                  {LEDGER_DOMAIN_LABELS[item.domain]}: {item.text}
                </p>
              ))}
            </div>
          )}
        </section>

        <section className="bg-grace-50 rounded-3xl p-5 space-y-3 border border-grace-100">
          <h2 className="text-grace-500 font-medium text-sm">The obedience road</h2>
          <p className="text-stone-500 text-xs">Vivid — this is the one with power</p>
          <ul className="space-y-2">
            {OBEDIENCE_GIFTS.map((g) => (
              <li key={g} className="text-stone-700 text-sm font-serif">
                · {g}
              </li>
            ))}
          </ul>
          {ledger.length > 0 && (
            <div className="pt-2 border-t border-grace-200">
              <p className="text-grace-500 text-xs mb-2">What you protect:</p>
              {ledger.map((item) => (
                <p key={item.id} className="text-stone-700 text-sm">
                  {item.text}
                </p>
              ))}
            </div>
          )}
          {latestVision && (
            <blockquote className="pt-3 border-t border-grace-200 font-serif text-stone-700 italic text-sm">
              &ldquo;{latestVision.text.slice(0, 200)}
              {latestVision.text.length > 200 ? '…' : ''}&rdquo;
            </blockquote>
          )}
        </section>
      </div>

      {!compact && (
        <section className="bg-white rounded-3xl p-5 border border-stone-100 space-y-4">
          <h2 className="text-stone-700 font-medium text-sm">Abundant-life journal</h2>
          <p className="text-stone-500 text-sm italic">
            Describe your life a year from now with God first and this behind you.
          </p>
          <button
            type="button"
            onClick={() => setShowWoop(!showWoop)}
            className="text-stone-400 text-xs underline"
          >
            {showWoop ? 'Simple prompt' : 'Use WOOP structure (optional)'}
          </button>
          {showWoop ? (
            <div className="space-y-2">
              {(['wish', 'outcome', 'obstacle', 'plan'] as const).map((k) => (
                <input
                  key={k}
                  value={woop[k]}
                  onChange={(e) => setWoop({ ...woop, [k]: e.target.value })}
                  placeholder={k.charAt(0).toUpperCase() + k.slice(1)}
                  className="w-full px-4 py-3 rounded-xl border border-stone-200 min-h-[44px] text-sm"
                />
              ))}
            </div>
          ) : (
            <textarea
              value={journalText}
              onChange={(e) => setJournalText(e.target.value)}
              rows={4}
              placeholder="A year from now…"
              className="w-full px-4 py-3 rounded-2xl border border-stone-200 resize-none font-serif"
            />
          )}
          <Button variant="gentle" className="w-full" onClick={handleSaveJournal}>
            {saved ? 'Saved ✓' : 'Save vision entry'}
          </Button>
        </section>
      )}

      {!compact && (
        <Link to="/settings" className="text-stone-400 text-sm">
          ← Back to settings
        </Link>
      )}
    </div>
  );
}
