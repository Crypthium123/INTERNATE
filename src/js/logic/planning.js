// Le planning : répartit le travail sur les soirs libres, en petites séances espacées. Recalculé chaque jour, donc rien n'est jamais « raté ».
import { ajouter, ecart, enDate } from './agenda.js';

export const SEANCE = 25;
/** Minutes disponibles par défaut, du lundi au dimanche. */
export const DISPO = [45, 45, 60, 45, 30, 60, 60];
export const PREVU = { devoir: 25, controle: 100, oral: 125, autre: 0 };
export const prevu = (d) => (Number.isFinite(d.prevu) && d.prevu >= 0 ? d.prevu : PREVU[d.type] ?? 25);
export const dispoDe = (data) => (Array.isArray(data?.dispo) && data.dispo.length === 7 && data.dispo.every((n) => Number.isFinite(n) && n >= 0) ? data.dispo : DISPO);
const jour = (s) => (enDate(s).getDay() + 6) % 7;

/**
 * @returns {{jours: {date, dispo, total, seances: {d, minutes, n, sur}[]}[], trop: object[]}} 14 jours de séances ; `trop` : ce qui ne tient pas avant l'échéance.
 */
export function planifier(devoirs, dispo, auj, nb = 14) {
  const jours = Array.from({ length: nb }, (_, i) => { const date = ajouter(auj, i); return { date, dispo: dispo[jour(date)], total: 0, seances: [] }; });
  const trop = [];
  const l = devoirs.filter((d) => !d.fait && prevu(d) > 0 && d.date >= ajouter(auj, -14)).sort((a, b) => a.date.localeCompare(b.date) || prevu(b) - prevu(a));
  for (const d of l) {
    let reste = prevu(d) - (d.minutes || 0);
    if (reste <= 0) continue;
    const avant = ecart(auj, d.date);
    // dernier jour utile : la veille ; si c'est pour aujourd'hui ou en retard, aujourd'hui
    const dernier = Math.max(0, Math.min(nb - 1, avant - 1));
    if (avant > nb && d.type === 'devoir') continue;
    const sur = Math.ceil(prevu(d) / SEANCE);
    const n = Math.ceil(reste / SEANCE);
    let mis = 0;
    for (let k = 0; k < n; k++) {
      const minutes = Math.min(SEANCE, reste);
      // contrôle : séances étalées jusqu'à la veille ; devoir : dès que possible
      const ideal = d.type === 'devoir' || d.type === 'autre' ? 0 : n === 1 ? Math.max(0, dernier - 1) : Math.round((dernier * k) / (n - 1));
      const ordre = jours.map((_, i) => i).filter((i) => i <= dernier).sort((a, b) => Math.abs(a - ideal) - Math.abs(b - ideal) || b - a);
      const place = ordre.find((i) => jours[i].total + minutes <= jours[i].dispo && !(d.type !== 'devoir' && jours[i].seances.some((s) => s.d === d) && ordre.length >= n))
        ?? ordre.find((i) => jours[i].total + minutes <= jours[i].dispo);
      if (place === undefined) break;
      jours[place].seances.push({ d, minutes });
      jours[place].total += minutes;
      reste -= minutes;
      mis += 1;
    }
    if (reste > 0) trop.push({ d, minutes: reste });
    // numérote les séances dans l'ordre du calendrier
    let num = sur - n;
    if (mis) for (const j of jours) for (const s of j.seances) if (s.d === d) { num += 1; s.n = num; s.sur = sur; }
  }
  // ce qui ne tient pas et presse : aujourd'hui quand même
  for (const t of trop) if (ecart(auj, t.d.date) <= 1) {
    const deja = jours[0].seances.find((s) => s.d === t.d);
    if (deja) Object.assign(deja, { minutes: deja.minutes + t.minutes, n: null, sur: null, urgent: true });
    else jours[0].seances.push({ d: t.d, minutes: t.minutes, n: null, sur: null, urgent: true });
    jours[0].total += t.minutes;
  }
  return { jours, trop };
}
export const enHeures = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')}` : ''}`);
