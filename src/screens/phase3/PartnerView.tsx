import { Link } from 'react-router-dom';
import { FRICTION_STATUS_LABELS } from '../../data/types';
import { useFriction } from '../../hooks/useFriction';

/** Read-only view for handing phone to partner. No editing. */
export function PartnerViewScreen() {
  const { barriers, partner, loading } = useFriction();
  const shared = barriers.filter((b) => b.sharedWithPartner);

  return (
    <div className="min-h-dvh bg-stone-50 px-5 py-8 max-w-lg mx-auto animate-gentle-in">
      <header className="text-center space-y-3 mb-8">
        <p className="text-stone-400 text-sm uppercase tracking-wide">
          Partner View
        </p>
        <h1 className="text-xl text-stone-800 font-medium">
          Where the walls stand
        </h1>
        <p className="text-stone-500 text-sm leading-relaxed">
          {partner?.name ? `${partner.name} — ` : ''}
          You are here to see, not to manage. Cornerstone carries the watching — not you.
        </p>
      </header>

      {loading ? (
        <p className="text-stone-400 text-center">Loading…</p>
      ) : shared.length === 0 ? (
        <p className="text-stone-400 text-sm text-center py-12">
          No barriers have been shared for partner visibility yet.
        </p>
      ) : (
        <ul className="space-y-4">
          {shared.map((b) => (
            <li
              key={b.id}
              className="bg-white rounded-2xl p-5 border border-stone-100"
            >
              <p className="text-stone-800 font-medium">{b.label}</p>
              <p className="text-grace-500 text-sm mt-1">
                {FRICTION_STATUS_LABELS[b.status]}
              </p>
              {b.renewalDate && (
                <p className="text-stone-400 text-sm mt-2">
                  Renewal: {new Date(b.renewalDate).toLocaleDateString()}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="text-stone-300 text-xs text-center mt-12">
        Read-only · Hand phone back when done
      </p>
    </div>
  );
}

export function PartnerViewExit() {
  return (
    <div className="fixed bottom-6 left-0 right-0 flex justify-center safe-bottom pointer-events-none">
      <Link
        to="/settings"
        className="pointer-events-auto px-6 py-3 bg-stone-600 text-stone-50 rounded-2xl text-sm shadow-lg"
      >
        Exit Partner View
      </Link>
    </div>
  );
}
