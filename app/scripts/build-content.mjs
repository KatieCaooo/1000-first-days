// Builds src/generated/content.json from ../claims.csv and ../content/*.json.
// Fails loudly if a stage or food cites a claim that doesn't exist.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');

function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

const raw = parseCsv(readFileSync(join(root, 'claims.csv'), 'utf8'));
const claims = raw.map((r) => ({
  id: r.claim_id,
  topic: r.topic,
  country: r.country,
  from: Number(r.age_from_wk),
  to: Number(r.age_to_wk),
  feeding: r.feeding_type,
  type: r.claim_type,
  en: r.statement_en,
  vi: r.statement_vi,
  viStatus: r.vi_status,
  quote: r.quote_original,
  quoteLang: r.quote_lang,
  source: r.source_id,
  sourceTitle: r.source_title,
  url: r.source_url,
  location: r.location,
  units: r.units,
  status: r.status,
  checked: r.last_checked,
  notes: r.notes,
}));

const ids = new Set(claims.map((c) => c.id));
const { stages } = JSON.parse(readFileSync(join(root, 'content', 'stages.json'), 'utf8'));
const { foods } = JSON.parse(readFileSync(join(root, 'content', 'foods.json'), 'utf8'));

const missing = [];
for (const s of stages) for (const id of [...s.claims, ...(s.breast?.claims ?? []), ...(s.plan ?? []).flatMap((r) => r.claims)]) if (!ids.has(id)) missing.push(`stage ${s.id}: ${id}`);
for (const f of foods) {
  for (const r of f.rules) for (const id of r.claims) if (!ids.has(id)) missing.push(`food ${f.id}: ${id}`);
  for (const w of f.warnings ?? []) for (const id of w.claims) if (!ids.has(id)) missing.push(`food ${f.id} warning: ${id}`);
  for (const id of f.allergenClaims ?? []) if (!ids.has(id)) missing.push(`food ${f.id} allergen: ${id}`);
}
if (missing.length) {
  console.error('Unknown claim IDs:\n  ' + missing.join('\n  '));
  process.exit(1);
}

const out = join(here, '..', 'src', 'generated', 'content.json');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ builtAt: new Date().toISOString().slice(0, 10), claims, stages, foods }));
console.log(`content.json: ${claims.length} claims, ${stages.length} stages, ${foods.length} foods`);
