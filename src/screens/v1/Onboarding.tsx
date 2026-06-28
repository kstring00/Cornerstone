import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { ONBOARDING_SCREENS } from '../../content/whyCornerstone';
import { updateSettings } from '../../data/db';

export function Onboarding() {
  const [step, setStep] = useState(0);
  const screen = ONBOARDING_SCREENS[step];
  const isLast = step === ONBOARDING_SCREENS.length - 1;

  const finish = async () => {
    await updateSettings({ onboardingComplete: true });
    window.location.href = '/';
  };

  return (
    <div className="min-h-dvh bg-stone-50 flex flex-col max-w-lg mx-auto px-6 py-10 animate-gentle-in">
      <div className="flex gap-1.5 mb-8">
        {ONBOARDING_SCREENS.map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${
              i <= step ? 'bg-stone-500' : 'bg-stone-200'
            }`}
          />
        ))}
      </div>

      <div className="flex-1 flex flex-col justify-center space-y-6">
        <h1 className="text-2xl text-stone-800 font-serif leading-snug">
          {screen.title}
        </h1>
        <p className="text-stone-600 leading-relaxed whitespace-pre-line">
          {screen.body}
        </p>
      </div>

      <div className="space-y-3 pt-8 safe-bottom">
        {isLast ? (
          <Button variant="primary" size="lg" className="w-full" onClick={finish}>
            Enter Cornerstone
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => setStep(step + 1)}
          >
            Continue
          </Button>
        )}
        <button
          type="button"
          onClick={finish}
          className="w-full text-stone-400 text-sm py-3 min-h-[44px]"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}
