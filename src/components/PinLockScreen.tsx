import { useState } from 'react';
import { usePin } from '../context/PinContext';
import { Button } from './ui/Button';

export function PinLockScreen() {
  const { unlock, pinEnabled, isReady } = usePin();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!isReady) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-stone-50">
        <p className="text-stone-400">Loading…</p>
      </div>
    );
  }

  if (!pinEnabled) return null;

  const handleDigit = (digit: string) => {
    if (pin.length >= 6) return;
    const next = pin + digit;
    setPin(next);
    setError('');
    if (next.length >= 4) {
      unlock(next).then((valid: boolean) => {
        if (!valid && next.length >= 4) {
          setError('Incorrect PIN');
          setPin('');
        }
      });
    }
  };

  const handleBackspace = () => {
    setPin((p) => p.slice(0, -1));
    setError('');
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-stone-50 px-6">
      <div className="text-center mb-10 animate-gentle-in">
        <h1 className="text-2xl font-serif text-stone-700 mb-2">Cornerstone</h1>
        <p className="text-stone-500 text-sm">Enter your PIN to continue</p>
      </div>

      <div className="flex gap-3 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full transition-colors ${
              i < pin.length ? 'bg-stone-600' : 'bg-stone-200'
            }`}
          />
        ))}
      </div>

      {error && <p className="text-warm-500 text-sm mb-4">{error}</p>}

      <div className="grid grid-cols-3 gap-4 max-w-[280px] w-full">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(
          (key, i) => {
            if (key === '') return <div key={i} />;
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  key === '⌫' ? handleBackspace() : handleDigit(key)
                }
                className="aspect-square rounded-2xl bg-stone-100 text-stone-700 text-xl font-light hover:bg-stone-200 active:bg-stone-300 transition-colors min-h-[64px]"
              >
                {key}
              </button>
            );
          },
        )}
      </div>
    </div>
  );
}

interface PinSetupProps {
  onComplete: () => void;
  onCancel?: () => void;
}

export function PinSetup({ onComplete, onCancel }: PinSetupProps) {
  const { setupPin } = usePin();
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [firstPin, setFirstPin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleDigit = async (digit: string) => {
    if (pin.length >= 6) return;
    const next = pin + digit;
    setPin(next);
    setError('');

    if (next.length >= 4) {
      if (step === 'enter') {
        setFirstPin(next);
        setPin('');
        setStep('confirm');
      } else {
        if (next === firstPin) {
          await setupPin(next);
          onComplete();
        } else {
          setError('PINs did not match. Try again.');
          setPin('');
          setFirstPin('');
          setStep('enter');
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-lg text-stone-700 mb-1">
          {step === 'enter' ? 'Choose a PIN' : 'Confirm your PIN'}
        </h2>
        <p className="text-stone-500 text-sm">At least 4 digits</p>
      </div>

      <div className="flex gap-3 justify-center mb-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full ${
              i < pin.length ? 'bg-stone-600' : 'bg-stone-200'
            }`}
          />
        ))}
      </div>

      {error && <p className="text-warm-500 text-sm text-center">{error}</p>}

      <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(
          (key, i) => {
            if (key === '') return <div key={i} />;
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  key === '⌫' ? setPin((p) => p.slice(0, -1)) : handleDigit(key)
                }
                className="aspect-square rounded-xl bg-stone-100 text-stone-700 text-lg hover:bg-stone-200 min-h-[56px]"
              >
                {key}
              </button>
            );
          },
        )}
      </div>

      {onCancel && (
        <div className="text-center">
          <Button variant="secondary" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
