import { Link } from 'react-router-dom';
import { Button } from './ui/Button';
import type { NextRightThing } from '../hooks/useNextRightThing';

interface NextRightThingCardProps {
  next: NextRightThing | null;
  loading?: boolean;
}

export function NextRightThingCard({ next, loading }: NextRightThingCardProps) {
  if (loading || !next) {
    return (
      <section className="bg-white rounded-3xl p-6 border border-stone-100 min-h-[140px] flex items-center justify-center">
        <p className="text-stone-400 text-sm">Finding your next step…</p>
      </section>
    );
  }

  return (
    <section className="bg-white rounded-3xl p-6 border border-stone-100 shadow-sm space-y-4">
      <p className="text-stone-400 text-xs tracking-wide uppercase">
        Next right thing
      </p>
      <div className="space-y-2">
        <h2 className="text-lg text-stone-800 font-medium leading-snug">
          {next.primaryAction}
        </h2>
        <p className="text-stone-500 text-sm leading-relaxed">
          {next.supportingCopy}
        </p>
      </div>

      {next.anchorPreview && next.anchorPreview.length > 0 && (
        <ul className="space-y-1.5 pt-1">
          {next.anchorPreview.map((a) => (
            <li
              key={a.id}
              className="flex items-center gap-2 text-sm text-stone-600"
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  a.done ? 'bg-grace-400' : 'bg-stone-300'
                }`}
              />
              <span className={a.done ? 'text-stone-400 line-through' : ''}>
                {a.label}
              </span>
            </li>
          ))}
        </ul>
      )}

      <Link to={next.route}>
        <Button variant="gentle" size="lg" className="w-full">
          Go →
        </Button>
      </Link>
    </section>
  );
}
