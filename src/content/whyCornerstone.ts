/** Onboarding + About copy (from why-cornerstone.md structure) */

export const ONBOARDING_SCREENS = [
  {
    title: 'Why you\'re here',
    body: `You're not here because you're broken. You're here because you want order — a day structured around God, not around the next bet.

Cornerstone helps you see the urge clearly, hold the line in the moment, and tend the day with grace. No streaks. No shame spiral. Just honest data and steady hope.`,
  },
  {
    title: 'How it works',
    body: `Each day: set a few anchors, check in with yourself, and keep the container.

When an urge hits: capture it in under thirty seconds. Optionally hold the line with a countdown, a weapon, and what you're protecting.

When you win: log it. When you slip: grace first — Romans 8:1 — then home.`,
  },
  {
    title: 'The promise underneath',
    body: `The fear of the Lord is the beginning of wisdom. Everything here is for His glory — not performance, not perfection.

Cornerstone lowers the effort toward obedience and raises it toward the loop. A missed anchor is data, not failure.`,
  },
  {
    title: 'When you slip',
    body: `There is now no condemnation for those who are in Christ Jesus.

A slip is data, not a verdict. The app will never say "streak broken." The gentlest screen in Cornerstone is the one after a slip — because the loop doesn't get to close there.`,
  },
  {
    title: 'Yours alone',
    body: `No account. No cloud. No analytics. Everything stays on this device.

You can export your data anytime. Optional PIN lock keeps recovery data private. Your partner can see what you choose to share — they never manage you from afar.`,
  },
] as const;

export const ABOUT_SECTIONS = [
  {
    title: 'Purpose',
    body: `Cornerstone orders the day around God so work-stress chaos never forms. It helps resist gambling by making the moment visible, the walls tangible, and the future vivid — grounded in Christian faith, never preachy.`,
  },
  {
    title: 'How it helps',
    body: `Daily containers and anchors give structure. Impulse capture breaks the trance. Hold the line gives the urge time to crest and fall. The Cost Ledger and Fork show what you protect versus what you'd lose. Friction barriers track the walls you build outside the app.`,
  },
  {
    title: 'Scripture',
    body: `Prov 9:10 — The fear of the Lord is the beginning of wisdom.\n\n1 Cor 10:31 — Whatever you do, do it all for God's glory.\n\nRom 8:1 — No condemnation for those in Christ.\n\n1 Cor 10:13 — God is faithful; He will not let you be tempted beyond what you can bear.`,
  },
  {
    title: 'Research',
    body: `Behavioral science supports delay, replacement, and environmental design — not willpower alone. Cornerstone applies urge surfing, WOOP-style future vision, and friction reduction without replacing professional care when you need it.`,
  },
] as const;

export const WHAT_IT_IS_NOT = {
  title: 'What Cornerstone is NOT',
  items: [
    'Not a replacement for professional counseling or addiction treatment',
    'Not a remote monitoring or surveillance tool for partners',
    'Not connected to any gambling operator or ad network',
    'Not a streak-based "days clean" counter',
    'Not a cloud service — your data never leaves your device unless you export it',
  ],
  helpline: '1-800-GAMBLER (1-800-426-2537)',
  helplineNote: 'Free, confidential support for problem gambling — 24/7.',
  crisis: 'If you are in crisis, call or text 988 (Suicide & Crisis Lifeline).',
};
