import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { EpisodeDescentChart } from '../../components/ui/EpisodeDescentChart';
import { StrengthChart } from '../../components/ui/StrengthChart';
import { useVictories } from '../../hooks/useVictories';
import type { UrgeEvent } from '../../data/types';

type ChartView = 'over-time' | 'episode';

export function VictoryLog() {
  const { victories, urgeEvents, victoryCount } = useVictories();
  const [chartView, setChartView] = useState<ChartView>('over-time');
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string | null>(
    null,
  );

  const chartData = urgeEvents
    .filter((e) => e.outcome !== 'open')
    .map((e) => ({ timestamp: e.timestamp, strength: e.strength }));

  const episodesWithCheckpoints = urgeEvents.filter(
    (e) => (e.checkpoints?.length ?? 0) >= 1,
  );

  const selectedEpisode: UrgeEvent | undefined = selectedEpisodeId
    ? urgeEvents.find((e) => e.id === selectedEpisodeId)
    : episodesWithCheckpoints[episodesWithCheckpoints.length - 1];

  return (
    <div className="space-y-8 animate-gentle-in pb-4">
      <header className="flex justify-between items-start">
        <div>
          <p className="text-stone-500 text-sm tracking-wide uppercase mb-1">
            Victory Log
          </p>
          <h1 className="text-xl text-stone-800 font-medium">
            {victoryCount} cumulative {victoryCount === 1 ? 'victory' : 'victories'}
          </h1>
        </div>
        <Link to="/victories/new">
          <Button variant="gentle" size="sm">
            + Log victory
          </Button>
        </Link>
      </header>

      <section className="bg-white rounded-3xl p-6 border border-stone-100 space-y-4">
        <div className="flex gap-2">
          <ChartTab
            active={chartView === 'over-time'}
            onClick={() => setChartView('over-time')}
            label="Over time"
          />
          <ChartTab
            active={chartView === 'episode'}
            onClick={() => setChartView('episode')}
            label="Within episode"
          />
        </div>

        {chartView === 'over-time' ? (
          <>
            <h2 className="text-stone-700 font-medium text-sm">
              Urge strength over time
            </h2>
            <div className="flex justify-center">
              <StrengthChart data={chartData} />
            </div>
          </>
        ) : (
          <>
            <h2 className="text-stone-700 font-medium text-sm">
              Urge descent within one episode
            </h2>
            {episodesWithCheckpoints.length === 0 ? (
              <p className="text-stone-400 text-sm text-center py-6">
                Use Hold the line to capture checkpoints during an urge.
              </p>
            ) : (
              <>
                <select
                  value={selectedEpisode?.id ?? ''}
                  onChange={(e) => setSelectedEpisodeId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50 text-sm min-h-[44px]"
                >
                  {episodesWithCheckpoints.map((e) => (
                    <option key={e.id} value={e.id}>
                      {new Date(e.timestamp).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}{' '}
                      — started at {e.strength}/10
                    </option>
                  ))}
                </select>
                {selectedEpisode && (
                  <div className="flex justify-center pt-2">
                    <EpisodeDescentChart
                      checkpoints={
                        selectedEpisode.checkpoints ?? [
                          { t: 0, strength: selectedEpisode.strength },
                        ]
                      }
                      initialStrength={selectedEpisode.strength}
                    />
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-stone-700 font-medium">History</h2>
        {victories.length === 0 ? (
          <p className="text-stone-400 text-sm py-8 text-center">
            Victories will appear here. Each one matters.
          </p>
        ) : (
          <ul className="space-y-3">
            {victories.map((v) => (
              <li
                key={v.id}
                className="bg-stone-100/60 rounded-2xl p-4 space-y-2"
              >
                <p className="text-stone-400 text-xs">
                  {new Date(v.timestamp).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </p>
                {v.weapon && (
                  <p className="text-stone-700 text-sm">
                    <span className="text-stone-400">Weapon:</span> {v.weapon}
                  </p>
                )}
                {v.scripture && (
                  <p className="text-stone-700 text-sm font-serif italic">
                    {v.scripture}
                  </p>
                )}
                {v.protected && (
                  <p className="text-stone-600 text-sm">
                    Protected: {v.protected}
                  </p>
                )}
                {v.learned && (
                  <p className="text-stone-500 text-sm">Learned: {v.learned}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function ChartTab({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 py-2.5 rounded-xl text-sm font-medium min-h-[44px] transition-colors ${
        active
          ? 'bg-stone-600 text-stone-50'
          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
      }`}
    >
      {label}
    </button>
  );
}

export function VictoryForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urgeId = searchParams.get('urgeId') ?? undefined;
  const { addVictory } = useVictories();
  const [showAffirmation, setShowAffirmation] = useState(false);

  const [weapon, setWeapon] = useState('');
  const [scripture, setScripture] = useState('');
  const [replacementAction, setReplacementAction] = useState('');
  const [protectedVal, setProtectedVal] = useState('');
  const [learned, setLearned] = useState('');

  useEffect(() => {
    if (showAffirmation) {
      const t = setTimeout(() => navigate('/victories'), 2200);
      return () => clearTimeout(t);
    }
  }, [showAffirmation, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addVictory({
      urgeEventId: urgeId,
      weapon: weapon.trim(),
      scripture: scripture.trim(),
      replacementAction: replacementAction.trim(),
      protected: protectedVal.trim(),
      learned: learned.trim(),
    });
    setShowAffirmation(true);
  };

  if (showAffirmation) {
    return (
      <div className="max-w-lg mx-auto px-5 pt-6 min-h-dvh bg-stone-50 flex flex-col items-center justify-center animate-gentle-in text-center space-y-4">
        <div className="text-4xl text-grace-400">✦</div>
        <p className="font-serif text-xl text-stone-700">
          Victory logged. Well done, faithful one.
        </p>
        <p className="text-stone-400 text-sm">To God be the glory.</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-5 pt-6 space-y-6 animate-gentle-in pb-8 min-h-dvh bg-stone-50">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="text-stone-400 text-sm min-h-[44px]"
      >
        ← Back
      </button>

      <header>
        <h1 className="text-xl text-stone-800 font-medium">Log a victory</h1>
        <p className="text-stone-500 text-sm mt-1">
          What worked? What did you protect?
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="What weapon worked?" value={weapon} onChange={setWeapon} />
        <Field label="What scripture helped?" value={scripture} onChange={setScripture} multiline />
        <Field label="What replacement action worked?" value={replacementAction} onChange={setReplacementAction} />
        <Field label="What did you protect?" value={protectedVal} onChange={setProtectedVal} />
        <Field label="What did you learn?" value={learned} onChange={setLearned} />

        <Button type="submit" variant="gentle" size="lg" className="w-full">
          Save victory
        </Button>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
}) {
  const className =
    'w-full px-4 py-3 rounded-2xl border border-stone-200 bg-white text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-300 min-h-[48px]';

  return (
    <div className="space-y-2">
      <label className="text-stone-600 text-sm">{label}</label>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={2}
          className={`${className} resize-none`}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={className}
        />
      )}
    </div>
  );
}
