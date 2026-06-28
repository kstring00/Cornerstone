import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { NextRightThingCard } from '../../components/NextRightThingCard';
import { useDailyContainer } from '../../hooks/useDailyContainer';
import { useNextRightThing } from '../../hooks/useNextRightThing';
import { useTodayVerse } from '../../hooks/useTodayVerse';
import { formatDisplayDate, todayKey } from '../../utils/date';

export function FoundationStone() {
  const verse = useTodayVerse();
  const { next, loading } = useNextRightThing();
  const { container, loading: containerLoading } = useDailyContainer();

  const showContainerPreview =
    container &&
    !containerLoading &&
    next?.state !== 'morning-anchors' &&
    container.anchors.length > 0;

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
            &ldquo;{verse.text}&rdquo;
          </p>
        </section>
      )}

      <NextRightThingCard next={next} loading={loading} />

      {showContainerPreview && (
        <section className="bg-stone-50 rounded-2xl px-5 py-4 border border-stone-100">
          <div className="flex justify-between items-baseline mb-2">
            <p className="text-stone-500 text-xs">Today&apos;s container</p>
            <span className="text-stone-400 text-xs">
              {formatDisplayDate(todayKey())}
            </span>
          </div>
          <ul className="space-y-1">
            {container.anchors.map((anchor) => (
              <li
                key={anchor.id}
                className="flex items-center gap-2 text-sm text-stone-600"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    anchor.done ? 'bg-grace-400' : 'bg-stone-300'
                  }`}
                />
                <span className={anchor.done ? 'text-stone-400' : ''}>
                  {anchor.label}
                </span>
              </li>
            ))}
          </ul>
          {container.keptContainer !== null && (
            <p className="text-stone-400 text-xs mt-2">
              {container.keptContainer
                ? 'Container kept — grace, not performance'
                : 'Container open — grace, not failure'}
            </p>
          )}
        </section>
      )}

      <div className="pt-2">
        <Link to="/impulse">
          <Button
            variant="primary"
            size="lg"
            className="w-full shadow-lg shadow-stone-200/50"
          >
            I&apos;m having an urge
          </Button>
        </Link>
      </div>
    </div>
  );
}
