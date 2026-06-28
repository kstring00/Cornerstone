import { db, getSettings } from './db';
import type { ExportBundle, ExportBundleV1, Weapon } from './types';

function normalizeWeapon(w: Weapon): Weapon {
  return { ...w, pinned: w.pinned ?? false };
}

export async function exportAllData(): Promise<ExportBundle> {
  const [
    urgeEvents,
    victoryRecords,
    dailyContainers,
    dailySelfChecks,
    terrainNodes,
    weapons,
    scriptureVerses,
    ledgerItems,
    visionEntries,
    quickSelectChips,
    settings,
  ] = await Promise.all([
    db.urgeEvents.toArray(),
    db.victoryRecords.toArray(),
    db.dailyContainers.toArray(),
    db.dailySelfChecks.toArray(),
    db.terrainNodes.toArray(),
    db.weapons.toArray(),
    db.scriptureVerses.toArray(),
    db.ledgerItems.toArray(),
    db.visionEntries.toArray(),
    db.quickSelectChips.toArray(),
    getSettings(),
  ]);

  return {
    version: 2,
    exportedAt: Date.now(),
    urgeEvents,
    victoryRecords,
    dailyContainers,
    dailySelfChecks,
    terrainNodes,
    weapons: weapons.map(normalizeWeapon),
    scriptureVerses,
    ledgerItems,
    visionEntries,
    quickSelectChips,
    settings,
  };
}

export function downloadExport(data: ExportBundle): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cornerstone-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importAllData(
  bundle: ExportBundle | ExportBundleV1,
): Promise<void> {
  if (bundle.version !== 1 && bundle.version !== 2) {
    throw new Error('Unsupported backup version');
  }

  const dailySelfChecks =
    bundle.version === 2 ? bundle.dailySelfChecks : [];

  const weapons = bundle.weapons.map(normalizeWeapon);

  await db.transaction(
    'rw',
    [
      db.urgeEvents,
      db.victoryRecords,
      db.dailyContainers,
      db.dailySelfChecks,
      db.terrainNodes,
      db.weapons,
      db.scriptureVerses,
      db.ledgerItems,
      db.visionEntries,
      db.quickSelectChips,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.urgeEvents.clear(),
        db.victoryRecords.clear(),
        db.dailyContainers.clear(),
        db.dailySelfChecks.clear(),
        db.terrainNodes.clear(),
        db.weapons.clear(),
        db.scriptureVerses.clear(),
        db.ledgerItems.clear(),
        db.visionEntries.clear(),
        db.quickSelectChips.clear(),
        db.settings.clear(),
      ]);

      await Promise.all([
        db.urgeEvents.bulkAdd(bundle.urgeEvents),
        db.victoryRecords.bulkAdd(bundle.victoryRecords),
        db.dailyContainers.bulkAdd(bundle.dailyContainers),
        db.dailySelfChecks.bulkAdd(dailySelfChecks),
        db.terrainNodes.bulkAdd(bundle.terrainNodes),
        db.weapons.bulkAdd(weapons),
        db.scriptureVerses.bulkAdd(bundle.scriptureVerses),
        db.ledgerItems.bulkAdd(bundle.ledgerItems),
        db.visionEntries.bulkAdd(bundle.visionEntries),
        db.quickSelectChips.bulkAdd(bundle.quickSelectChips),
        bundle.settings
          ? db.settings.add({
              ...bundle.settings,
              delayDurationMin: bundle.settings.delayDurationMin ?? 10,
            })
          : db.settings.add({
              id: 'settings',
              pinEnabled: false,
              delayDurationMin: 10,
            }),
      ]);
    },
  );
}
