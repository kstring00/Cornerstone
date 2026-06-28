import { db, getSettings } from './db';
import type {
  ExportBundle,
  ExportBundleV1,
  ExportBundleV2,
  FrictionBarrier,
  VisionEntry,
  Weapon,
} from './types';

function normalizeWeapon(w: Weapon): Weapon {
  return { ...w, pinned: w.pinned ?? false };
}

function normalizeVision(v: VisionEntry): VisionEntry {
  return { ...v, createdAt: v.createdAt ?? Date.now() };
}

function normalizeFriction(b: FrictionBarrier): FrictionBarrier {
  return {
    ...b,
    sharedWithPartner: b.sharedWithPartner ?? false,
  };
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
    frictionBarriers,
    accountabilityPartners,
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
    db.frictionBarriers.toArray(),
    db.accountabilityPartners.toArray(),
    getSettings(),
  ]);

  return {
    version: 3,
    exportedAt: Date.now(),
    urgeEvents,
    victoryRecords,
    dailyContainers,
    dailySelfChecks,
    terrainNodes,
    weapons: weapons.map(normalizeWeapon),
    scriptureVerses,
    ledgerItems,
    visionEntries: visionEntries.map(normalizeVision),
    quickSelectChips,
    frictionBarriers: frictionBarriers.map(normalizeFriction),
    accountabilityPartners,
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
  bundle: ExportBundle | ExportBundleV2 | ExportBundleV1,
): Promise<void> {
  if (bundle.version !== 1 && bundle.version !== 2 && bundle.version !== 3) {
    throw new Error('Unsupported backup version');
  }

  const dailySelfChecks =
    bundle.version >= 2 ? (bundle as ExportBundleV2).dailySelfChecks : [];
  const frictionBarriers =
    bundle.version >= 3
      ? (bundle as ExportBundle).frictionBarriers
      : [];
  const accountabilityPartners =
    bundle.version >= 3
      ? (bundle as ExportBundle).accountabilityPartners
      : [];

  const weapons = bundle.weapons.map(normalizeWeapon);
  const visionEntries = bundle.visionEntries.map(normalizeVision);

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
      db.frictionBarriers,
      db.accountabilityPartners,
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
        db.frictionBarriers.clear(),
        db.accountabilityPartners.clear(),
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
        db.visionEntries.bulkAdd(visionEntries),
        db.quickSelectChips.bulkAdd(bundle.quickSelectChips),
        db.frictionBarriers.bulkAdd(frictionBarriers.map(normalizeFriction)),
        db.accountabilityPartners.bulkAdd(accountabilityPartners),
        bundle.settings
          ? db.settings.add({
              ...bundle.settings,
              delayDurationMin: bundle.settings.delayDurationMin ?? 10,
              onboardingComplete: bundle.settings.onboardingComplete ?? false,
            })
          : db.settings.add({
              id: 'settings',
              pinEnabled: false,
              delayDurationMin: 10,
              onboardingComplete: false,
            }),
      ]);
    },
  );
}

export function buildPartnerShareSummary(
  partnerName: string | undefined,
  barriers: FrictionBarrier[],
): string {
  const shared = barriers.filter((b) => b.sharedWithPartner);
  const lines = [
    'Cornerstone — Partner Summary (read-only)',
    partnerName ? `Prepared for: ${partnerName}` : '',
    '',
    'Your partner sees where the walls stand — they do not manage or approve.',
    '',
  ];
  if (shared.length === 0) {
    lines.push('No barriers marked for partner visibility yet.');
  } else {
    for (const b of shared) {
      lines.push(`• ${b.label} — ${b.status.replace('_', ' ')}`);
      if (b.renewalDate) {
        lines.push(
          `  Renewal: ${new Date(b.renewalDate).toLocaleDateString()}`,
        );
      }
    }
  }
  lines.push('', `Generated: ${new Date().toLocaleString()}`);
  return lines.filter(Boolean).join('\n');
}
