import { h, fill, icon, champ, saisie, liste, choix, fenetre, confirmer, toast, vide, pluriel } from '../core/dom.js';
import { monter, entete } from '../core/shell.js';
import { ouvrirAgenda } from '../core/agenda.js';
import { api, on } from '../core/api.js';
import { prefs, regler } from '../core/prefs.js';
import { matieresTriees, matiere } from '../../data/referentiel.js';
import { iso, ajouter, ecart, lundi, enDate, minutes, aFaire, quand, lireIcs, devinerMatiere } from '../logic/agenda.js';

const { main, user } = await monter('agenda');
const { data, sauver } = await ouvrirAgenda(user);
let classes = [];
api.get('/classes').then((r) => { classes = r.classes; }).catch(() => {});
const uid = () => Math.random().toString(36).slice(2, 10);
const zone = h('div', {});
const TYPES = { devoir: 'Devoir', controle: 'Contrôle', oral: 'Oral', autre: 'À ne pas oublier' };
const JOURS = ['', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const mats = () => matieresTriees(user, prefs.matieres).map((m) => [m.id, m.nom]);
let vue = prefs.vueAgenda;
let semaine = lundi(iso());

// ── devoirs ──
function devoir(d, date = ajouter(iso(), 1)) {
  const titre = saisie({ required: true, maxlength: 120, value: d?.titre || '', placeholder: 'Exercices 12 à 15 page 84' });
  const type = liste(Object.entries(TYPES), d?.type || 'devoir');
  const mat = liste(mats(), d?.matiere || prefs.matieres[0] || 'mathematiques');
  const jour = saisie({ type: 'date', required: true, value: d?.date || date });
  const temps = liste([['', 'Automatique'], ['0', 'Pas de travail'], ['25', '25 min'], ['50', '50 min'], ['75', '1 h 15'], ['100', '1 h 40'], ['150', '2 h 30'], ['250', '4 h 10']], Number.isFinite(d?.prevu) ? String(d.prevu) : '');
  const avec = liste([['', 'Moi seulement'], ...classes.map((k) => [k.id, `Toute la classe ${k.name}`])], '');
  const note = saisie({ rows: 3, maxlength: 1000, placeholder: 'Ce qu’il faut réviser, le matériel…' });
  note.value = d?.note || '';
  const f = fenetre(d ? 'Modifier' : 'À faire', h('form', { class: 'form', id: 'f-devoir', onsubmit: async (e) => {
    e.preventDefault();
    const v = { prevu: temps.value === '' ? undefined : Number(temps.value), titre: titre.value.trim(), type: type.value, matiere: mat.value, date: jour.value, note: note.value.trim() };
    if (!v.titre) return;
    if (d) Object.assign(d, v);
    else {
      let src;
      if (avec.value) try { src = (await api.post(`/classes/${avec.value}/partages`, { kind: 'devoir', titre: v.titre, type: v.type, matiere: v.matiere, date: v.date, note: v.note })).partage.id; } catch (err) { toast(err.message, 'err'); return; }
      if (!src || !data.devoirs.some((x) => x.src === src)) data.devoirs.push({ id: uid(), fait: false, ...v, ...(src ? { src, classe: classes.find((k) => k.id === avec.value)?.name } : {}) });
      if (src) toast('Noté dans l’agenda de toute la classe.', 'ok');
    }
    sauver();
    f.fermer();
    rendre();
  } }, champ('Quoi ?', titre), h('div', { class: 'duo' }, champ('Type', type), champ('Matière', mat)), h('div', { class: 'duo' }, champ('Pour quand ?', jour), champ('Temps de travail', temps)), !d && classes.length ? champ('Pour qui ?', avec) : null, champ('Notes', note, { optionnel: true })), {
    pied: [d ? h('button', { class: 'btn rouge', type: 'button', style: 'margin-right:auto', onclick: () => { data.devoirs = data.devoirs.filter((x) => x !== d); if (d.src) data.ignores.push(d.src); sauver(); f.fermer(); rendre(); toast('Supprimé.', 'info', { label: 'Annuler', fn: () => { data.devoirs.push(d); data.ignores = data.ignores.filter((x) => x !== d.src); sauver(); rendre(); } }); } }, 'Supprimer') : null, h('button', { class: 'btn plein', form: 'f-devoir' }, d ? 'Enregistrer' : 'Ajouter')] });
  titre.focus();
}
function ligne(d) {
  const m = matiere(d.matiere);
  return h('li', { class: `tache t-${m.teinte}${d.fait ? ' faite' : ''}` }, h('button', { class: 'rond', type: 'button', role: 'checkbox', 'aria-checked': String(!!d.fait), 'aria-label': `${d.titre} : fait`, onclick: () => { d.fait = !d.fait; sauver(); rendre(); if (d.fait) toast('C’est fait.', 'ok', { label: 'Annuler', fn: () => { d.fait = false; sauver(); rendre(); } }); } }, icon('check')),
    h('button', { class: 'tache-txt', type: 'button', onclick: () => devoir(d) }, h('strong', {}, d.titre), h('span', {}, `${m.nom}, ${quand(d.date)}${d.classe ? `, ${d.classe}` : ''}`)),
    d.type !== 'devoir' ? h('span', { class: `etq${d.type === 'controle' ? ' rouge' : ''}` }, TYPES[d.type]) : null,
    h('a', { class: 'btn sm', href: `/matieres?m=${d.matiere}` }, d.type === 'devoir' ? 'Mes cours' : 'Réviser'));
}
function rendreListe() {
  const auj = iso();
  const l = aFaire(data.devoirs);
  const faits = data.devoirs.filter((d) => d.fait).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 40);
  if (!data.devoirs.length) { fill(zone, vide('check', 'Rien à faire, pour l’instant', 'Note un devoir ou un contrôle : il s’affiche ici, sur ton tableau de bord et dans la matière.', h('button', { class: 'btn plein', type: 'button', onclick: () => devoir() }, icon('plus'), 'Ajouter un devoir'))); return; }
  const g = [['En retard', (n) => n < 0], ['Aujourd’hui', (n) => n === 0], ['Demain', (n) => n === 1], ['Dans la semaine', (n) => n > 1 && n < 7], ['Plus tard', (n) => n >= 7]];
  fill(zone, l.length ? g.map(([t, f]) => { const x = l.filter((d) => f(ecart(auj, d.date))); return x.length ? h('section', { class: 'groupe' }, h('h2', { class: t === 'En retard' ? 'retard' : '' }, t), h('ul', { class: 'taches' }, x.map(ligne))) : null; }) : vide('check', 'Tout est fait', 'Plus rien à rendre. Profite.'),
    faits.length ? h('details', { class: 'faq', style: 'margin-top:28px' }, h('summary', {}, pluriel(faits.length, 'tâche terminée', 'tâches terminées'), icon('chevron')), h('div', {}, h('ul', { class: 'taches' }, faits.map(ligne)))) : null);
}

// ── emploi du temps ──
function creneau(c, jour = 1) {
  const mat = liste(mats(), c?.matiere || 'mathematiques');
  const j = liste(JOURS.slice(1).map((n, i) => [String(i + 1), n]), String(c?.jour || jour));
  const de = saisie({ type: 'time', required: true, value: c?.debut || '08:00' });
  const a = saisie({ type: 'time', required: true, value: c?.fin || '09:00' });
  const salle = saisie({ maxlength: 30, value: c?.salle || '', placeholder: 'B204' });
  const f = fenetre(c ? 'Modifier le cours' : 'Ajouter à l’emploi du temps', h('form', { class: 'form', id: 'f-creneau', onsubmit: (e) => {
    e.preventDefault();
    if (a.value <= de.value) { toast('La fin doit être après le début.', 'err'); return; }
    const v = { matiere: mat.value, jour: Number(j.value), debut: de.value, fin: a.value, salle: salle.value.trim() };
    if (c) Object.assign(c, v); else data.cours.push({ id: uid(), ...v });
    sauver();
    f.fermer();
    rendre();
  } }, champ('Matière', mat), champ('Jour', j), h('div', { class: 'duo' }, champ('Début', de), champ('Fin', a)), champ('Salle', salle, { optionnel: true })), {
    pied: [c ? h('button', { class: 'btn rouge', type: 'button', style: 'margin-right:auto', onclick: () => { data.cours = data.cours.filter((x) => x !== c); sauver(); f.fermer(); rendre(); } }, 'Supprimer') : null, h('button', { class: 'btn plein', form: 'f-creneau' }, c ? 'Enregistrer' : 'Ajouter')] });
}
const fichier = h('input', { type: 'file', accept: '.ics,text/calendar', hidden: true, onchange: async () => {
  const f = fichier.files[0];
  fichier.value = '';
  if (!f) return;
  if (f.size > 5e6) { toast('Ce fichier est trop gros.', 'err'); return; }
  const l = lireIcs(await f.text(), ajouter(iso(), -30), ajouter(iso(), 330));
  if (!l.length) { toast('Aucun cours à venir dans ce fichier.', 'err'); return; }
  data.ics = l;
  sauver();
  toast(`${pluriel(l.length, 'cours importé', 'cours importés')}.`, 'ok');
  aller('semaine');
} });
function importer() {
  const f = fenetre('Importer mon emploi du temps', h('div', { class: 'form' }, h('p', {}, 'Pronote, EcoleDirecte et la plupart des ENT savent exporter ton emploi du temps dans un fichier .ics.'),
    h('ol', { class: 'etapes' }, h('li', {}, 'Ouvre ton emploi du temps sur Pronote ou ton ENT.'), h('li', {}, 'Cherche l’icône ou le bouton « iCal », « Exporter » ou « Synchroniser ».'), h('li', {}, 'Télécharge le fichier, puis choisis-le ici.')),
    h('p', { class: 'discret petit' }, 'Le fichier est lu dans ton navigateur et remplace l’import précédent. Tes devoirs ne bougent pas.')), {
    pied: [data.ics.length ? h('button', { class: 'btn rouge', type: 'button', style: 'margin-right:auto', onclick: async () => { if (await confirmer('Retirer l’import ?', 'Les cours importés disparaîtront de ta semaine.', { ok: 'Retirer', danger: true })) { data.ics = []; sauver(); f.fermer(); rendre(); } } }, 'Retirer l’import') : null, h('button', { class: 'btn plein', type: 'button', onclick: () => { f.fermer(); fichier.click(); } }, icon('upload'), 'Choisir le fichier')] });
}
function rendreSemaine() {
  const auj = iso();
  const jours = Array.from({ length: 7 }, (_, i) => ajouter(semaine, i));
  const evs = jours.map((date, i) => [...data.cours.filter((c) => c.jour === i + 1).map((c) => ({ c, debut: c.debut, fin: c.fin, titre: matiere(c.matiere).nom, lieu: c.salle, m: matiere(c.matiere) })),
    ...data.ics.filter((e) => e.date === date).map((e) => ({ debut: e.debut, fin: e.fin, titre: e.titre, lieu: e.lieu, m: matiere(devinerMatiere(e.titre)) }))].sort((a, b) => (a.debut || '').localeCompare(b.debut || '')));
  const poses = evs.map((l) => l.filter((e) => e.debut && e.fin && e.fin > e.debut));
  const plat = poses.flat();
  const h0 = Math.min(8, ...plat.map((e) => Math.floor(minutes(e.debut) / 60)));
  const h1 = Math.max(18, ...plat.map((e) => Math.ceil(minutes(e.fin) / 60)));
  const nb = evs[6].length || data.devoirs.some((d) => d.date === jours[6]) ? 7 : prefs.samedi || evs[5].length ? 6 : 5;
  const bloc = (e, l) => {
    const croise = l.filter((x) => x.debut < e.fin && e.debut < x.fin);
    const n = croise.length;
    return h(e.c ? 'button' : 'div', { class: `seance aplat t-${e.m.teinte}`, type: e.c ? 'button' : null, onclick: e.c ? () => creneau(e.c) : null, style: `--a:${minutes(e.debut) - h0 * 60};--d:${minutes(e.fin) - minutes(e.debut)};--n:${n};--k:${croise.indexOf(e)}` }, h('strong', {}, e.titre), h('span', {}, `${e.debut} à ${e.fin}${e.lieu ? `, ${e.lieu}` : ''}`));
  };
  const fin = enDate(ajouter(semaine, nb - 1));
  fill(zone, h('div', { class: 'semaine-nav' }, h('button', { class: 'ico', type: 'button', 'aria-label': 'Semaine précédente', onclick: () => { semaine = ajouter(semaine, -7); rendre(); } }, icon('left')), h('h2', {}, `${enDate(semaine).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} au ${fin.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`), h('button', { class: 'ico', type: 'button', 'aria-label': 'Semaine suivante', onclick: () => { semaine = ajouter(semaine, 7); rendre(); } }, icon('right')),
    semaine !== lundi(auj) ? h('button', { class: 'btn sm', type: 'button', onclick: () => { semaine = lundi(auj); rendre(); } }, 'Aujourd’hui') : null, h('span', { class: 'pousse' }), h('button', { class: 'btn sm', type: 'button', onclick: () => creneau() }, icon('plus'), 'Ajouter un cours')),
  h('div', { class: 'semaine-g', style: `--j:${nb};--h:${h1 - h0}` }, h('div', { class: 'heures', 'aria-hidden': 'true' }, Array.from({ length: h1 - h0 }, (_, i) => h('span', {}, `${h0 + i} h`))),
    jours.slice(0, nb).map((date, i) => h('section', { class: `jour-col${date === auj ? ' auj' : ''}` }, h('h3', {}, JOURS[i + 1], h('b', {}, enDate(date).getDate())),
      h('div', { class: 'jour-devoirs' }, data.devoirs.filter((d) => d.date === date).map((d) => h('button', { class: `puce-d t-${matiere(d.matiere).teinte}${d.fait ? ' faite' : ''}`, type: 'button', onclick: () => devoir(d) }, d.titre)), evs[i].filter((e) => !poses[i].includes(e)).map((e) => h('span', { class: `puce-d t-${e.m.teinte}` }, e.titre))),
      h('div', { class: 'jour-grille' }, poses[i].map((e) => bloc(e, poses[i]))))))
  , !data.cours.length && !data.ics.length ? h('p', { class: 'discret', style: 'margin-top:16px;text-align:center' }, 'Ta semaine est vide. ', h('button', { class: 'lien', type: 'button', onclick: importer }, 'Importe ton emploi du temps'), ' ou ajoute tes cours un par un.') : null);
}
const onglets = choix([['liste', 'À faire', 'check'], ['semaine', 'Ma semaine', 'grid']], vue, (v) => aller(v), 'Affichage');
function aller(v) { vue = v; onglets.set(v); if (prefs.vueAgenda !== v) regler({ vueAgenda: v }); rendre(); }
function rendre() { if (vue === 'semaine') rendreSemaine(); else rendreListe(); }
main.append(entete('Agenda', null, h('a', { class: 'btn', href: '/planning' }, icon('journee'), 'Ma journée'), h('button', { class: 'btn', type: 'button', onclick: importer }, icon('upload'), 'Importer'), h('button', { class: 'btn plein', type: 'button', onclick: () => devoir() }, icon('plus'), 'Ajouter un devoir')), h('div', { style: 'margin-bottom:24px' }, onglets), zone, fichier);
rendre();
on('partages', async () => { if (document.querySelector('dialog[open]')) return; const r = await ouvrirAgenda(user); data.devoirs = r.data.devoirs; rendre(); });
