import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { StrengthSlider } from '../../components/ui/StrengthSlider';
import {
  useContainerHistory,
  useDailyContainer,
} from '../../hooks/useDailyContainer';
import { useDailySelfCheck } from '../../hooks/useDailySelfCheck';
import { formatDisplayDate, getMonthDays, todayKey } from '../../utils/date';

export function DailyContainerScreen() {
  const { container, loading, toggleAnchor, updateAnchorLabel, addAnchor, removeAnchor, setKeptContainer } =
    useDailyContainer();
  const { history, keptCount, totalDecided } = useContainerHistory();
  const {
    check,
    loading: selfCheckLoading,
    toggleSelfCare,
    setMood,
    setMoodNote,
  } = useDailySelfCheck();
  const [editingId, setEditingId] = useState<string | null>(null);

  const now = new Date();
  const monthDays = getMonthDays(now.getFullYear(), now.getMonth());
  const historyMap = new Map(history.map((d) => [d.date, d]));

  return (
    <div className="space-y-8 animate-gentle-in pb-4">
      <header>
        <p className="text-stone-500 text-sm tracking-wide uppercase mb-1">
          Daily Container
        </p>
        <h1 className="text-xl text-stone-800 font-medium">
          {formatDisplayDate(todayKey())}
        </h1>
      </header>

      <section className="bg-white rounded-3xl p-6 border border-stone-100 space-y-4">
        <h2 className="text-stone-700 font-medium">Today's Anchors</h2>
        <p className="text-stone-400 text-sm">
          2–3 anchors for the day. Yesterday's carry over as defaults.
        </p>

        {loading ? (
          <p className="text-stone-400">Loading…</p>
        ) : container ? (
          <ul className="space-y-3">
            {container.anchors.map((anchor) => (
              <li key={anchor.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleAnchor(anchor.id)}
                  className={`w-7 h-7 rounded-full border-2 shrink-0 flex items-center justify-center ${
                    anchor.done
                      ? 'bg-grace-400 border-grace-400 text-white text-sm'
                      : 'border-stone-300'
                  }`}
                >
                  {anchor.done && '✓'}
                </button>

                {editingId === anchor.id ? (
                  <input
                    autoFocus
                    value={anchor.label}
                    onChange={(e) =>
                      updateAnchorLabel(anchor.id, e.target.value)
                    }
                    onBlur={() => setEditingId(null)}
                    onKeyDown={(e) => e.key === 'Enter' && setEditingId(null)}
                    className="flex-1 px-3 py-2 rounded-xl border border-stone-200 min-h-[44px]"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingId(anchor.id)}
                    className={`flex-1 text-left py-2 min-h-[44px] ${
                      anchor.done
                        ? 'text-stone-400 line-through'
                        : 'text-stone-700'
                    }`}
                  >
                    {anchor.label}
                  </button>
                )}

                {container.anchors.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeAnchor(anchor.id)}
                    className="text-stone-300 hover:text-stone-500 px-2 min-h-[44px]"
                    aria-label="Remove anchor"
                  >
                    ×
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : null}

        {container && container.anchors.length < 3 && (
          <Button variant="secondary" size="sm" onClick={addAnchor}>
            + Add anchor
          </Button>
        )}
      </section>

      <section className="bg-stone-100/80 rounded-3xl p-6 space-y-4">
        <h2 className="text-stone-700 font-medium">Did I keep the container?</h2>
        <p className="text-stone-500 text-sm">
          Your leading indicator — not a verdict, just honest data.
        </p>

        <div className="flex gap-3">
          <Button
            variant={container?.keptContainer === true ? 'gentle' : 'secondary'}
            className="flex-1"
            onClick={() => setKeptContainer(true)}
          >
            Yes
          </Button>
          <Button
            variant={
              container?.keptContainer === false ? 'primary' : 'secondary'
            }
            className="flex-1"
            onClick={() => setKeptContainer(false)}
          >
            Not today
          </Button>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-baseline">
          <h2 className="text-stone-700 font-medium">Recent history</h2>
          <span className="text-stone-500 text-sm">
            {keptCount} kept of {totalDecided} days
          </span>
        </div>

        <div className="flex flex-wrap gap-2 justify-center py-4">
          {monthDays.map((day) => {
            const record = historyMap.get(day);
            const kept = record?.keptContainer;
            const isToday = day === todayKey();

            return (
              <div
                key={day}
                title={day}
                className={`w-3 h-3 rounded-full ${
                  kept === true
                    ? 'bg-grace-400'
                    : kept === false
                      ? 'bg-stone-200 ring-1 ring-stone-300'
                      : 'bg-transparent ring-1 ring-stone-200'
                } ${isToday ? 'ring-2 ring-stone-500 ring-offset-1' : ''}`}
              />
            );
          })}
        </div>

        <p className="text-stone-400 text-xs text-center">
          Filled = kept · Empty = open or unmarked · No streaks, just trend
        </p>
      </section>

      {!selfCheckLoading && check && (
        <section
          id="self-check"
          className="bg-white rounded-3xl p-6 border border-stone-100 space-y-4"
        >
          <h2 className="text-stone-700 font-medium">Daily self-check</h2>
          <p className="text-stone-400 text-xs">
            Filling, not auditing — two taps each.
          </p>
          <ul className="space-y-1">
            {check.selfCare.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => toggleSelfCare(item.id)}
                  className="flex items-center gap-3 w-full text-left py-2 min-h-[44px]"
                >
                  <span
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      item.done
                        ? 'bg-warm-400 border-warm-400 text-white'
                        : 'border-stone-300'
                    }`}
                  >
                    {item.done && '✓'}
                  </span>
                  <span
                    className={
                      item.done
                        ? 'text-stone-400 line-through'
                        : 'text-stone-700'
                    }
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <StrengthSlider
            value={check.mood}
            onChange={setMood}
            label="Mood"
            lowLabel="Low"
            highLabel="Good"
          />
          <input
            type="text"
            value={check.moodNote ?? ''}
            onChange={(e) => setMoodNote(e.target.value)}
            placeholder="One line, optional…"
            className="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-stone-50 text-stone-800 placeholder:text-stone-400 min-h-[48px]"
          />
        </section>
      )}
    </div>
  );
}
