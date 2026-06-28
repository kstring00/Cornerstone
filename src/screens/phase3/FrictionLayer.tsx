import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { buildPartnerShareSummary } from '../../data/exportImport';
import {
  FRICTION_STATUS_LABELS,
  FRICTION_TYPE_LABELS,
  type FrictionBarrier,
  type FrictionBarrierStatus,
} from '../../data/types';
import { useFriction } from '../../hooks/useFriction';

const STATUSES: FrictionBarrierStatus[] = [
  'not_started',
  'in_place',
  'needs_renewal',
];

export function FrictionLayerScreen() {
  const {
    barriers,
    partner,
    renewals,
    loading,
    updateBarrier,
    addBarrier,
    toggleShare,
    savePartner,
  } = useFriction();
  const [partnerName, setPartnerName] = useState('');
  const [partnerRel, setPartnerRel] = useState('');
  const [shareCopied, setShareCopied] = useState(false);

  const handleCopyShare = async () => {
    const text = buildPartnerShareSummary(partner?.name, barriers);
    try {
      await navigator.clipboard.writeText(text);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      /* fallback: user can use Partner View */
    }
  };

  return (
    <div className="space-y-8 animate-gentle-in pb-4">
      <header>
        <p className="text-stone-500 text-sm tracking-wide uppercase mb-1">
          Friction Layer
        </p>
        <h1 className="text-xl text-stone-800 font-medium">Standing walls</h1>
        <p className="text-stone-500 text-sm mt-1">
          Barriers that live outside the app. Show your partner where your walls stand — they see, never manage.
        </p>
      </header>

      {renewals.length > 0 && (
        <section className="bg-warm-50 rounded-2xl p-4 border border-warm-200 space-y-2">
          <p className="text-warm-500 text-sm font-medium">Renewal coming up</p>
          {renewals.map((b) => (
            <p key={b.id} className="text-stone-600 text-sm">
              {b.label} — renews{' '}
              {b.renewalDate
                ? new Date(b.renewalDate).toLocaleDateString()
                : 'soon'}
            </p>
          ))}
        </section>
      )}

      {loading ? (
        <p className="text-stone-400">Loading…</p>
      ) : (
        <ul className="space-y-4">
          {barriers.map((b) => (
            <BarrierCard
              key={b.id}
              barrier={b}
              onUpdate={updateBarrier}
              onToggleShare={() => toggleShare(b.id)}
            />
          ))}
        </ul>
      )}

      <section className="bg-stone-100/80 rounded-3xl p-5 space-y-3">
        <h2 className="text-stone-700 font-medium text-sm">Accountability partner</h2>
        <p className="text-stone-400 text-xs">
          Local label only — no contact integration. They see what you share on your unlocked phone.
        </p>
        <input
          value={partnerName || partner?.name || ''}
          onChange={(e) => setPartnerName(e.target.value)}
          placeholder="Partner name (optional)"
          className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white min-h-[48px]"
        />
        <input
          value={partnerRel || partner?.relationship || ''}
          onChange={(e) => setPartnerRel(e.target.value)}
          placeholder="Relationship (e.g. spouse)"
          className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white min-h-[48px]"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            savePartner(partnerName || partner?.name || 'Partner', partnerRel)
          }
        >
          Save partner name
        </Button>
      </section>

      <div className="flex flex-col gap-3">
        <Link to="/partner-view">
          <Button variant="gentle" className="w-full">
            Open Partner View
          </Button>
        </Link>
        <Button variant="secondary" onClick={handleCopyShare}>
          {shareCopied ? 'Copied!' : 'Copy share summary'}
        </Button>
      </div>

      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          addBarrier('custom', 'Custom barrier', 'Your own friction point.')
        }
      >
        + Add custom barrier
      </Button>

      <Link to="/settings" className="text-stone-400 text-sm">
        ← Back to settings
      </Link>
    </div>
  );
}

function BarrierCard({
  barrier,
  onUpdate,
  onToggleShare,
}: {
  barrier: FrictionBarrier;
  onUpdate: (b: FrictionBarrier) => void;
  onToggleShare: () => void;
}) {
  return (
    <li className="bg-white rounded-2xl p-4 border border-stone-100 space-y-3">
      <div>
        <p className="text-stone-400 text-xs">
          {FRICTION_TYPE_LABELS[barrier.type]}
        </p>
        <p className="text-stone-800 font-medium">{barrier.label}</p>
        {barrier.whyItHelps && (
          <p className="text-stone-500 text-sm mt-1">{barrier.whyItHelps}</p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onUpdate({ ...barrier, status: s })}
            className={`px-3 py-2 rounded-full text-xs min-h-[36px] ${
              barrier.status === s
                ? 'bg-stone-600 text-stone-50'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            {FRICTION_STATUS_LABELS[s]}
          </button>
        ))}
      </div>
      {barrier.status === 'in_place' || barrier.status === 'needs_renewal' ? (
        <label className="block text-sm text-stone-500">
          Renewal date (optional)
          <input
            type="date"
            value={
              barrier.renewalDate
                ? new Date(barrier.renewalDate).toISOString().slice(0, 10)
                : ''
            }
            onChange={(e) =>
              onUpdate({
                ...barrier,
                renewalDate: e.target.value
                  ? new Date(e.target.value).getTime()
                  : undefined,
                setUpDate: barrier.setUpDate ?? Date.now(),
              })
            }
            className="w-full mt-1 px-3 py-2 rounded-xl border border-stone-200 min-h-[44px]"
          />
        </label>
      ) : null}
      <button
        type="button"
        onClick={onToggleShare}
        className={`text-sm min-h-[44px] ${
          barrier.sharedWithPartner ? 'text-grace-500' : 'text-stone-400'
        }`}
      >
        {barrier.sharedWithPartner
          ? '★ Visible in Partner View'
          : 'Share with partner'}
      </button>
    </li>
  );
}
