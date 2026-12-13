// Chercher sur le web pour l'élève : vidéos YouTube en français et résumés Wikipédia.
// Rien de personnel n'est envoyé : seulement le sujet tapé.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const cache = new Map();
const garder = (k, v) => { cache.set(k, { t: Date.now(), v }); if (cache.size > 300) cache.delete(cache.keys().next().value); return v; };
const enCache = (k) => { const c = cache.get(k); return c && Date.now() - c.t < 6 * 3600e3 ? c.v : null; };

// Des chaînes connues pour bien expliquer : elles passent devant.
export const BONNES = ['Yvan Monka', 'Paul Olivier', 'Les Bons Profs', 'Le Précepteur', 'Nota Bene', 'Hugo Lisoir', 'ScienceEtonnante', 'e-penser', 'Jaicompris', 'Kartable', 'SchoolMouv', 'Lumni', 'Mathrix', 'Physique et Chimie', 'Hans Amble', 'Lê Nguyên Hoang', 'Science4All', 'Dirty Biology', 'Professeur Kesako', 'Graven', 'Toute l\'Histoire', 'L\'Histoire nous le dira', 'Alexandre Lavoie', 'Mister Dawson', 'Le Monde', 'Arte', 'C\'est pas sorcier', 'Partager C\'est Sympa'];

const texte = (r) => r?.simpleText ?? r?.runs?.map((x) => x.text).join('') ?? '';
const secondes = (d) => (d ? d.split(':').reduce((s, x) => s * 60 + Number(x), 0) : 0);
const vues = (t) => { const m = /([\d\s ,.]+)\s*(k|M|Md|million|milliard)?/i.exec(String(t).replace(/ /g, ' ')); if (!m) return 0; let n = Number(m[1].replace(/[\s ]/g, '').replace(',', '.')); const u = (m[2] || '').toLowerCase(); if (u === 'k') n *= 1e3; else if (u === 'm' || u === 'million') n *= 1e6; else if (u === 'md' || u === 'milliard') n *= 1e9; return Number.isFinite(n) ? n : 0; };

/** Lit les vidéos dans la page de résultats YouTube. */
export function lireResultats(html) {
  const m = /var ytInitialData = (\{.*?\});<\/script>/s.exec(html) || /ytInitialData"\] = (\{.*?\});/s.exec(html);
  if (!m) return [];
  let data;
  try { data = JSON.parse(m[1]); } catch { return []; }
  const out = [];
  const voir = (o) => {
    if (!o || typeof o !== 'object' || out.length >= 40) return;
    if (o.videoRenderer?.videoId) {
      const v = o.videoRenderer;
      const duree = texte(v.lengthText);
      if (!duree) return; // direct ou première
      out.push({ id: v.videoId, titre: texte(v.title), chaine: texte(v.ownerText || v.longBylineText), duree, sec: secondes(duree), vues: vues(texte(v.viewCountText)), date: texte(v.publishedTimeText), resume: texte(v.detailedMetadataSnippets?.[0]?.snippetText) });
      return;
    }
    for (const k in o) voir(o[k]);
  };
  voir(data?.contents);
  return out;
}

/** Note une vidéo pour un élève : durée raisonnable, bonne chaîne, vue souvent, titre proche du sujet. */
export function noter(v, q) {
  const mots = q.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').split(/\W+/).filter((x) => x.length > 2);
  const t = v.titre.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  let s = Math.log10(1 + v.vues);
  if (BONNES.some((b) => v.chaine.toLowerCase().includes(b.toLowerCase()))) s += 3;
  if (v.sec >= 120 && v.sec <= 25 * 60) s += 2; else if (v.sec < 60 || v.sec > 60 * 60) s -= 3;
  s += mots.filter((x) => t.includes(x)).length * 0.8;
  if (/\b(cours|explication|explique|comprendre|methode|exercice|bac|resume|en \d+ minutes)\b/.test(t)) s += 1;
  if (/#shorts|\bshorts?\b/.test(t)) s -= 5;
  return s;
}

async function lire(url, accept = 'text/html') {
  const wiki = url.includes('wikipedia.org');
  const r = await fetch(url, { headers: { 'User-Agent': wiki ? 'Internate/1.0 (application scolaire libre, installee en local)' : UA, 'Accept-Language': 'fr-FR,fr;q=0.9', Accept: accept, Cookie: 'CONSENT=YES+1; SOCS=CAI' }, signal: AbortSignal.timeout(9000), redirect: 'follow' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return accept.includes('json') ? r.json() : r.text();
}

export async function chercherVideos(q) {
  const k = `v:${q.toLowerCase()}`;
  const c = enCache(k);
  if (c) return c;
  const html = await lire(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=fr&gl=FR&persist_hl=1&persist_gl=1`);
  const l = lireResultats(html).map((v) => ({ ...v, note: noter(v, q), conseillee: BONNES.some((b) => v.chaine.toLowerCase().includes(b.toLowerCase())) }));
  l.sort((a, b) => b.note - a.note);
  return garder(k, l.slice(0, 18).map(({ note, ...v }) => v));
}

export async function resumeWiki(q) {
  const k = `w:${q.toLowerCase()}`;
  const c = enCache(k);
  if (c) return c;
  const s = await lire(`https://fr.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=4&format=json&utf8=1`, 'application/json');
  const pages = s?.query?.search || [];
  if (!pages.length) return garder(k, null);
  const titre = pages[0].title;
  const r = await lire(`https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titre.replace(/ /g, '_'))}`, 'application/json');
  return garder(k, { titre: r.title || titre, texte: String(r.extract || '').slice(0, 2400), lien: r.content_urls?.desktop?.page || `https://fr.wikipedia.org/wiki/${encodeURIComponent(titre)}`, image: r.thumbnail?.source?.startsWith('https://upload.wikimedia.org/') ? r.thumbnail.source : '', autres: pages.slice(1).map((p) => p.title) });
}
