export type Outcome = 'resisted' | 'slipped' | 'open';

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

export interface TerrainNode {
  id: string;
  name: string;
  easeOfAccess: number;
  urgeFrequency: number;
}

export type WeaponType = 'scripture' | 'action' | 'call' | 'place';

export interface Weapon {
  id: string;
  text: string;
  type: WeaponType;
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

export interface LedgerItem {
  id: string;
  domain: LedgerDomain;
  text: string;
}

export type VisionHorizon = '1y' | '3y' | '5y';
export type VisionRoad = 'god' | 'shadow';

export interface VisionEntry {
  id: string;
  horizon: VisionHorizon;
  road: VisionRoad;
  text: string;
}

export interface QuickSelectChip {
  id: string;
  category: 'feeling' | 'escaping' | 'lie' | 'obedience';
  text: string;
}

export interface AppSettings {
  id: 'settings';
  pinHash?: string;
  pinEnabled: boolean;
}

export interface ExportBundle {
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
