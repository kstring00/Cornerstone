import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { useDailyContainer } from '../../hooks/useDailyContainer';
import { useTodayVerse } from '../../hooks/useTodayVerse';
import { formatDisplayDate, todayKey } from '../../utils/date';

export function FoundationStone() {
  const verse = useTodayVerse();
  const { container, loading, toggleAnchor } = useDailyContainer();

  return (
    <div className="space-y-8 animate-gentle-in">
      <header className="space-y-3">
        <p className="text-stone-500 text-sm tracking-wide uppercase">
          Foundation Stone
        </p>
        <p className="font-serif text-stone-700 text-lg leading-relaxed italic">
          The fear of the Lord is why I do this. All of it is for His glory.
        </p>
      </header>

      {verse && (
        <section className="bg-stone-100/80 rounded-3xl p-6 space-y-3">
          <p className="text-stone-600 text-sm font-medium">{verse.ref}</p>
          <p className="font-serif text-stone-800 leading-relaxed">
            "{verse.text}"
          </p>
        </section>
      )}

      <section className="bg-white rounded-3xl p-6 border border-stone-100 shadow-sm space-y-4">
        <div className="flex justify-between items-baseline">
          <h2 className="text-stone-700 font-medium">Today's Container</h2>
          <span className="text-stone-400 text-sm">
            {formatDisplayDate(todayKey())}
          </span>
        </div>

        {loading ? (
          <p className="text-stone-400 text-sm">Loading…</p>
        ) : container ? (
          <>
            <ul className="space-y-2">
              {container.anchors.map((anchor) => (
                <li key={anchor.id}>
                  <button
                    type="button"
                    onClick={() => toggleAnchor(anchor.id)}
                    className="flex items-center gap-3 w-full text-left py-2 min-h-[44px]"
                  >
                    <span
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        anchor.done
                          ? 'bg-grace-400 border-grace-400 text-white'
                          : 'border-stone-300'
                      }`}
                    >
                      {anchor.done && '✓'}
                    </span>
                    <span
                      className={
                        anchor.done
                          ? 'text-stone-400 line-through'
                          : 'text-stone-700'
                      }
                    >
                      {anchor.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="pt-2 border-t border-stone-100">
              {container.keptContainer === null ? (
                <p className="text-stone-400 text-sm">
                  End-of-day check-in on the Container tab
                </p>
              ) : (
                <p className="text-sm">
                  {container.keptContainer ? (
                    <span className="text-grace-500">
                      Container kept today ✓
                    </span>
                  ) : (
                    <span className="text-stone-500">
                      Container open today — grace, not failure
                    </span>
                  )}
                </p>
              )}
            </div>

            <Link
              to="/container"
              className="text-stone-500 text-sm hover:text-stone-700"
            >
              Edit anchors →
            </Link>
          </>
        ) : null}
      </section>

      <div className="pt-2">
        <Link to="/impulse">
          <Button
            variant="primary"
            size="lg"
            className="w-full animate-gentle-pulse shadow-lg shadow-stone-200/50"
          >
            I'm having an urge
          </Button>
        </Link>
      </div>
    </div>
  );
}
