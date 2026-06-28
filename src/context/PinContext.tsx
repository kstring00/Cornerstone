import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { getSettings, seedDatabase, updateSettings } from '../data/db';
import { hashPin, verifyPin } from '../utils/pinHash';

interface PinContextValue {
  isLocked: boolean;
  pinEnabled: boolean;
  isReady: boolean;
  unlock: (pin: string) => Promise<boolean>;
  setupPin: (pin: string) => Promise<void>;
  disablePin: (pin: string) => Promise<boolean>;
  changePin: (oldPin: string, newPin: string) => Promise<boolean>;
  lock: () => void;
}

const PinContext = createContext<PinContextValue | null>(null);

export function PinProvider({ children }: { children: ReactNode }) {
  const [isLocked, setIsLocked] = useState(true);
  const [pinEnabled, setPinEnabled] = useState(false);
  const [pinHash, setPinHash] = useState<string | undefined>();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function init() {
      await seedDatabase();
      const settings = await getSettings();
      setPinEnabled(settings.pinEnabled);
      setPinHash(settings.pinHash);
      setIsLocked(settings.pinEnabled);
      setIsReady(true);
    }
    init();
  }, []);

  const unlock = useCallback(
    async (pin: string) => {
      if (!pinHash) return true;
      const valid = await verifyPin(pin, pinHash);
      if (valid) setIsLocked(false);
      return valid;
    },
    [pinHash],
  );

  const setupPin = useCallback(async (pin: string) => {
    const hash = await hashPin(pin);
    await updateSettings({ pinHash: hash, pinEnabled: true });
    setPinHash(hash);
    setPinEnabled(true);
    setIsLocked(false);
  }, []);

  const disablePin = useCallback(
    async (pin: string) => {
      if (pinHash && !(await verifyPin(pin, pinHash))) return false;
      await updateSettings({ pinHash: undefined, pinEnabled: false });
      setPinHash(undefined);
      setPinEnabled(false);
      setIsLocked(false);
      return true;
    },
    [pinHash],
  );

  const changePin = useCallback(
    async (oldPin: string, newPin: string) => {
      if (pinHash && !(await verifyPin(oldPin, pinHash))) return false;
      const hash = await hashPin(newPin);
      await updateSettings({ pinHash: hash });
      setPinHash(hash);
      return true;
    },
    [pinHash],
  );

  const lock = useCallback(() => {
    if (pinEnabled) setIsLocked(true);
  }, [pinEnabled]);

  return (
    <PinContext.Provider
      value={{
        isLocked,
        pinEnabled,
        isReady,
        unlock,
        setupPin,
        disablePin,
        changePin,
        lock,
      }}
    >
      {children}
    </PinContext.Provider>
  );
}

export function usePin() {
  const ctx = useContext(PinContext);
  if (!ctx) throw new Error('usePin must be used within PinProvider');
  return ctx;
}
