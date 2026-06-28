# Cornerstone

A private, phone-first personal app — order the day around God, resist the loop, break shame with grace.

**Phase 1 only.** All data stays on-device (IndexedDB via Dexie). No backend, no accounts, no analytics.

## Quick start

```bash
npm install
npm run dev
```

Open the local URL (usually `http://localhost:5173`).

## PWA install

1. Run `npm run build && npm run preview` (or deploy the `dist/` folder to any static host).
2. On **iPhone (Safari)**: Share → Add to Home Screen.
3. On **Android (Chrome)**: Menu → Install app / Add to Home Screen.
4. In **dev**, Chrome may offer install from the address bar after visiting the site.

## Folder structure

```
src/
├── components/       # UI, layout, PIN lock
├── context/          # PinProvider
├── data/             # types, Dexie db, seeds, export/import
├── hooks/            # daily container, verses, victories, chips
├── screens/
│   ├── phase1/       # Foundation Stone, Container, Impulse, Victory, Settings
│   └── future/       # Phase 2–6 route stubs
└── utils/            # date helpers, PIN hashing
```

## Phase 1 features

- **Foundation Stone** — telos, daily verse, container summary, urge button
- **Daily Container** — 2–3 anchors, kept-container toggle, dot history (no streaks)
- **Impulse Capture** — 4 questions + strength, resisted/slip paths
- **Victory Log** — form + history, cumulative count, strength trend chart
- **Settings** — optional PIN lock, JSON export/import, verse editing

## Future phases (stubs only)

Routes under `/future/*`: recheck-in, delay-protocol, terrain, friction, fork, arsenal, pareto, loop, vision.

## Privacy

- PIN stored as SHA-256 hash locally
- Export produces a JSON file you control
- Fully offline after first load
