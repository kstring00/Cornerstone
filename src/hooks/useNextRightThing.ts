import { useEffect, useState } from 'react';
import { db } from '../data/db';
import type {
  DailyAnchor,
  DailyContainer,
  DailySelfCheck,
  UrgeEvent,
} from '../data/types';
import { todayKey } from '../utils/date';
import { useDailyContainer } from './useDailyContainer';

/** Identifies which guided flow the Home screen should surface. */
export type NextRightThingState =
  | 'morning-anchors' // A
  | 'keep-container' // B
  | 'fill-space' // C
  | 'stay-with-process' // D
  | 'end-of-day' // E
  | 'after-slip'; // F

export interface NextRightThingInput {
  now?: Date;
  container: DailyContainer | null;
  selfCheckMood?: number;
  recentUrges: UrgeEvent[];
}

export interface NextRightThing {
  state: NextRightThingState;
  primaryAction: string;
  supportingCopy: string;
  route: string;
  urgeId?: string;
  anchorPreview?: DailyAnchor[];
}

const SLIP_WINDOW_MS = 6 * 60 * 60 * 1000;

function hourLocal(d: Date): number {
  return d.getHours();
}

function isMorning(d: Date): boolean {
  return hourLocal(d) < 12;
}

function isEndOfDayWindow(d: Date): boolean {
  return hourLocal(d) >= 17;
}

function isRestlessHour(d: Date): boolean {
  return hourLocal(d) >= 19;
}

function startOfTodayMs(d: Date): number {
  const t = new Date(d);
  t.setHours(0, 0, 0, 0);
  return t.getTime();
}

function urgesToday(urges: UrgeEvent[], now: Date): UrgeEvent[] {
  const start = startOfTodayMs(now);
  return urges.filter((u) => u.timestamp >= start);
}

/**
 * Pure resolver — easy to unit test and extend.
 *
 * Future plug-in points:
 * - Pareto Engine: reorder priority using vital-few pattern scores
 * - Loop Dissection: enrich State D copy from episode shape / shame-loop stage
 * - Self-Authoring: inject vision-entry prompts into State C fill-space routes
 */
export function getNextRightThing(input: NextRightThingInput): NextRightThing {
  const now = input.now ?? new Date();
  const container = input.container;
  const todayUrges = urgesToday(input.recentUrges, now);
  const latestUrge = todayUrges.sort((a, b) => b.timestamp - a.timestamp)[0];
  const openUrge = input.recentUrges.find((u) => u.outcome === 'open');

  // F — After a slip (grace first)
  if (
    latestUrge?.outcome === 'slipped' &&
    now.getTime() - latestUrge.timestamp < SLIP_WINDOW_MS
  ) {
    return {
      state: 'after-slip',
      primaryAction: 'Return without shame',
      supportingCopy:
        'A slip is data, not a verdict. There is no condemnation in Christ.',
      route: '/slip',
    };
  }

  // D — Unresolved urge / hold in progress
  if (openUrge) {
    return {
      state: 'stay-with-process',
      primaryAction: 'Stay with the process',
      supportingCopy: 'The urge is a wave. You do not have to obey it.',
      route: `/hold/${openUrge.id}`,
      urgeId: openUrge.id,
    };
  }

  const anchors = container?.anchors ?? [];
  const anyAnchorDone = anchors.some((a) => a.done);
  const keptUnset = container?.keptContainer === null;

  // E — End of day check-in
  if (isEndOfDayWindow(now) && keptUnset) {
    return {
      state: 'end-of-day',
      primaryAction: 'Did you keep the container today?',
      supportingCopy: 'A missed anchor is data, not failure.',
      route: '/container',
    };
  }

  // A — Morning, container not yet engaged
  if (isMorning(now) && !anyAnchorDone && keptUnset) {
    return {
      state: 'morning-anchors',
      primaryAction: 'Set your 2–3 anchors for today',
      supportingCopy:
        'Build the container before the chaos has a chance to form.',
      route: '/container',
    };
  }

  // B — Anchors in play; keep the day
  if (anchors.length > 0 && keptUnset) {
    return {
      state: 'keep-container',
      primaryAction: 'Keep the container today',
      supportingCopy: 'Small obediences compound. One anchor at a time.',
      route: '/container',
      anchorPreview: anchors,
    };
  }

  // C — Fill the space (restless / idle / day decided)
  const lowMood = (input.selfCheckMood ?? 5) <= 4;
  const fillCopy = lowMood
    ? 'Your mood is low — give your mind a gentler place to land.'
    : isRestlessHour(now)
      ? 'The evening is when urges whisper loudest. Fill the space first.'
      : 'Choose something that gives your mind and body a better place to go.';

  return {
    state: 'fill-space',
    primaryAction: 'Feeling restless? Fill the space before the urge does.',
    supportingCopy: fillCopy,
    route: lowMood ? '/container#self-check' : '/weapons',
  };
}

export function useNextRightThing() {
  const { container, loading: containerLoading } = useDailyContainer();
  const [next, setNext] = useState<NextRightThing | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function resolve() {
      setLoading(true);
      const [recentUrges, selfCheck] = await Promise.all([
        db.urgeEvents.orderBy('timestamp').reverse().limit(20).toArray(),
        db.dailySelfChecks.get(todayKey()) as Promise<
          DailySelfCheck | undefined
        >,
      ]);

      if (cancelled) return;

      setNext(
        getNextRightThing({
          container,
          recentUrges,
          selfCheckMood: selfCheck?.mood,
        }),
      );
      setLoading(false);
    }

    if (!containerLoading) {
      resolve();
    }

    return () => {
      cancelled = true;
    };
  }, [container, containerLoading]);

  return { next, loading: loading || containerLoading };
}
