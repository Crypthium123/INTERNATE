// Agenda : dates, lecture d'un calendrier .ics (Pronote, EcoleDirecte, Google Agenda…), matière devinée d'après un titre.
import { sansAccent } from '../core/texte.js';

const p2 = (n) => String(n).padStart(2, '0');
export const iso = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const enDate = (s) => new Date(`${s}T12:00`);
export const ajouter = (s, n) => { const d = enDate(s); d.setDate(d.getDate() + n); return iso(d); };
export const ecart = (a, b) => Math.round((enDate(b) - enDate(a)) / 86400e3);
/** Le lundi de la semaine de cette date. */
export const lundi = (s) => ajouter(s, -((enDate(s).getDay() + 6) % 7));
export const minutes = (hm) => { const [a, b] = hm.split(':').map(Number); return a * 60 + b; };

const MOTIFS = [[/\bdroit\b|juridi|penal|constitutionnel/, 'droit'], [/medecin|anatom|pharmac|physiolog|soins|semiolog|\bues? \d.*sante/, 'medecine'], [/compta|gestion|audit|\bfinance/, 'gestion'], [/marketing|\bvente\b|commerce|mercatique/, 'marketing'], [/psycho/, 'psychologie'], [/sociolog|politique|anthropolog/, 'sciences-sociales'], [/communication|journalisme/, 'communication'], [/staps/, 'staps'], [/algorithm|programmation|reseaux|base de donnees|developpement web/, 'informatique'], [/macroecon|microecon/, 'economie'], [/linguist|litterature comparee/, 'lettres'], [/italien|portugais|chinois|arabe|russe|japonais|latin|\bgrec\b/, 'langues'], [/math/, 'mathematiques'], [/phys.*chi|physique|chimie|\bspc\b|\bpc\b/, 'physique-chimie'], [/\bsvt\b|vie et (de )?la terre|biolog/, 'svt'], [/\bnsi\b|informati|\bsnt\b|numeri/, 'nsi'], [/ingenieur|\bsi\b/, 'sciences-ingenieur'], [/angl|english|\blva\b/, 'anglais'], [/espagn/, 'espagnol'], [/allem/, 'allemand'], [/francais|lettres/, 'francais'], [/philo/, 'philosophie'], [/hist|\bgeo|\bhg\b|hggsp|\bemc\b/, 'histoire-geo'], [/\bses\b|econom/, 'ses'], [/\barts?\b|musique|theatre|cinema/, 'arts'], [/\beps\b|sport/, 'eps']];
/** L'identifiant de matière qui correspond à un texte libre, ou null. */
export function devinerMatiere(texte) { const t = sansAccent(String(texte || '')); return MOTIFS.find(([re]) => re.test(t))?.[1] || null; }

/** Les devoirs encore à faire, du plus urgent au plus lointain. */
export const aFaire = (devoirs) => devoirs.filter((d) => !d.fait).sort((a, b) => a.date.localeCompare(b.date));
export function quand(date, auj = iso()) {
  const n = ecart(auj, date);
  if (n < -1) return `il y a ${-n} jours`;
  if (n < 2) return ['hier', 'aujourd’hui', 'demain'][n + 1];
  const d = enDate(date);
  return n < 7 ? d.toLocaleDateString('fr-FR', { weekday: 'long' }) : d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

const texte = (s) => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
function moment(valeur) {
  const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/.exec(valeur);
  if (!m) return null;
  const [, a, mo, j, h, mi, , z] = m;
  if (!h) return { date: `${a}-${mo}-${j}`, heure: null };
  const d = z ? new Date(Date.UTC(a, mo - 1, j, h, mi)) : new Date(a, mo - 1, j, h, mi);
  return { date: iso(d), heure: `${p2(d.getHours())}:${p2(d.getMinutes())}` };
}
/** Événements d'un fichier .ics compris entre deux dates (AAAA-MM-JJ). */
export function lireIcs(contenu, de, a, max = 1500) {
  const out = [];
  const lignes = contenu.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  let ev = null;
  for (const l of lignes) {
    if (l === 'BEGIN:VEVENT') { ev = { sauf: [] }; continue; }
    if (l === 'END:VEVENT') {
      if (ev?.s && ev.statut !== 'CANCELLED') {
        const base = { titre: ev.titre || 'Sans titre', lieu: ev.lieu || '', debut: ev.s.heure, fin: ev.e?.heure || null };
        const regle = Object.fromEntries((ev.regle || '').split(';').filter(Boolean).map((x) => x.split('=')));
        const pas = { DAILY: 1, WEEKLY: 7 }[regle.FREQ];
        const jusque = regle.UNTIL ? moment(regle.UNTIL)?.date || a : a;
        const nb = pas ? Math.min(Number(regle.COUNT) || 800, 800) : 1;
        for (let i = 0, d = ev.s.date; i < nb && d <= a && d <= jusque && out.length < max; i++, d = ajouter(ev.s.date, i * pas * (Number(regle.INTERVAL) || 1))) {
          if (d >= de && !ev.sauf.includes(d)) out.push({ ...base, date: d });
          if (!pas) break;
        }
      }
      ev = null;
      continue;
    }
    if (!ev) continue;
    const m = /^([A-Z-]+)([^:]*):(.*)$/.exec(l);
    if (!m) continue;
    const [, cle, , v] = m;
    if (cle === 'SUMMARY') ev.titre = texte(v).slice(0, 120);
    else if (cle === 'LOCATION') ev.lieu = texte(v).slice(0, 80);
    else if (cle === 'DTSTART') ev.s = moment(v);
    else if (cle === 'DTEND') ev.e = moment(v);
    else if (cle === 'RRULE') ev.regle = v;
    else if (cle === 'STATUS') ev.statut = v.trim();
    else if (cle === 'EXDATE') ev.sauf.push(...v.split(',').map((x) => moment(x)?.date));
  }
  return out;
}
