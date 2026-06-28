import Dexie, { type EntityTable } from 'dexie';
import type {
  AppSettings,
  DailyContainer,
  LedgerItem,
  QuickSelectChip,
  ScriptureVerse,
  TerrainNode,
  UrgeEvent,
  VictoryRecord,
  VisionEntry,
  Weapon,
} from './types';
import { SEED_CHIPS, SEED_VERSES } from './seeds';

export class CornerstoneDB extends Dexie {
  urgeEvents!: EntityTable<UrgeEvent, 'id'>;
  victoryRecords!: EntityTable<VictoryRecord, 'id'>;
  dailyContainers!: EntityTable<DailyContainer, 'id'>;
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
      urgeEvents: 'id, timestamp, outcome, environmentId',
      victoryRecords: 'id, timestamp, urgeEventId',
      dailyContainers: 'id, date',
      terrainNodes: 'id, name',
      weapons: 'id, type, winCount',
      scriptureVerses: 'id, ref',
      ledgerItems: 'id, domain',
      visionEntries: 'id, horizon, road',
      quickSelectChips: 'id, category',
      settings: 'id',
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

  const settings = await db.settings.get('settings');
  if (!settings) {
    await db.settings.add({ id: 'settings', pinEnabled: false });
  }
}

export async function getSettings(): Promise<AppSettings> {
  const settings = await db.settings.get('settings');
  return settings ?? { id: 'settings', pinEnabled: false };
}

export async function updateSettings(
  partial: Partial<Omit<AppSettings, 'id'>>,
): Promise<void> {
  const current = await getSettings();
  await db.settings.put({ ...current, ...partial });
}
