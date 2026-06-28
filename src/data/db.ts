import Dexie, { type EntityTable } from 'dexie';
import type {
  AppSettings,
  DailyContainer,
  DailySelfCheck,
  LedgerItem,
  QuickSelectChip,
  ScriptureVerse,
  TerrainNode,
  UrgeEvent,
  VictoryRecord,
  VisionEntry,
  Weapon,
} from './types';
import { SEED_CHIPS, SEED_LEDGER, SEED_VERSES } from './seeds';

const STORE_DEFS = {
  urgeEvents: 'id, timestamp, outcome, environmentId',
  victoryRecords: 'id, timestamp, urgeEventId',
  dailyContainers: 'id, date',
  dailySelfChecks: 'id, date',
  terrainNodes: 'id, name',
  weapons: 'id, type, winCount, pinned',
  scriptureVerses: 'id, ref',
  ledgerItems: 'id, domain',
  visionEntries: 'id, horizon, road',
  quickSelectChips: 'id, category',
  settings: 'id',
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
  settings!: EntityTable<AppSettings, 'id'>;

  constructor() {
    super('cornerstone');

    this.version(1).stores({
      urgeEvents: STORE_DEFS.urgeEvents,
      victoryRecords: STORE_DEFS.victoryRecords,
      dailyContainers: STORE_DEFS.dailyContainers,
      terrainNodes: STORE_DEFS.terrainNodes,
      weapons: 'id, type, winCount',
      scriptureVerses: STORE_DEFS.scriptureVerses,
      ledgerItems: STORE_DEFS.ledgerItems,
      visionEntries: STORE_DEFS.visionEntries,
      quickSelectChips: STORE_DEFS.quickSelectChips,
      settings: STORE_DEFS.settings,
    });

    // v2: Phase 2 — new dailySelfChecks table; weapons.pinned index;
    // urgeEvent checkpoints/delayUsedMin are document fields (no store change).
    // Migration preserves all v1 rows; backfills defaults only.
    this.version(2)
      .stores(STORE_DEFS)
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

  const settings = await db.settings.get('settings');
  if (!settings) {
    await db.settings.add({
      id: 'settings',
      pinEnabled: false,
      delayDurationMin: 10,
    });
  } else if (settings.delayDurationMin === undefined) {
    await db.settings.update('settings', { delayDurationMin: 10 });
  }
}

export async function getSettings(): Promise<AppSettings> {
  const settings = await db.settings.get('settings');
  return (
    settings ?? { id: 'settings', pinEnabled: false, delayDurationMin: 10 }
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
