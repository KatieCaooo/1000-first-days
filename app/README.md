# 1000 Ngày Đầu Đời: app (v0.1)

Offline-first web app (React + TypeScript + Vite PWA). Planning docs are one folder up: `PLAN.md`, `WEEKLY.md`, `sources.md`, `claims.csv`.

## Run
```bash
npm install
npm run dev       # local dev server (http://localhost:5173)
npm test          # unit tests (age, search, content integrity, safety rules)
npm run build     # production build in dist/ (works offline after first visit)
npm run preview   # serve dist/ (http://localhost:4173); open on a phone via your LAN IP
```

## Where the content comes from
`npm run content` (runs automatically before dev/test/build) builds `src/generated/content.json` from:
- `../claims.csv`: every fact, with source, printed page + PDF page + section, verbatim quote, VI/EN text
- `../content/stages.json`: per stage, `keys` (hero numbers: milk ml/day, meals, ml per meal, texture) and `plan` (the "Mỗi ngày của bé" paragraphs: milk / solids / seasoning & drinks). Every entry cites claim IDs; `for` = all | breast | formula
- `../content/foods.json`: "Can my baby eat…?" rules, allergen flags, warnings (each cites claim IDs)

The build **fails** if a stage or food cites a claim ID that doesn't exist. **Edit content in those files, never in `src/generated/`.**

## Key rules in code
- Source order: `PRIORITY` in `src/lib/content.ts` (WHO → UK → US → JP → VN).
- Food headline badge: top-priority source, but shows **"Sources differ"** if any other source is stricter at the baby's age (`headline()`), so no green tick when an official source says "not yet".
- Warnings and emergency colours are fixed in every theme (`styles.css`).
- All personal data (profile, diary) stays in `localStorage` on the device (`src/lib/storage.ts`).
