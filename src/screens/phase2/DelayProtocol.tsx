import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { EpisodeDescentChart } from '../../components/ui/EpisodeDescentChart';
import { StrengthSlider } from '../../components/ui/StrengthSlider';
import { ForkScreen } from '../phase3/ForkScreen';
import { db, getDelayWeaponText, getProtectList, getSettings } from '../../data/db';
import type { LedgerItem, UrgeEvent } from '../../data/types';
import {
  formatCountdownMs,
  useRecheckIn,
} from '../../hooks/useRecheckIn';

type Phase = 'holding' | 'recheck' | 'complete' | 'final-rate';

export function DelayProtocol() {
  const { urgeId } = useParams<{ urgeId: string }>();
  const navigate = useNavigate();

  const [urge, setUrge] = useState<UrgeEvent | null>(null);
  const [weapon, setWeapon] = useState<string | null>(null);
  const [protectList, setProtectList] = useState<LedgerItem[]>([]);
  const [delayMin, setDelayMin] = useState(10);
  const [holdStartedAt] = useState(() => Date.now());
  const [countdownMs, setCountdownMs] = useState(10 * 60 * 1000);
  const [phase, setPhase] = useState<Phase>('holding');
  const [recheckStrength, setRecheckStrength] = useState(5);
  const [finalStrength, setFinalStrength] = useState(5);
  const [totalDelayMin, setTotalDelayMin] = useState(0);
  const [showFork, setShowFork] = useState(false);

  useEffect(() => {
    async function load() {
      if (!urgeId) return;
      const [event, weaponText, ledger, settings] = await Promise.all([
        db.urgeEvents.get(urgeId),
        getDelayWeaponText(),
        getProtectList(5),
        getSettings(),
      ]);
      if (!event) {
        navigate('/');
        return;
      }
      const mins = settings.delayDurationMin ?? 10;
      setUrge(event);
      setWeapon(weaponText);
      setProtectList(ledger);
      setDelayMin(mins);
      setCountdownMs(mins * 60 * 1000);
      setFinalStrength(event.strength);

      if (!event.checkpoints?.length) {
        await db.urgeEvents.update(urgeId, {
          checkpoints: [{ t: 0, strength: event.strength }],
        });
        setUrge({ ...event, checkpoints: [{ t: 0, strength: event.strength }] });
      }
    }
    load();
  }, [urgeId, navigate]);

  const handleRecheckDue = useCallback(() => {
    setPhase('recheck');
    setRecheckStrength(urge?.strength ?? 5);
  }, [urge?.strength]);

  const { nextRecheckIn } = useRecheckIn({
    enabled: phase === 'holding' && !!urge,
    holdStartedAt,
    onRecheckDue: handleRecheckDue,
  });

  useEffect(() => {
    if (phase !== 'holding') return;
    const id = setInterval(() => {
      setCountdownMs((prev) => {
        const next = prev - 1000;
        if (next <= 0) {
          setPhase('complete');
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  const appendCheckpoint = async (strength: number, tMin: number) => {
    if (!urgeId || !urge) return;
    const checkpoints = [...(urge.checkpoints ?? []), { t: tMin, strength }];
    await db.urgeEvents.update(urgeId, { checkpoints });
    setUrge({ ...urge, checkpoints });
  };

  const saveDelayUsed = async (extraMin: number) => {
    if (!urgeId) return;
    const used = totalDelayMin + extraMin;
    setTotalDelayMin(used);
    await db.urgeEvents.update(urgeId, { delayUsedMin: used });
  };

  const handleRecheckSubmit = async () => {
    const elapsedMin = Math.round((Date.now() - holdStartedAt) / 60000);
    await appendCheckpoint(recheckStrength, elapsedMin);
    setPhase('holding');
  };

  const handleStop = async () => {
    if (!urgeId) return;
    const used = Math.round((Date.now() - holdStartedAt) / 60000);
    await db.urgeEvents.update(urgeId, {
      outcome: 'slipped',
      delayUsedMin: used,
    });
    navigate('/slip', { state: { urgeEventId: urgeId } });
  };

  const handleUrgePassed = () => {
    setPhase('final-rate');
  };

  const handleFinalSubmit = async () => {
    if (!urgeId) return;
    const used = Math.round((Date.now() - holdStartedAt) / 60000);
    await appendCheckpoint(finalStrength, Math.max(1, used));
    await db.urgeEvents.update(urgeId, {
      outcome: 'resisted',
      delayUsedMin: used,
      strength: finalStrength,
    });
    navigate(`/victories/new?urgeId=${urgeId}`);
  };

  const handleExtend = async () => {
    await saveDelayUsed(delayMin);
    setCountdownMs(delayMin * 60 * 1000);
    setPhase('holding');
  };

  if (!urge) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-stone-50">
        <p className="text-stone-400">Loading…</p>
      </div>
    );
  }

  if (phase === 'recheck') {
    return (
      <div className="min-h-dvh bg-stone-50 flex flex-col justify-center px-6 max-w-lg mx-auto animate-gentle-in">
        <div className="space-y-6 text-center">
          <p className="text-grace-500 text-sm">Still here. That&apos;s the win.</p>
          <h1 className="text-xl text-stone-800 font-medium">
            Still standing? What&apos;s the urge now?
          </h1>
          <StrengthSlider value={recheckStrength} onChange={setRecheckStrength} />
          <Button variant="gentle" size="lg" className="w-full" onClick={handleRecheckSubmit}>
            Log checkpoint
          </Button>
        </div>
      </div>
    );
  }

  if (phase === 'final-rate') {
    return (
      <div className="min-h-dvh bg-stone-50 flex flex-col justify-center px-6 max-w-lg mx-auto animate-gentle-in">
        <div className="space-y-6 text-center">
          <p className="text-grace-500 text-sm">The urge passed. Well done.</p>
          <h1 className="text-xl text-stone-800 font-medium">
            One last reading — where is the urge now?
          </h1>
          <StrengthSlider value={finalStrength} onChange={setFinalStrength} />
          <Button variant="gentle" size="lg" className="w-full" onClick={handleFinalSubmit}>
            Continue to victory log
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-stone-50 flex flex-col animate-gentle-in">
      <div className="flex-1 max-w-lg mx-auto w-full px-6 py-8 flex flex-col items-center justify-center space-y-10">
        {phase === 'holding' && (
          <>
            <p className="text-stone-400 text-sm tracking-wide">Hold the line</p>
            <div className="text-6xl font-light text-stone-700 tabular-nums">
              {formatCountdownMs(countdownMs)}
            </div>
            <p className="text-stone-400 text-xs">
              Next check-in in {formatCountdownMs(nextRecheckIn)}
            </p>
          </>
        )}

        {phase === 'complete' && (
          <div className="text-center space-y-2">
            <p className="text-grace-500 text-sm">Interval complete</p>
            <h1 className="text-2xl text-stone-700 font-light">How are you?</h1>
          </div>
        )}

        {weapon ? (
          <div className="w-full bg-white rounded-3xl p-6 border border-stone-100 text-center">
            <p className="text-stone-400 text-xs uppercase tracking-wide mb-2">
              Your weapon
            </p>
            <p className="text-xl text-stone-800 font-serif leading-relaxed">
              {weapon}
            </p>
          </div>
        ) : (
          <Link to="/weapons" className="text-stone-400 text-sm underline">
            Add a pinned weapon →
          </Link>
        )}

        {protectList.length > 0 && (
          <div className="w-full space-y-2">
            <p className="text-stone-500 text-sm text-center">
              Right now you&apos;re protecting:
            </p>
            <ul className="space-y-1">
              {protectList.map((item) => (
                <li
                  key={item.id}
                  className="text-stone-700 text-center text-sm font-serif"
                >
                  {item.text}
                </li>
              ))}
            </ul>
          </div>
        )}

        {protectList.length === 0 && (
          <Link to="/ledger" className="text-stone-400 text-sm underline">
            Set up your protect-list →
          </Link>
        )}

        <div className="w-full">
          <EpisodeDescentChart
            checkpoints={urge.checkpoints ?? [{ t: 0, strength: urge.strength }]}
            initialStrength={urge.strength}
          />
        </div>

        <div className="w-full">
          <button
            type="button"
            onClick={() => setShowFork(!showFork)}
            className="text-stone-500 text-sm w-full py-2 min-h-[44px]"
          >
            {showFork ? 'Hide two roads' : 'See the two roads →'}
          </button>
          {showFork && (
            <div className="mt-2 max-h-64 overflow-y-auto">
              <ForkScreen compact />
            </div>
          )}
        </div>

        {(phase === 'complete' || countdownMs <= 0) && (
          <div className="w-full space-y-3 pt-4">
            <Button variant="gentle" size="lg" className="w-full" onClick={handleUrgePassed}>
              The urge passed
            </Button>
            <Button variant="secondary" size="lg" className="w-full" onClick={handleExtend}>
              I&apos;m still struggling — extend {delayMin} min
            </Button>
            <Button variant="secondary" size="sm" className="w-full" onClick={handleStop}>
              I need to stop
            </Button>
          </div>
        )}

        {phase === 'holding' && countdownMs > 0 && (
          <button
            type="button"
            onClick={handleStop}
            className="text-stone-400 text-sm py-4 min-h-[44px]"
          >
            I need to stop
          </button>
        )}
      </div>
    </div>
  );
}