export type Outcome = 'resisted' | 'slipped' | 'open';

export interface UrgeCheckpoint {
  t: number;
  strength: number;
}

export interface UrgeEvent {
  id: string;
  timestamp: number;
  environmentId?: string;
  feeling: string;
  escaping: string;
  lie: string;
  obedienceNext10: string;
  strength: number;
  urgeDurationMin?: number;
  outcome: Outcome;
  checkpoints?: UrgeCheckpoint[];
  delayUsedMin?: number;
}

export interface VictoryRecord {
  id: string;
  urgeEventId?: string;
  timestamp: number;
  weapon: string;
  scripture: string;
  replacementAction: string;
  protected: string;
  learned: string;
}

export interface DailyAnchor {
  id: string;
  label: string;
  done: boolean;
}

export interface DailyContainer {
  id: string;
  date: string;
  anchors: DailyAnchor[];
  keptContainer: boolean | null;
  note?: string;
}

export interface SelfCareItem {
  id: string;
  label: string;
  done: boolean;
}

export interface DailySelfCheck {
  id: string;
  date: string;
  selfCare: SelfCareItem[];
  mood: number;
  moodNote?: string;
}

export interface TerrainNode {
  id: string;
  name: string;
  easeOfAccess: number;
  urgeFrequency?: number;
}

export type WeaponType = 'scripture' | 'action' | 'call' | 'place';

export interface Weapon {
  id: string;
  text: string;
  type: WeaponType;
  pinned: boolean;
  winCount: number;
}

export interface ScriptureVerse {
  id: string;
  ref: string;
  text: string;
  tags: string[];
}

export type LedgerDomain =
  | 'calling'
  | 'worship'
  | 'parents'
  | 'wife'
  | 'money'
  | 'attention';

export const LEDGER_DOMAIN_LABELS: Record<LedgerDomain, string> = {
  calling: 'Calling',
  worship: 'Worship',
  parents: 'Parents',
  wife: 'Wife',
  money: 'Money',
  attention: 'Attention',
};

export interface LedgerItem {
  id: string;
  domain: LedgerDomain;
  text: string;
}

export type FrictionBarrierType =
  | 'blocking_software'
  | 'bank_block'
  | 'self_exclusion'
  | 'payment_removed'
  | 'phone_hygiene'
  | 'custom';

export type FrictionBarrierStatus = 'not_started' | 'in_place' | 'needs_renewal';

export interface FrictionBarrier {
  id: string;
  type: FrictionBarrierType;
  label: string;
  status: FrictionBarrierStatus;
  setUpDate?: number;
  renewalDate?: number;
  notes?: string;
  sharedWithPartner: boolean;
  whyItHelps?: string;
}

export interface AccountabilityPartner {
  id: string;
  name: string;
  relationship?: string;
}

export type VisionHorizon = 'today' | 'week' | '1y' | '3y' | '5y';
export type VisionRoad = 'god' | 'shadow';

export interface VisionEntry {
  id: string;
  horizon: VisionHorizon;
  road: VisionRoad;
  text: string;
  createdAt: number;
}

export interface QuickSelectChip {
  id: string;
  category: 'feeling' | 'escaping' | 'lie' | 'obedience';
  text: string;
}

export type DelayDurationMin = 5 | 10 | 15;

export interface AppSettings {
  id: 'settings';
  pinHash?: string;
  pinEnabled: boolean;
  delayDurationMin?: DelayDurationMin;
  onboardingComplete?: boolean;
}

export interface ExportBundleV1 {
  version: 1;
  exportedAt: number;
  urgeEvents: UrgeEvent[];
  victoryRecords: VictoryRecord[];
  dailyContainers: DailyContainer[];
  terrainNodes: TerrainNode[];
  weapons: Weapon[];
  scriptureVerses: ScriptureVerse[];
  ledgerItems: LedgerItem[];
  visionEntries: VisionEntry[];
  quickSelectChips: QuickSelectChip[];
  settings: AppSettings | null;
}

export interface ExportBundleV2 extends Omit<ExportBundleV1, 'version'> {
  version: 2;
  dailySelfChecks: DailySelfCheck[];
}

export interface ExportBundle extends Omit<ExportBundleV2, 'version'> {
  version: 3;
  frictionBarriers: FrictionBarrier[];
  accountabilityPartners: AccountabilityPartner[];
}

export const FRICTION_TYPE_LABELS: Record<FrictionBarrierType, string> = {
  blocking_software: 'Blocking software',
  bank_block: 'Bank block',
  self_exclusion: 'Self-exclusion',
  payment_removed: 'Payment removed',
  phone_hygiene: 'Phone hygiene',
  custom: 'Custom',
};

export const FRICTION_STATUS_LABELS: Record<FrictionBarrierStatus, string> = {
  not_started: 'Not started',
  in_place: 'In place',
  needs_renewal: 'Needs renewal',
};
