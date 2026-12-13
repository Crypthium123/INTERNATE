// Génère src/data/verbes.json à partir du lexique Lefff (paquet french-verbs-lefff).
// Chaque verbe = [infinitif, longueur du radical, n° de modèle] ; un modèle = les terminaisons de toutes les formes.
// Usage : node scripts/build-verbs.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const src = JSON.parse(readFileSync('node_modules/french-verbs-lefff/dist/conjugations.json', 'utf8'));
const ORDER = [['P', 6], ['I', 6], ['J', 6], ['F', 6], ['C', 6], ['S', 6], ['T', 6], ['Y', 6], ['G', 1], ['K', 4]];

// Le lexique ne garde que « j'assois » ; l'école enseigne d'abord « j'assieds ».
for (const [v, p] of [['asseoir', 'ass'], ['rasseoir', 'rass']]) {
  const d = src[v];
  if (!d) continue;
  d.P = ['ieds', 'ieds', 'ied', 'eyons', 'eyez', 'eyent'].map((x) => p + x);
  d.I = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'].map((x) => `${p}ey${x}`);
  d.S = ['e', 'es', 'e', 'ions', 'iez', 'ent'].map((x) => `${p}ey${x}`);
  d.F = ['ai', 'as', 'a', 'ons', 'ez', 'ont'].map((x) => `${p}iér${x}`);
  d.C = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'].map((x) => `${p}iér${x}`);
  d.Y = ['NA', `${p}ieds`, 'NA', `${p}eyons`, `${p}eyez`, 'NA'];
  d.G = [`${p}eyant`];
}

const prefix = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(0, i); };
const templates = new Map();
const verbs = [];
for (const inf of Object.keys(src).sort((a, b) => a.localeCompare(b, 'fr'))) {
  if (!/^[a-zà-ÿœæ-]+$/i.test(inf)) continue;
  const forms = ORDER.flatMap(([k, n]) => Array.from({ length: n }, (_, i) => { const f = src[inf][k]?.[i]; return !f || f === 'NA' ? null : f; }));
  const real = forms.filter(Boolean);
  if (!real.length) continue;
  const stem = real.reduce(prefix, inf);
  const tpl = forms.map((f) => (f ? f.slice(stem.length) : '-')).join(',');
  if (!templates.has(tpl)) templates.set(tpl, templates.size);
  verbs.push(`${inf}:${stem.length}:${templates.get(tpl)}`);
}
writeFileSync('src/data/verbes.json', JSON.stringify({ t: [...templates.keys()], v: verbs.join(' ') }));
console.log(`${verbs.length} verbes, ${templates.size} modèles`);
