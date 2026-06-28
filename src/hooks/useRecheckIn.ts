import { useEffect, useRef, useState } from 'react';

const RECHECK_MS = 5 * 60 * 1000;

interface UseRecheckInOptions {
  enabled: boolean;
  holdStartedAt: number;
  onRecheckDue: () => void;
}

/** In-app 5-minute recheck loop. Optionally pings via Notification API. */
export function useRecheckIn({
  enabled,
  holdStartedAt,
  onRecheckDue,
}: UseRecheckInOptions) {
  const [nextRecheckIn, setNextRecheckIn] = useState(RECHECK_MS);
  const firedRef = useRef<Set<number>>(new Set());
  const onRecheckRef = useRef(onRecheckDue);
  onRecheckRef.current = onRecheckDue;

  useEffect(() => {
    if (!enabled) return;

    firedRef.current = new Set();

    const tick = () => {
      const elapsed = Date.now() - holdStartedAt;
      const nextAt = Math.ceil(elapsed / RECHECK_MS) * RECHECK_MS;
      const remaining = Math.max(0, nextAt - elapsed);
      setNextRecheckIn(remaining);

      const checkpointIndex = Math.floor(elapsed / RECHECK_MS);
      if (
        checkpointIndex > 0 &&
        elapsed >= checkpointIndex * RECHECK_MS &&
        !firedRef.current.has(checkpointIndex)
      ) {
        firedRef.current.add(checkpointIndex);
        onRecheckRef.current();

        if (
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification('Cornerstone', {
              body: 'Still here. That\'s the win. What\'s the urge now?',
              tag: 'cornerstone-recheck',
            });
          } catch {
            /* graceful degrade */
          }
        }
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [enabled, holdStartedAt]);

  return { nextRecheckIn, recheckIntervalMs: RECHECK_MS };
}

export async function requestRecheckNotifications(): Promise<boolean> {
  if (typeof Notification === 'undefined') return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  const result = await Notification.requestPermission();
  return result === 'granted';
}

export function formatCountdownMs(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
