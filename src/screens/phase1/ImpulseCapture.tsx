import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { ChipSelect } from '../../components/ui/ChipSelect';
import { StrengthSlider } from '../../components/ui/StrengthSlider';
import { db } from '../../data/db';
import type { UrgeEvent } from '../../data/types';
import { useQuickSelectChips } from '../../hooks/useQuickSelectChips';

type Step = 'feeling' | 'escaping' | 'lie' | 'obedience' | 'strength' | 'outcome';

const STEPS: Step[] = ['feeling', 'escaping', 'lie', 'obedience', 'strength', 'outcome'];

const STEP_LABELS: Record<Exclude<Step, 'outcome'>, string> = {
  feeling: 'What am I feeling?',
  escaping: 'What am I trying to escape?',
  lie: 'What lie am I believing?',
  obedience: 'What would obedience look like in the next 10 minutes?',
  strength: 'How strong is this urge?',
};

export function ImpulseCapture() {
  const navigate = useNavigate();
  const feelingChips = useQuickSelectChips('feeling');
  const escapingChips = useQuickSelectChips('escaping');
  const lieChips = useQuickSelectChips('lie');
  const obedienceChips = useQuickSelectChips('obedience');

  const [stepIndex, setStepIndex] = useState(0);
  const [feeling, setFeeling] = useState('');
  const [escaping, setEscaping] = useState('');
  const [lie, setLie] = useState('');
  const [obedience, setObedience] = useState('');
  const [strength, setStrength] = useState(5);
  const [saving, setSaving] = useState(false);

  const step = STEPS[stepIndex];

  const canAdvance = () => {
    switch (step) {
      case 'feeling':
        return feeling.trim().length > 0;
      case 'escaping':
        return escaping.trim().length > 0;
      case 'lie':
        return lie.trim().length > 0;
      case 'obedience':
        return obedience.trim().length > 0;
      default:
        return true;
    }
  };

  const saveUrgeEvent = async (outcome: UrgeEvent['outcome']) => {
    setSaving(true);
    const event: UrgeEvent = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      feeling: feeling.trim(),
      escaping: escaping.trim(),
      lie: lie.trim(),
      obedienceNext10: obedience.trim(),
      strength,
      outcome,
    };
    await db.urgeEvents.add(event);
    setSaving(false);
    return event;
  };

  const handleSlipped = async () => {
    const event = await saveUrgeEvent('slipped');
    navigate('/slip', { state: { urgeEventId: event.id } });
  };

  const handleNext = async () => {
    if (step === 'strength') {
      setStepIndex(stepIndex + 1);
      return;
    }
    if (stepIndex < STEPS.length - 1) {
      setStepIndex(stepIndex + 1);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
    else navigate('/');
  };

  return (
    <div className="max-w-lg mx-auto px-5 pt-6 space-y-6 animate-gentle-in pb-8 min-h-dvh bg-stone-50">
      <button
        type="button"
        onClick={handleBack}
        className="text-stone-400 text-sm min-h-[44px]"
      >
        ← Back
      </button>

      <div className="flex gap-1.5">
        {STEPS.slice(0, -1).map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${
              i <= stepIndex ? 'bg-stone-500' : 'bg-stone-200'
            }`}
          />
        ))}
      </div>

      {step !== 'outcome' && (
        <h1 className="text-xl text-stone-800 font-medium leading-snug">
          {STEP_LABELS[step]}
        </h1>
      )}

      {step === 'feeling' && (
        <ChipSelect chips={feelingChips} value={feeling} onChange={setFeeling} />
      )}
      {step === 'escaping' && (
        <ChipSelect chips={escapingChips} value={escaping} onChange={setEscaping} />
      )}
      {step === 'lie' && (
        <ChipSelect chips={lieChips} value={lie} onChange={setLie} />
      )}
      {step === 'obedience' && (
        <ChipSelect
          chips={obedienceChips}
          value={obedience}
          onChange={setObedience}
        />
      )}
      {step === 'strength' && (
        <StrengthSlider value={strength} onChange={setStrength} />
      )}

      {step === 'outcome' && (
        <div className="space-y-6 pt-4">
          <h1 className="text-xl text-stone-800 font-medium">
            What happened?
          </h1>
          <p className="text-stone-500 text-sm">
            No judgment — just honest data.
          </p>
          {strength >= 6 && (
            <>
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);
                  const event: UrgeEvent = {
                    id: crypto.randomUUID(),
                    timestamp: Date.now(),
                    feeling: feeling.trim(),
                    escaping: escaping.trim(),
                    lie: lie.trim(),
                    obedienceNext10: obedience.trim(),
                    strength,
                    outcome: 'open',
                    checkpoints: [{ t: 0, strength }],
                  };
                  await db.urgeEvents.add(event);
                  setSaving(false);
                  navigate(`/hold/${event.id}`);
                }}
              >
                Hold the line
              </Button>
              <p className="text-stone-400 text-xs text-center">
                Optional — an invitation, not a requirement
              </p>
            </>
          )}
          <Button
            variant="gentle"
            size="lg"
            className="w-full"
            disabled={saving}
            onClick={async () => {
              const event = await saveUrgeEvent('resisted');
              navigate(`/victories/new?urgeId=${event.id}`, {
                state: { fromImpulse: true },
              });
            }}
          >
            I resisted
          </Button>
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            disabled={saving}
            onClick={handleSlipped}
          >
            I slipped
          </Button>
        </div>
      )}

      {step !== 'outcome' && (
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          disabled={!canAdvance()}
          onClick={handleNext}
        >
          {step === 'strength' ? 'Continue' : 'Next'}
        </Button>
      )}
    </div>
  );
}
