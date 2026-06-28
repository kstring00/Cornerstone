import Dexie, { type EntityTable } from 'dexie';
import type {
  AccountabilityPartner,
  AppSettings,
  DailyContainer,
  DailySelfCheck,
  FrictionBarrier,
  LedgerItem,
  QuickSelectChip,
  ScriptureVerse,
  TerrainNode,
  UrgeEvent,
  VictoryRecord,
  VisionEntry,
  Weapon,
} from './types';
import { SEED_CHIPS, SEED_FRICTION, SEED_LEDGER, SEED_TERRAIN, SEED_VERSES } from './seeds';

const STORE_V2 = {
  urgeEvents: 'id, timestamp, outcome, environmentId',
  victoryRecords: 'id, timestamp, urgeEventId',
  dailyContainers: 'id, date',
  dailySelfChecks: 'id, date',
  terrainNodes: 'id, name',
  weapons: 'id, type, winCount, pinned',
  scriptureVerses: 'id, ref',
  ledgerItems: 'id, domain',
  visionEntries: 'id, horizon, road, createdAt',
  quickSelectChips: 'id, category',
  settings: 'id',
} as const;

const STORE_V3 = {
  ...STORE_V2,
  frictionBarriers: 'id, type, status, sharedWithPartner, renewalDate',
  accountabilityPartners: 'id, name',
} as const;

export class CornerstoneDB extends Dexie {
  urgeEvents!: EntityTable<UrgeEvent, 'id'>;
  victoryRecords!: EntityTable<VictoryRecord, 'id'>;
  dailyContainers!: EntityTable<DailyContainer, 'id'>;
  dailySelfChecks!: EntityTable<DailySelfCheck, 'id'>;
  terrainNodes!: EntityTable<TerrainNode, 'id'>;
  weapons!: EntityTable<Weapon, 'id'>;
  scriptureVerses!: EntityTable<ScriptureVerse, 'id'>;
  ledgerItems!: EntityTable<LedgerItem, 'id'>;
  visionEntries!: EntityTable<VisionEntry, 'id'>;
  quickSelectChips!: EntityTable<QuickSelectChip, 'id'>;
  frictionBarriers!: EntityTable<FrictionBarrier, 'id'>;
  accountabilityPartners!: EntityTable<AccountabilityPartner, 'id'>;
  settings!: EntityTable<AppSettings, 'id'>;

  constructor() {
    super('cornerstone');

    this.version(1).stores({
      urgeEvents: STORE_V2.urgeEvents,
      victoryRecords: STORE_V2.victoryRecords,
      dailyContainers: STORE_V2.dailyContainers,
      terrainNodes: STORE_V2.terrainNodes,
      weapons: 'id, type, winCount',
      scriptureVerses: STORE_V2.scriptureVerses,
      ledgerItems: STORE_V2.ledgerItems,
      visionEntries: 'id, horizon, road',
      quickSelectChips: STORE_V2.quickSelectChips,
      settings: STORE_V2.settings,
    });

    this.version(2)
      .stores({
        ...STORE_V2,
        visionEntries: 'id, horizon, road',
      })
      .upgrade(async (tx) => {
        const weapons = await tx.table('weapons').toArray();
        for (const w of weapons) {
          if (w.pinned === undefined) {
            await tx.table('weapons').update(w.id, { pinned: false });
          }
        }
        const settings = await tx.table('settings').get('settings');
        if (settings && settings.delayDurationMin === undefined) {
          await tx.table('settings').update('settings', {
            delayDurationMin: 10,
          });
        }
      });

    // v3: Phase 3 — frictionBarriers, accountabilityPartners;
    // visionEntries.createdAt index; settings.onboardingComplete.
    // Preserves all Phase 1–2 rows; backfills defaults only.
    this.version(3)
      .stores(STORE_V3)
      .upgrade(async (tx) => {
        const visions = await tx.table('visionEntries').toArray();
        for (const v of visions) {
          if (v.createdAt === undefined) {
            await tx.table('visionEntries').update(v.id, {
              createdAt: Date.now(),
            });
          }
        }

        const settings = await tx.table('settings').get('settings');
        if (settings && settings.onboardingComplete === undefined) {
          const urgeCount = await tx.table('urgeEvents').count();
          await tx.table('settings').update('settings', {
            onboardingComplete: urgeCount > 0,
          });
        }
      });
  }
}

export const db = new CornerstoneDB();

function uid(): string {
  return crypto.randomUUID();
}

export async function seedDatabase(): Promise<void> {
  const verseCount = await db.scriptureVerses.count();
  if (verseCount === 0) {
    await db.scriptureVerses.bulkAdd(
      SEED_VERSES.map((v) => ({ ...v, id: uid() })),
    );
  }

  const chipCount = await db.quickSelectChips.count();
  if (chipCount === 0) {
    await db.quickSelectChips.bulkAdd(
      SEED_CHIPS.map((c) => ({ ...c, id: uid() })),
    );
  }

  const ledgerCount = await db.ledgerItems.count();
  if (ledgerCount === 0) {
    await db.ledgerItems.bulkAdd(
      SEED_LEDGER.map((item) => ({ ...item, id: uid() })),
    );
  }

  const terrainCount = await db.terrainNodes.count();
  if (terrainCount === 0) {
    await db.terrainNodes.bulkAdd(
      SEED_TERRAIN.map((t) => ({ ...t, id: uid() })),
    );
  }

  const frictionCount = await db.frictionBarriers.count();
  if (frictionCount === 0) {
    await db.frictionBarriers.bulkAdd(
      SEED_FRICTION.map((b) => ({ ...b, id: uid() })),
    );
  }

  const settings = await db.settings.get('settings');
  if (!settings) {
    await db.settings.add({
      id: 'settings',
      pinEnabled: false,
      delayDurationMin: 10,
      onboardingComplete: false,
    });
  } else {
    const patch: Partial<AppSettings> = {};
    if (settings.delayDurationMin === undefined) patch.delayDurationMin = 10;
    if (settings.onboardingComplete === undefined)
      patch.onboardingComplete = false;
    if (Object.keys(patch).length) {
      await db.settings.update('settings', patch);
    }
  }
}

export async function getSettings(): Promise<AppSettings> {
  const settings = await db.settings.get('settings');
  return (
    settings ?? {
      id: 'settings',
      pinEnabled: false,
      delayDurationMin: 10,
      onboardingComplete: false,
    }
  );
}

export async function updateSettings(
  partial: Partial<Omit<AppSettings, 'id'>>,
): Promise<void> {
  const current = await getSettings();
  await db.settings.put({ ...current, ...partial });
}

export async function getDelayWeaponText(): Promise<string | null> {
  const pinned = await db.weapons.filter((w) => w.pinned).first();
  if (pinned) return pinned.text;

  const latestVictory = await db.victoryRecords
    .orderBy('timestamp')
    .reverse()
    .first();
  if (latestVictory?.weapon?.trim()) return latestVictory.weapon.trim();

  const anyWeapon = await db.weapons.orderBy('winCount').reverse().first();
  return anyWeapon?.text ?? null;
}

export async function getProtectList(limit = 5): Promise<LedgerItem[]> {
  const items = await db.ledgerItems.toArray();
  return items.slice(0, limit);
}

/** Auto-compute urge frequency per terrain node from tagged UrgeEvents. */
export async function computeTerrainFrequencies(): Promise<
  Map<string, number>
> {
  const urges = await db.urgeEvents.toArray();
  const counts = new Map<string, number>();
  for (const u of urges) {
    if (u.environmentId) {
      counts.set(u.environmentId, (counts.get(u.environmentId) ?? 0) + 1);
    }
  }
  return counts;
}

export async function getTerrainWithFrequency(): Promise<
  (TerrainNode & { urgeFrequency: number; riskScore: number })[]
> {
  const [nodes, freqMap] = await Promise.all([
    db.terrainNodes.toArray(),
    computeTerrainFrequencies(),
  ]);

  return nodes
    .map((n) => {
      const urgeFrequency = freqMap.get(n.id) ?? 0;
      const riskScore = n.easeOfAccess * Math.max(1, urgeFrequency);
      return { ...n, urgeFrequency, riskScore };
    })
    .sort((a, b) => b.riskScore - a.riskScore);
}

export async function getRenewalReminders(): Promise<FrictionBarrier[]> {
  const now = Date.now();
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;
  const barriers = await db.frictionBarriers.toArray();
  return barriers.filter(
    (b) =>
      b.renewalDate &&
      b.renewalDate > now &&
      b.renewalDate - now <= thirtyDays,
  );
}
