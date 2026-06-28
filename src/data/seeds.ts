import type {
  FrictionBarrier,
  LedgerItem,
  QuickSelectChip,
  ScriptureVerse,
  TerrainNode,
} from './types';

export const SEED_VERSES: Omit<ScriptureVerse, 'id'>[] = [
  {
    ref: 'Proverbs 9:10',
    text: 'The fear of the Lord is the beginning of wisdom, and knowledge of the Holy One is understanding.',
    tags: ['wisdom', 'foundation'],
  },
  {
    ref: '1 Corinthians 10:31',
    text: 'So whether you eat or drink or whatever you do, do it all for the glory of God.',
    tags: ['glory', 'daily'],
  },
  {
    ref: 'Psalm 90:12',
    text: 'Teach us to number our days, that we may gain a heart of wisdom.',
    tags: ['wisdom', 'time'],
  },
  {
    ref: '1 Corinthians 10:13',
    text: 'No temptation has overtaken you except what is common to mankind. And God is faithful; he will not let you be tempted beyond what you can bear.',
    tags: ['temptation', 'hope'],
  },
  {
    ref: 'Romans 8:1',
    text: 'Therefore, there is now no condemnation for those who are in Christ Jesus.',
    tags: ['grace', 'slip'],
  },
  {
    ref: 'James 1:14–15',
    text: 'Each person is tempted when they are dragged away by their own evil desire and enticed. Then, after desire has conceived, it gives birth to sin.',
    tags: ['temptation', 'understanding'],
  },
  {
    ref: 'Proverbs 4:23',
    text: 'Above all else, guard your heart, for everything you do flows from it.',
    tags: ['heart', 'guard'],
  },
  {
    ref: 'Matthew 6:24',
    text: 'No one can serve two masters. Either you will hate the one and love the other, or you will be devoted to the one and despise the other.',
    tags: ['devotion', 'choice'],
  },
  {
    ref: 'Philippians 4:13',
    text: 'I can do all this through him who gives me strength.',
    tags: ['strength', 'victory'],
  },
  {
    ref: 'Psalm 46:10',
    text: 'Be still, and know that I am God.',
    tags: ['peace', 'rest'],
  },
];

export const SEED_CHIPS: Omit<QuickSelectChip, 'id'>[] = [
  { category: 'feeling', text: 'Anxious' },
  { category: 'feeling', text: 'Restless' },
  { category: 'feeling', text: 'Lonely' },
  { category: 'feeling', text: 'Bored' },
  { category: 'feeling', text: 'Stressed' },
  { category: 'feeling', text: 'Empty' },
  { category: 'feeling', text: 'Overwhelmed' },
  { category: 'escaping', text: 'Work pressure' },
  { category: 'escaping', text: 'Loneliness' },
  { category: 'escaping', text: 'Boredom' },
  { category: 'escaping', text: 'Financial worry' },
  { category: 'escaping', text: 'Conflict' },
  { category: 'escaping', text: 'Fatigue' },
  { category: 'escaping', text: 'Shame' },
  { category: 'lie', text: 'Just this once' },
  { category: 'lie', text: 'I deserve this' },
  { category: 'lie', text: 'No one will know' },
  { category: 'lie', text: 'I can stop anytime' },
  { category: 'lie', text: 'This will help me relax' },
  { category: 'lie', text: 'I need this to cope' },
  { category: 'obedience', text: 'Pray for 2 minutes' },
  { category: 'obedience', text: 'Call someone' },
  { category: 'obedience', text: 'Go for a walk' },
  { category: 'obedience', text: 'Read one verse' },
  { category: 'obedience', text: 'Leave the room' },
  { category: 'obedience', text: 'Drink water, breathe' },
];

export const SEED_LEDGER: Omit<LedgerItem, 'id'>[] = [
  { domain: 'calling', text: 'The work God gave me to do today' },
  { domain: 'worship', text: 'A clear mind for prayer and presence with God' },
  { domain: 'parents', text: "My parents' trust and peace about me" },
  { domain: 'wife', text: "My wife's peace and our trust" },
  { domain: 'money', text: 'Financial stability we are building together' },
  { domain: 'attention', text: 'Focus on what actually matters today' },
];

export const SEED_TERRAIN: Omit<TerrainNode, 'id'>[] = [
  { name: 'Home alone', easeOfAccess: 4 },
  { name: 'Phone in bed', easeOfAccess: 5 },
  { name: 'Post-work window', easeOfAccess: 3 },
  { name: 'Payday', easeOfAccess: 4 },
];

export const SEED_FRICTION: Omit<FrictionBarrier, 'id'>[] = [
  {
    type: 'blocking_software',
    label: 'Gambling-blocking software (Gamban, BetBlocker, etc.)',
    status: 'not_started',
    sharedWithPartner: false,
    whyItHelps: 'Blocks access at the device level — friction before the urge can act.',
  },
  {
    type: 'bank_block',
    label: 'Bank blocks on gambling merchants',
    status: 'not_started',
    sharedWithPartner: false,
    whyItHelps: 'Stops deposits even when willpower is low.',
  },
  {
    type: 'self_exclusion',
    label: 'Operator or state self-exclusion',
    status: 'not_started',
    sharedWithPartner: false,
    whyItHelps: 'Legal barrier — your future self asked for help.',
  },
  {
    type: 'payment_removed',
    label: 'Stored payment methods removed',
    status: 'not_started',
    sharedWithPartner: false,
    whyItHelps: 'Adds steps between impulse and action.',
  },
  {
    type: 'phone_hygiene',
    label: 'Apps deleted, accounts logged out',
    status: 'not_started',
    sharedWithPartner: false,
    whyItHelps: 'Reduces ease of access in high-risk moments.',
  },
];
