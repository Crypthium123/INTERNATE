// Les outils des études supérieures.
import { h, fill, icon, saisie, champ, toast, pluriel, choix, nb, btn, carte, resultat, curseur, toile, trait, point, ecrit, repere, quiz, apprendre, tableau, versFiches, lire, melanger, pris } from './kit.js';
import { liste, telecharger, copier } from '../core/dom.js';
import { compiler } from '../logic/calcul.js';
import { iso, ajouter, ecart, enDate } from '../logic/agenda.js';
import * as L from '../logic/sup.js';
import { DROIT, MEDECINE, GESTION, PSYCHO, INFO, GENIE, RACINES, PREFIXES, SUFFIXES, MOTS_MED } from '../../data/sup.js';

const f2 = (v) => (v === null || !Number.isFinite(v) ? '–' : (Math.round(v * 100) / 100).toLocaleString('fr-FR'));
const eur = (v) => v.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: Math.abs(v) < 1000 ? 2 : 0 });
const nombre = (val, fn, plus = {}) => saisie({ inputmode: 'decimal', value: String(val ?? '').replace('.', ','), maxlength: 14, ...plus, oninput: (e) => { const v = lire(e.target.value.replace(',', '.')); e.target.setAttribute('aria-invalid', String(v === null && !!e.target.value.trim())); if (v !== null) fn(v); } });
const serie = (t) => t.trim().split(/[\s;]+/).map((x) => Number(x.replace(',', '.'))).filter((x) => Number.isFinite(x));
const jour = (s) => enDate(s).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' });
const zoneTexte = (val, fn, rows, label, ph) => { const s = saisie({ rows, maxlength: 8000, placeholder: ph, 'aria-label': label, oninput: (e) => fn(e.target.value) }); s.value = val || ''; return s; };

// ═══ Vie étudiante ═══
export function semestre(zone, ctx) {
  const mem = ctx.memoire('semestre', { compense: true, plancher: 0, ues: null });
  const M = mem.v;
  const ue = (nom) => ({ nom, ects: 6, mats: [{ nom: 'Matière 1', coef: 1, notes: [] }] });
  if (!Array.isArray(M.ues)) M.ues = [{ nom: 'UE 1, Fondamentaux', ects: 12, mats: [{ nom: 'Cours principal', coef: 2, notes: [{ n: 13, c: 1 }] }, { nom: 'Méthodologie', coef: 1, notes: [{ n: 8, c: 1 }, { n: 11, c: 2 }] }] }, { nom: 'UE 2, Ouverture', ects: 6, mats: [{ nom: 'Anglais', coef: 1, notes: [{ n: 9, c: 1 }] }] }];
  const bilan = h('div', { 'aria-live': 'polite' });
  const corps = h('div', { class: 'pile-v', style: 'gap:14px' });
  const maj = [];
  const calc = () => {
    const r = L.semestre(M.ues, { compense: M.compense, plancher: M.plancher });
    fill(bilan, resultat(r.moy === null ? 'Ton semestre' : r.valide ? 'Semestre validé' : 'Pas encore validé', f2(r.moy), r.moy === null ? 'Ajoute tes notes.' : `${r.ects} crédits sur ${r.total}${r.basse ? `. Une UE est sous ${f2(M.plancher)} : pas de compensation.` : r.valide && r.us.some((u) => u.compense) ? '. Certaines UE passent par compensation.' : ''}`, r.valide ? 't-vert' : 't-jaune'));
    maj.forEach((fn) => fn(r));
    mem.ecrire();
  };
  function rendre() {
    maj.length = 0;
    fill(corps, M.ues.map((u, i) => {
      const etat = h('span', { class: 'etq' });
      const nom = saisie({ value: u.nom, maxlength: 60, 'aria-label': 'Nom de l’UE', oninput: (e) => { u.nom = e.target.value; mem.ecrire(); } });
      maj.push((r) => { const x = r.us[i]; etat.textContent = x.moy === null ? 'Pas de note' : `${f2(x.moy)}${x.acquis ? ', acquise' : x.compense ? ', compensée' : ', à rattraper'}`; etat.className = `etq${x.acquis || x.compense ? ' vert' : x.moy === null ? '' : ' jaune'}`; });
      return h('section', { class: 'carte sup-ue' }, h('div', { class: 'sup-ue-tete' }, nom, h('label', {}, nombre(u.ects, (v) => { if (v >= 0 && v <= 60) { u.ects = v; calc(); } }, { style: 'width:64px', 'aria-label': 'Crédits' }), 'ECTS'), etat, h('button', { class: 'ico danger', type: 'button', 'aria-label': `Supprimer ${u.nom}`, onclick: () => { const [x] = M.ues.splice(i, 1); rendre(); toast('UE supprimée.', 'info', { label: 'Annuler', fn: () => { M.ues.splice(i, 0, x); rendre(); } }); } }, icon('trash'))),
        u.mats.map((m, j) => {
          const my = h('b', { class: 'num' });
          maj.push((r) => { my.textContent = f2(r.us[i].mats[j]); });
          const n = saisie({ inputmode: 'decimal', placeholder: 'Note /20', 'aria-label': `Note en ${m.nom}`, maxlength: 6, style: 'width:100px' });
          const c = saisie({ inputmode: 'decimal', placeholder: 'coef.', 'aria-label': 'Coefficient de la note', maxlength: 5, style: 'width:72px' });
          return h('div', { class: 'sup-mat' }, saisie({ value: m.nom, maxlength: 50, 'aria-label': 'Matière', oninput: (e) => { m.nom = e.target.value; mem.ecrire(); } }), h('label', { class: 'discret' }, 'coef.', nombre(m.coef, (v) => { if (v > 0 && v <= 50) { m.coef = v; calc(); } }, { style: 'width:58px', 'aria-label': 'Coefficient' })), my,
            h('form', { class: 'sup-notes', onsubmit: (e) => { e.preventDefault(); const v = lire(n.value.replace(',', '.')); const k = c.value.trim() ? lire(c.value.replace(',', '.')) : 1; if (v === null || v < 0 || v > 20) { toast('Une note entre 0 et 20.', 'err'); n.focus(); return; } if (!(k > 0 && k <= 50)) { toast('Le coefficient doit être positif.', 'err'); c.focus(); return; } m.notes.push({ n: v, c: k }); rendre(); corps.querySelectorAll('.sup-ue')[i].querySelectorAll('.sup-notes')[j].querySelector('input').focus(); } },
              m.notes.map((x, k) => h('span', { class: 'note-puce' }, f2(x.n), x.c !== 1 ? h('small', {}, `coef. ${f2(x.c)}`) : null, h('button', { class: 'ico danger', type: 'button', 'aria-label': `Supprimer ${f2(x.n)}`, onclick: () => { m.notes.splice(k, 1); rendre(); } }, icon('x')))), n, c, h('button', { class: 'ico', 'aria-label': 'Ajouter la note' }, icon('plus')), u.mats.length > 1 ? h('button', { class: 'btn nu sm', type: 'button', onclick: () => { u.mats.splice(j, 1); rendre(); } }, 'Retirer la matière') : null));
        }), btn('Ajouter une matière', () => { u.mats.push({ nom: `Matière ${u.mats.length + 1}`, coef: 1, notes: [] }); rendre(); }, 'plus', 'sm'));
    }), h('div', {}, btn('Ajouter une UE', () => { M.ues.push(ue(`UE ${M.ues.length + 1}`)); rendre(); }, 'plus', 'plein')));
    calc();
  }
  const bc = h('input', { type: 'checkbox', checked: M.compense, onchange: (e) => { M.compense = e.target.checked; calc(); } });
  fill(zone, h('div', { class: 'deux g' }, corps, h('div', { class: 'pile-v' }, bilan, h('section', { class: 'carte form' }, h('h2', { class: 'lab-h' }, 'Les règles de ta fac'), h('label', { class: 'case' }, bc, 'Les UE se compensent entre elles'), champ('Moyenne minimale par UE', nombre(M.plancher, (v) => { if (v >= 0 && v <= 20) { M.plancher = v; calc(); } }), { aide: 'En BUT, c’est 8. Laisse 0 s’il n’y en a pas.' }), h('p', { class: 'discret petit' }, 'Chaque établissement a ses règles : vérifie ton règlement des études.')))));
  rendre();
}
export function budget(zone, ctx) {
  const D = { r: [['Bourse', 0], ['Aide au logement', 0], ['Famille', 200], ['Job', 0]], d: [['Loyer', 350], ['Courses', 180], ['Transport', 30], ['Téléphone et internet', 25], ['Sorties', 50], ['Santé', 15]] };
  const mem = ctx.memoire('budget', D);
  const M = mem.v;
  const COUL = ['#6d8dff', '#ff6b5e', '#3ecf7f', '#ffd43b', '#b08cff', '#ff84c0', '#4cc3f7', '#ff9646', '#4fd6c0'];
  const out = h('div', { 'aria-live': 'polite' });
  const bar = h('div', {});
  const calc = () => {
    const S = (l) => l.reduce((s, x) => s + (Number(x[1]) || 0), 0);
    const [r, d] = [S(M.r), S(M.d)];
    const s = r - d;
    fill(out, resultat(s >= 0 ? 'Il te reste' : 'Il te manque', eur(Math.abs(s)), s >= 0 ? `par mois, soit ${eur(s / 4.33)} par semaine.` : 'par mois. Regarde tes plus grosses dépenses, et les aides juste en dessous.', s >= 0 ? 't-vert' : 't-rouge'));
    fill(bar, d ? h('div', { class: 'sup-barre', role: 'img', 'aria-label': 'Répartition des dépenses' }, M.d.map((x, i) => (x[1] > 0 ? h('i', { style: `flex:${x[1]};background:${COUL[i % 9]}`, title: `${x[0]} : ${eur(x[1])}` }) : null))) : null, h('ul', { class: 'sup-leg' }, M.d.map((x, i) => (x[1] > 0 ? h('li', {}, h('i', { style: `background:${COUL[i % 9]}` }), x[0], h('b', {}, `${Math.round((x[1] / d) * 100)} %`)) : null))));
    mem.ecrire();
  };
  const col = (k, t) => { const boite = h('div', { class: 'pile-v', style: 'gap:8px' }); const rendre = () => { fill(boite, M[k].map((x, i) => h('div', { class: 'sup-ligne' }, saisie({ value: x[0], maxlength: 40, 'aria-label': 'Nom', oninput: (e) => { x[0] = e.target.value; calc(); } }), nombre(x[1], (v) => { if (v >= 0 && v < 1e6) { x[1] = v; calc(); } }, { 'aria-label': `${x[0]} en euros` }), h('button', { class: 'ico danger', type: 'button', 'aria-label': `Retirer ${x[0]}`, onclick: () => { M[k].splice(i, 1); rendre(); calc(); } }, icon('x')))), btn('Ajouter', () => { M[k].push(['Autre', 0]); rendre(); calc(); boite.querySelectorAll('.sup-ligne input:first-child')[M[k].length - 1].select(); }, 'plus', 'sm')); }; rendre(); return carte(t, boite); };
  const ext = (t, u, d) => h('li', {}, h('a', { class: 'lien', href: u, target: '_blank', rel: 'noopener noreferrer' }, t), ` : ${d}`);
  fill(zone, h('div', { class: 'deux g' }, h('div', { class: 'duo' }, col('r', 'Ce qui rentre'), col('d', 'Ce qui sort')), h('div', { class: 'pile-v' }, out, carte('Tes dépenses', bar), carte('Les aides à vérifier', h('ul', { class: 'lab-puces pile-v' }, ext('Bourse et logement Crous', 'https://www.messervices.etudiant.gouv.fr', 'la demande se fait au printemps.'), ext('Aide au logement', 'https://www.caf.fr', 'la Caf en paie une partie.'), ext('Simulateur d’aides', 'https://www.mesdroitssociaux.gouv.fr', 'tout ce à quoi tu as droit.'))))));
  calc();
}
export function memoire(zone, ctx) {
  const mem = ctx.memoire('memoire', { titre: '', rendu: ajouter(iso(), 120), mots: 20000, ecrits: 0, faits: [], journal: [] });
  const M = mem.v;
  const ET = [['Choisir le sujet et la problématique', 0.08], ['Lire et chercher des sources', 0.25], ['Faire le plan détaillé', 0.1], ['Enquête ou terrain', 0.17], ['Rédiger le premier jet', 0.25], ['Relire avec ton directeur', 0.08], ['Mettre en page et imprimer', 0.04], ['Préparer la soutenance', 0.03]];
  const out = h('div', {});
  const rendre = () => {
    const tot = Math.max(1, ecart(iso(), M.rendu));
    let d = iso();
    const reste = Math.max(0, M.mots - M.ecrits);
    const rest = ET.reduce((s, e, i) => s + (M.faits.includes(i) ? 0 : e[1]), 0) || 1;
    fill(out, h('div', { class: 'deux g' }, carte('Ton calendrier', h('ol', { class: 'sup-etapes' }, ET.map(([n, p], i) => { const fait = M.faits.includes(i); const deb = d; if (!fait) d = ajouter(d, Math.max(1, Math.round((tot * p) / rest))); return h('li', { class: fait ? 'fait' : '' }, h('label', {}, h('input', { type: 'checkbox', checked: fait, onchange: () => { M.faits = fait ? M.faits.filter((x) => x !== i) : [...M.faits, i]; mem.ecrire(); rendre(); } }), h('span', {}, h('strong', {}, n), h('small', {}, fait ? 'Terminé' : `du ${jour(deb)} au ${jour(d > M.rendu ? M.rendu : d)}`)))); }))),
      h('div', { class: 'pile-v' }, resultat(`${pluriel(Math.max(0, ecart(iso(), M.rendu)), 'jour')} avant le rendu`, reste ? nb(Math.ceil(reste / tot), 4) : 'Fini', reste ? 'mots à écrire par jour' : 'Tu as atteint ton objectif de mots.', reste ? 't-jaune' : 't-vert'), carte('Ma rédaction', h('div', { class: 'jauge' }, h('i', { style: `width:${Math.min(100, (M.ecrits / Math.max(1, M.mots)) * 100)}%` })), h('p', { style: 'margin:10px 0' }, `${M.ecrits.toLocaleString('fr-FR')} mots sur ${M.mots.toLocaleString('fr-FR')}`), h('form', { class: 'rang', onsubmit: (e) => { e.preventDefault(); const i = e.target.querySelector('input'); const v = Number(i.value.replace(/\s/g, '')); if (!Number.isInteger(v) || v < -100000 || v > 100000 || !v) { toast('Entre un nombre de mots.', 'err'); return; } M.ecrits = Math.max(0, M.ecrits + v); mem.ecrire(); rendre(); } }, saisie({ inputmode: 'numeric', placeholder: 'Mots écrits', 'aria-label': 'Mots écrits aujourd’hui', style: 'width:160px' }), h('button', { class: 'btn plein' }, icon('plus'), 'Ajouter'))))));
  };
  const date = saisie({ type: 'date', value: M.rendu, min: iso(), onchange: () => { if (date.value) { M.rendu = date.value; mem.ecrire(); rendre(); } } });
  fill(zone, h('section', { class: 'carte', style: 'margin-bottom:16px' }, h('div', { class: 'duo trio' }, champ('Sujet', saisie({ value: M.titre, maxlength: 160, placeholder: 'Mémoire, rapport de stage, thèse…', oninput: (e) => { M.titre = e.target.value; mem.ecrire(); } })), champ('À rendre le', date), champ('Objectif de mots', nombre(M.mots, (v) => { if (v >= 100 && v <= 500000) { M.mots = Math.round(v); mem.ecrire(); rendre(); } })))), out);
  rendre();
}
export function cornell(zone, ctx) {
  const mem = ctx.memoire('cornell', { l: [] });
  const M = mem.v;
  if (!M.l.length) M.l = [{ t: 'Mon premier cours', q: '', n: '', r: '' }];
  let i = 0;
  const garder = () => mem.ecrire();
  function rendre() {
    const x = M.l[i];
    const tab = h('div', { class: 'cats' }, M.l.map((y, k) => h('button', { type: 'button', 'aria-pressed': String(k === i), onclick: () => { i = k; rendre(); } }, y.t || 'Sans titre')), h('button', { type: 'button', onclick: () => { if (M.l.length >= 60) { toast('Soixante pages au plus.'); return; } M.l.unshift({ t: 'Nouveau cours', q: '', n: '', r: '' }); i = 0; garder(); rendre(); } }, icon('plus'), 'Nouvelle page'));
    const cache = h('input', { type: 'checkbox', onchange: (e) => page.classList.toggle('cache', e.target.checked) });
    const page = h('section', { class: 'sup-cornell' }, h('div', { class: 'sup-c-titre' }, saisie({ value: x.t, maxlength: 80, 'aria-label': 'Titre du cours', oninput: (e) => { x.t = e.target.value; garder(); } })), h('div', { class: 'sup-c-q' }, h('h2', {}, 'Questions et mots-clés'), zoneTexte(x.q, (v) => { x.q = v; garder(); }, 14, 'Questions et mots-clés', 'Après le cours : une question par ligne')), h('div', { class: 'sup-c-n' }, h('h2', {}, 'Notes'), zoneTexte(x.n, (v) => { x.n = v; garder(); }, 14, 'Notes', 'Pendant le cours : des phrases courtes, une idée par ligne, en face de sa question')), h('div', { class: 'sup-c-r' }, h('h2', {}, 'Résumé'), zoneTexte(x.r, (v) => { x.r = v; garder(); }, 3, 'Résumé', 'Le soir : deux ou trois phrases, sans regarder tes notes')));
    const txt = () => `${x.t}\n\nQUESTIONS\n${x.q}\n\nNOTES\n${x.n}\n\nRÉSUMÉ\n${x.r}\n`;
    fill(zone, tab, page, h('div', { class: 'rang', style: 'margin-top:14px' }, h('label', { class: 'case' }, cache, 'Cacher mes notes pour me réciter'), btn('En fiches', () => { const q = x.q.split('\n').filter((l) => l.trim()); const n = x.n.split('\n').filter((l) => l.trim()); if (!q.length || !n.length) { toast('Écris des questions et des notes d’abord.'); return; } versFiches(ctx.user, x.t, ctx.m.id, q.map((y, k) => [y, n[k] || x.r || '…'])); }, 'layers'), btn('Télécharger', () => telecharger(`${x.t || 'cours'}.txt`, txt()), 'download'), M.l.length > 1 ? btn('Supprimer', () => { const [y] = M.l.splice(i, 1); const k = i; i = 0; garder(); rendre(); toast('Page supprimée.', 'info', { label: 'Annuler', fn: () => { M.l.splice(k, 0, y); garder(); i = k; rendre(); } }); }, 'trash') : null));
  }
  rendre();
}
export function candidatures(zone, ctx) {
  const mem = ctx.memoire('candidatures', { l: [] });
  const ETATS = ['À envoyer', 'Envoyée', 'Relancée', 'Entretien', 'Acceptée', 'Refusée'];
  const T = ['ardoise', 'bleu', 'cyan', 'orange', 'vert', 'rouge'];
  const out = h('div', {});
  const ent = saisie({ required: true, maxlength: 60, placeholder: 'Entreprise ou labo' });
  const poste = saisie({ maxlength: 80, placeholder: 'Stage de communication' });
  const rendre = () => {
    const l = mem.v.l;
    const relance = l.filter((x) => x.e === 1 && ecart(x.d, iso()) >= 10);
    fill(out, l.length ? h('div', { class: 'resumes', style: 'margin:0 0 16px' }, [[l.length, 'candidatures'], [l.filter((x) => x.e >= 1 && x.e < 4).length, 'en attente'], [l.filter((x) => x.e === 3).length, 'entretiens'], [relance.length, 'à relancer']].map(([n, t]) => h('div', { class: 'tuile resume' }, h('b', { class: 'grand num' }, n), h('p', {}, t)))) : null,
      l.length ? h('ul', { class: 'taches' }, l.map((x, i) => h('li', { class: `tache t-${T[x.e]}` }, h('div', { class: 'tache-txt' }, h('strong', {}, x.n), h('span', {}, [x.p, `${ETATS[x.e].toLowerCase()} le ${jour(x.d)}`, relance.includes(x) ? 'à relancer !' : ''].filter(Boolean).join(', '))), liste(ETATS.map((e, k) => [String(k), e]), String(x.e), { 'aria-label': `État pour ${x.n}`, style: 'width:auto', onchange: (e) => { x.e = Number(e.target.value); x.d = iso(); mem.ecrire(); rendre(); } }), h('button', { class: 'ico danger', type: 'button', 'aria-label': `Retirer ${x.n}`, onclick: () => { l.splice(i, 1); mem.ecrire(); rendre(); } }, icon('trash'))))) : h('p', { class: 'discret' }, 'Ajoute chaque candidature ici : après dix jours sans réponse, l’outil te dit de relancer.'));
  };
  const nom = saisie({ maxlength: 60, placeholder: 'Madame Martin' }); const for_ = saisie({ maxlength: 80, placeholder: 'deuxième année de BTS Communication' }); const pq = saisie({ maxlength: 160, placeholder: 'vos projets pour les associations' }); const qual = saisie({ maxlength: 160, placeholder: 'organiser un événement de 200 personnes' }); const dur = saisie({ maxlength: 60, placeholder: 'huit semaines à partir du 4 mai' });
  const let_ = h('pre', { class: 'lab-rendu', style: 'white-space:pre-wrap;font-family:var(--texte)' });
  const ecrire = () => { const a = (x) => x.value.trim() || `(${x.placeholder})`; let_.textContent = `Objet : candidature, ${poste.value.trim() || 'stage'}\n\nBonjour ${a(nom)},\n\nActuellement en ${a(for_)}, je recherche ${poste.value.trim() ? `un poste : ${poste.value.trim().toLowerCase()}` : 'un stage'} pour ${a(dur)}.\n\n${ent.value.trim() || '(Entreprise)'} m’intéresse particulièrement pour ${a(pq)}.\n\nJ’ai déjà eu l’occasion de ${a(qual)}, ce qui m’a appris à m’organiser et à travailler en équipe. Je serais heureux d’en parler avec vous.\n\nVous trouverez mon CV en pièce jointe. Je reste disponible pour un échange.\n\nCordialement,\n${ctx.user ? `${ctx.user.prenom} ${ctx.user.nom}` : '(Prénom Nom)'}`.replace('Je serais heureux d’en parler', 'J’aimerais en parler'); };
  for (const x of [ent, poste, nom, for_, pq, qual, dur]) x.addEventListener('input', ecrire);
  fill(zone, h('div', { class: 'deux' }, h('div', { class: 'pile-v' }, h('form', { class: 'carte form', onsubmit: (e) => { e.preventDefault(); if (!ent.value.trim()) return; mem.v.l.unshift({ n: ent.value.trim(), p: poste.value.trim(), e: 0, d: iso() }); mem.v.l = mem.v.l.slice(0, 100); mem.ecrire(); rendre(); toast('Candidature ajoutée.', 'ok'); } }, h('h2', { class: 'lab-h' }, 'Nouvelle candidature'), h('div', { class: 'duo' }, champ('Où', ent), champ('Poste', poste)), h('div', { class: 'duo' }, champ('À qui', nom), champ('Je suis en', for_)), champ('Ce qui me plaît chez eux', pq), champ('Ce que j’ai déjà fait', qual), champ('Quand', dur), h('button', { class: 'btn plein' }, icon('plus'), 'Suivre cette candidature')), carte('Mes candidatures', out)), carte('Le mail, prêt à envoyer', let_, h('div', { class: 'rang', style: 'margin-top:12px' }, btn('Copier', () => copier(let_.textContent), 'copy', 'plein')), h('p', { class: 'discret petit', style: 'margin-top:10px' }, 'Change au moins une phrase à chaque envoi : un mail personnel a bien plus de chances.'))));
  rendre();
  ecrire();
}

// ═══ Maths du supérieur ═══
export function matrices(zone) {
  let n = 3;
  let val = { A: [['2', '1', '0'], ['1', '3', '1'], ['0', '1', '2']], B: [['1', '0', '0'], ['0', '1', '0'], ['0', '0', '1']] };
  const out = h('div', { 'aria-live': 'polite' });
  const grilles = h('div', { class: 'duo' });
  const g = (k) => h('div', {}, h('h2', { class: 'lab-h' }, `Matrice ${k}`), h('div', { class: 'sup-matrice', style: `grid-template-columns:repeat(${n},1fr)` }, Array.from({ length: n * n }, (_, i) => saisie({ value: val[k][Math.floor(i / n)]?.[i % n] ?? '0', 'aria-label': `${k} ligne ${Math.floor(i / n) + 1} colonne ${(i % n) + 1}`, inputmode: 'text', maxlength: 8, oninput: (e) => { val[k][Math.floor(i / n)][i % n] = e.target.value; calc(); } }))));
  const montre = (m) => h('div', { class: 'sup-matrice lue', style: `grid-template-columns:repeat(${m[0].length},auto)` }, m.flat().map((x) => h('span', {}, L.ecrire(x))));
  const rendre = () => { for (const k of 'AB') val[k] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_x, j) => val[k][i]?.[j] ?? (i === j && k === 'B' ? '1' : '0'))); fill(grilles, g('A'), g('B')); calc(); };
  function calc() {
    const [A, B] = ['A', 'B'].map((k) => val[k].map((l) => l.map(L.fraction)));
    if ([...A.flat(), ...B.flat()].includes(null)) { fill(out, h('p', { class: 'alerte' }, icon('info'), h('span', {}, 'Écris des nombres entiers, décimaux ou des fractions comme 1/2.'))); return; }
    try {
      const inv = L.inverse(A);
      const sy = L.systeme(A, B.map((l) => l[0]));
      fill(out, h('div', { class: 'sup-resultats' }, resultat('Déterminant de A', L.ecrire(L.determinant(A)), inv ? 'Pas nul : A est inversible.' : 'Nul : A n’est pas inversible.', 't-bleu'), carte('Rang de A', h('p', { class: 'grand-nombre' }, L.rang(A))), carte('A × B', montre(L.produit(A, B))), carte('A + B', montre(L.somme(A, B))), inv ? carte('Inverse de A', montre(inv)) : null, carte('Transposée de A', montre(L.transposee(A))), carte('Échelonnée réduite', montre(L.gauss(A).m)),
        carte('Système A X = 1re colonne de B', h('p', {}, sy.type === 'unique' ? `Une seule solution : ${sy.x.map((x, i) => `x${'₁₂₃₄'[i]} = ${L.ecrire(x)}`).join(', ')}` : sy.type === 'aucune' ? 'Aucune solution.' : `Une infinité de solutions, ${pluriel(sy.libres, 'inconnue libre', 'inconnues libres')}.`))));
    } catch (e) { fill(out, h('p', { class: 'alerte err' }, icon('warn'), h('span', {}, e.message))); }
  }
  fill(zone, h('div', { class: 'carte form', style: 'margin-bottom:16px' }, choix([['2', '2 × 2'], ['3', '3 × 3'], ['4', '4 × 4']], '3', (v) => { n = Number(v); rendre(); }, 'Taille'), grilles), out);
  rendre();
}
export function integrales(zone) {
  let src = 'x^2'; let a = 0; let b = 2; let n = 8; let mode = 'milieu';
  const out = h('div', { 'aria-live': 'polite' });
  let fn = null;
  const ev = (x) => { try { const y = fn({ x }); return typeof y === 'number' && Number.isFinite(y) ? y : NaN; } catch { return NaN; } };
  const exact = () => { const k = 2000; const hh = (b - a) / k; let s = ev(a) + ev(b); for (let i = 1; i < k; i++) s += (i % 2 ? 4 : 2) * ev(a + i * hh); return (s * hh) / 3; };
  const riemann = () => { const p = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += mode === 'trapeze' ? ((ev(a + i * p) + ev(a + (i + 1) * p)) / 2) * p : ev(a + (i + (mode === 'gauche' ? 0 : mode === 'droite' ? 1 : 0.5)) * p) * p; return s; };
  const t = toile((x, W, H, c) => {
    if (!fn || !(b > a)) return;
    const m = (b - a) * 0.25; const x0 = a - m; const x1 = b + m;
    const ys = Array.from({ length: 200 }, (_, i) => ev(x0 + ((x1 - x0) * i) / 199)).filter(Number.isFinite);
    if (!ys.length) return;
    let y0 = Math.max(-1e6, Math.min(0, ...ys)); let y1 = Math.min(1e6, Math.max(0, ...ys)); const e = (y1 - y0) * 0.12 || 1; y0 -= e; y1 += e;
    const R = repere(x, W, H, c, { x0, x1, y0, y1, nx: 'x' });
    const X = R?.X || R?.px || ((v) => 44 + ((v - x0) / (x1 - x0)) * (W - 60)); const Y = R?.Y || R?.py || ((v) => H - 44 - ((v - y0) / (y1 - y0)) * (H - 60));
    const p = (b - a) / n;
    x.setLineDash([]);
    for (let i = 0; i < n; i++) { const g = a + i * p; const v = ev(g + (mode === 'gauche' ? 0 : mode === 'droite' ? p : p / 2)); if (!Number.isFinite(v)) continue; x.fillStyle = 'rgba(109,141,255,.4)'; x.strokeStyle = '#6d8dff'; x.lineWidth = 1.5; x.beginPath(); if (mode === 'trapeze') { x.moveTo(X(g), Y(0)); x.lineTo(X(g), Y(ev(g))); x.lineTo(X(g + p), Y(ev(g + p))); x.lineTo(X(g + p), Y(0)); } else x.rect(X(g), Math.min(Y(v), Y(0)), X(g + p) - X(g), Math.abs(Y(v) - Y(0))); x.fill(); x.stroke(); }
    let pts = []; for (let i = 0; i <= 400; i++) { const v = x0 + ((x1 - x0) * i) / 400; const y = ev(v); if (Number.isFinite(y) && Math.abs(y) < 1e7) pts.push([X(v), Y(y)]); else { if (pts.length > 1) trait(x, '#ffd43b', 3.5, pts); pts = []; } }
    if (pts.length > 1) trait(x, '#ffd43b', 3.5, pts);
  }, { hauteur: 440, label: 'Aire sous la courbe' });
  function calc() {
    try { fn = compiler(src, { variables: ['x'] }); if (!Number.isFinite(ev((a + b) / 2)) && !Number.isFinite(ev(a + 0.37 * (b - a)))) throw new Error('La fonction n’existe pas sur cet intervalle.'); if (!(b > a)) throw new Error('La borne b doit être plus grande que a.'); } catch (e) { fill(out, h('p', { class: 'alerte err' }, icon('warn'), h('span', {}, e.message))); return; }
    const I = exact(); const r = riemann();
    fill(out, Number.isFinite(I) ? resultat(`Intégrale de ${f2(a)} à ${f2(b)}`, nb(Math.abs(I) < 1e-12 ? 0 : I, 6), `Avec ${n} morceaux, on trouve ${nb(Math.abs(r) < 1e-12 ? 0 : r, 6)}. Valeur moyenne de f : ${nb(Math.abs(I) < 1e-12 ? 0 : I / (b - a), 5)}.`, 't-jaune') : h('p', { class: 'alerte' }, icon('info'), h('span', {}, 'La fonction n’est pas définie partout sur cet intervalle.')));
    t.redessine();
  }
  const i = saisie({ value: src, maxlength: 100, style: 'font-family:var(--code)', oninput: (e) => { src = e.target.value; calc(); } });
  fill(zone, h('div', { class: 'deux g' }, h('div', { class: 'carte' }, t.el), h('div', { class: 'pile-v' }, out, h('div', { class: 'carte form' }, champ('f(x) =', i), h('div', { class: 'duo' }, champ('De a =', nombre(a, (v) => { a = v; calc(); })), champ('à b =', nombre(b, (v) => { b = v; calc(); }))), curseur('Nombre de morceaux', { min: 1, max: 100, val: n }, (v) => { n = v; calc(); }), champ('Méthode', liste([['milieu', 'Point milieu'], ['gauche', 'Rectangles à gauche'], ['droite', 'Rectangles à droite'], ['trapeze', 'Trapèzes']], mode, { onchange: (e) => { mode = e.target.value; calc(); } }))))));
  calc();
}
const LOIS = { normale: ['Normale', [['m', 'Moyenne μ', 0], ['s', 'Écart-type σ', 1]]], student: ['Student', [['n', 'Degrés de liberté', 10]]], khi2: ['Khi-deux', [['n', 'Degrés de liberté', 4]]], expo: ['Exponentielle', [['l', 'λ', 0.5]]], poisson: ['Poisson', [['l', 'λ', 4]]] };
export function lois(zone) {
  let k = 'normale'; let P = {}; let a = -1; let b = 1;
  const out = h('div', { 'aria-live': 'polite' }); const form = h('div', { class: 'carte form' });
  const F = () => ({ normale: (x) => L.normale(x, P.m, P.s), student: (x) => L.student(x, P.n), khi2: (x) => L.khi2(x, P.n), expo: (x) => (x < 0 ? 0 : 1 - Math.exp(-P.l * x)), poisson: (x) => { let s = 0; for (let i = 0; i <= Math.floor(x); i++) s += L.poisson(i, P.l); return Math.min(1, s); } }[k]);
  const dens = (x) => { if (k === 'poisson') return x < 0 ? 0 : L.poisson(x, P.l); const e = k === 'normale' ? P.s * 1e-3 : 1e-3; const f = F(); return Math.max(0, (f(x + e) - f(x - e)) / (2 * e)); };
  const vue = () => (k === 'normale' ? [P.m - 4 * P.s, P.m + 4 * P.s] : k === 'student' ? [-5, 5] : k === 'khi2' ? [0, P.n + 4 * Math.sqrt(2 * P.n)] : k === 'expo' ? [0, 6 / P.l] : [0, Math.ceil(P.l + 4 * Math.sqrt(P.l) + 2)]);
  const ok = () => P.s !== 0 && Object.entries(P).every(([q, v]) => Number.isFinite(v) && (q === 'm' || v > 0)) && (P.n === undefined || P.n <= 500) && (P.l === undefined || P.l <= 200);
  const t = toile((x, W, H) => {
    if (!ok()) return;
    const [x0, x1] = vue(); const N = 300; const X = (v) => 20 + ((v - x0) / (x1 - x0)) * (W - 40);
    const st = getComputedStyle(document.documentElement); const enc = st.getPropertyValue('--encre').trim();
    x.setLineDash([]);
    if (k === 'poisson') { const my = Math.max(...Array.from({ length: x1 + 1 }, (_, i) => dens(i))); const l = (W - 40) / (x1 + 1); for (let i = 0; i <= x1; i++) { const hh = (dens(i) / my) * (H - 80); x.fillStyle = i >= a && i <= b ? '#ffb01f' : '#6d8dff'; x.beginPath(); x.roundRect(20 + i * l + 2, H - 40 - hh, Math.max(1, l - 4), hh, 4); x.fill(); if (l > 22 || i % 5 === 0) { x.font = '600 13px sans-serif'; ecrit(x, enc, String(i), 20 + i * l + l / 2, H - 18, 'center'); } } return; }
    const pts = Array.from({ length: N + 1 }, (_, i) => { const v = x0 + ((x1 - x0) * i) / N; return [v, dens(v)]; }); const my = Math.max(...pts.map((p) => p[1]).filter((v) => v < 5)) || 1; const Y = (v) => H - 40 - Math.min(1.05, v / my) * (H - 80);
    x.fillStyle = 'rgba(255,176,31,.75)'; x.beginPath(); const z = pts.filter((p) => p[0] >= a && p[0] <= b); if (z.length) { x.moveTo(X(z[0][0]), H - 40); for (const p of z) x.lineTo(X(p[0]), Y(p[1])); x.lineTo(X(z.at(-1)[0]), H - 40); x.fill(); }
    trait(x, '#6d8dff', 4, pts.map((p) => [X(p[0]), Y(p[1])])); trait(x, enc, 1.5, [[20, H - 40], [W - 20, H - 40]]);
    x.font = '600 14px sans-serif'; for (let i = 0; i <= 8; i++) { const v = x0 + ((x1 - x0) * i) / 8; ecrit(x, enc, nb(v, 3), X(v), H - 16, 'center'); }
  }, { hauteur: 420, label: 'Loi de probabilité' });
  const calc = () => { if (!ok()) { fill(out, h('p', { class: 'alerte' }, icon('info'), h('span', {}, 'Vérifie les paramètres : ils doivent être positifs.'))); return; } const f = F(); const p = Math.max(0, k === 'poisson' ? f(b) - (a > 0 ? f(Math.ceil(a) - 1) : 0) : f(b) - f(a)); fill(out, resultat(`P(${f2(a)} ≤ X ≤ ${f2(b)})`, a > b ? '–' : `${nb(p * 100, 5)} %`, a > b ? 'La borne basse doit être plus petite.' : `P(X ≤ ${f2(b)}) = ${nb(f(b), 5)}. P(X > ${f2(b)}) = ${nb(1 - f(b), 5)}.`, 't-orange')); t.redessine(); };
  const choisir = (v) => { k = v; P = Object.fromEntries(LOIS[k][1].map(([q, , d]) => [q, d])); const [x0, x1] = vue(); [a, b] = k === 'normale' || k === 'student' ? [-1.96, 1.96] : [Math.round(x0), Math.round((x0 + x1) / 3)]; fill(form, h('div', { class: 'duo' }, LOIS[k][1].map(([q, n]) => champ(n, nombre(P[q], (w) => { P[q] = w; calc(); })))), h('div', { class: 'duo' }, champ('De', nombre(a, (w) => { a = w; calc(); })), champ('À', nombre(b, (w) => { b = w; calc(); })))); calc(); };
  fill(zone, h('div', { class: 'rang', style: 'margin-bottom:16px' }, choix(Object.entries(LOIS).map(([q, v]) => [q, v[0]]), k, choisir, 'Loi')), h('div', { class: 'deux g' }, h('div', { class: 'carte' }, t.el), h('div', { class: 'pile-v' }, out, form)));
  choisir(k);
}
export function hypotheses(zone) {
  let k = 't';
  const out = h('div', { 'aria-live': 'polite' }); const form = h('div', { class: 'carte form' });
  const V = { t: ['12 14 11 15 13 16', '10 9 12 11 8 10'], r: ['1 2 3 4 5 6', '2,1 3,9 6,2 7,8 10,1 12,2'], c: '20 30\n25 15', ic: '12 14 11 15 13 16' };
  const verdict = (p) => (p < 0.05 ? `p = ${p < 0.0001 ? 'moins de 0,0001' : nb(p, 3)} : c’est significatif au seuil de 5 %.` : `p = ${nb(p, 3)} : pas significatif au seuil de 5 %.`);
  function calc() {
    try {
      if (k === 't') { const [a, b] = V.t.map(serie); if (a.length < 2 || b.length < 2) throw new Error('Il faut au moins deux valeurs par groupe.'); const r = L.tTest(a, b); if (!Number.isFinite(r.t)) throw new Error('Les deux groupes n’ont aucune variation.'); fill(out, resultat('Test de Student (Welch)', `t = ${nb(r.t, 4)}`, verdict(r.p), r.p < 0.05 ? 't-vert' : 't-orange'), carte('Le détail', h('p', {}, `Moyennes : ${f2(L.moy(a))} et ${f2(L.moy(b))}. Degrés de liberté : ${nb(r.ddl, 4)}.`), h('p', { style: 'margin-top:8px' }, r.p < 0.05 ? 'La différence entre les deux groupes a peu de chances d’être due au hasard.' : 'On ne peut pas conclure à une vraie différence entre les deux groupes.'))); } else if (k === 'c') { const T = V.c.trim().split('\n').map(serie).filter((l) => l.length); if (T.length < 2 || T[0].length < 2 || T.some((l) => l.length !== T[0].length || l.some((x) => x < 0))) throw new Error('Écris un tableau d’effectifs : au moins deux lignes et deux colonnes.'); const r = L.khi2Test(T); if (!Number.isFinite(r.x)) throw new Error('Le tableau est vide.'); fill(out, resultat('Khi-deux d’indépendance', nb(r.x, 5), verdict(r.p), r.p < 0.05 ? 't-vert' : 't-orange'), carte('Le détail', h('p', {}, `Degrés de liberté : ${r.ddl}. ${r.p < 0.05 ? 'Les deux variables sont liées.' : 'On ne peut pas dire que les variables sont liées.'}`), r.mini < 5 ? h('p', { class: 'alerte', style: 'margin-top:10px' }, icon('info'), h('span', {}, 'Un effectif attendu est inférieur à 5 : le test est peu fiable.')) : null)); } else if (k === 'r') { const [a, b] = V.r.map(serie); if (a.length !== b.length || a.length < 3) throw new Error('Il faut deux séries de même longueur, au moins trois valeurs.'); const r = L.correlation(a, b); if (!Number.isFinite(r.r)) throw new Error('Une des séries ne varie pas.'); fill(out, resultat('Corrélation de Pearson', `r = ${nb(r.r, 4)}`, verdict(r.p), r.p < 0.05 ? 't-vert' : 't-orange'), carte('Droite de régression', h('p', { class: 'grand-nombre', style: 'font-size:1.6rem' }, `y = ${nb(r.pente, 4)} x ${r.ord < 0 ? '−' : '+'} ${nb(Math.abs(r.ord), 4)}`), h('p', { style: 'margin-top:8px' }, `R² = ${nb(r.r ** 2, 4)} : ${Math.round(r.r ** 2 * 100)} % de la variation de y est expliquée par x. Attention, corrélation n’est pas causalité.`))); } else { const a = serie(V.ic); if (a.length < 2) throw new Error('Il faut au moins deux valeurs.'); const m = L.moy(a); const e = L.qStudent(0.975, a.length - 1) * Math.sqrt(L.varE(a) / a.length); fill(out, resultat('Intervalle de confiance à 95 %', `${f2(m - e)} à ${f2(m + e)}`, `Moyenne ${f2(m)}, écart-type ${f2(Math.sqrt(L.varE(a)))}, ${a.length} valeurs.`, 't-bleu')); }
    } catch (e) { fill(out, h('p', { class: 'alerte' }, icon('info'), h('span', {}, e.message))); }
  }
  const rendre = () => { fill(form, k === 't' ? [['Groupe 1', 0], ['Groupe 2', 1]].map(([n, i]) => champ(n, zoneTexte(V.t[i], (v) => { V.t[i] = v; calc(); }, 3, n))) : k === 'r' ? [['Série x', 0], ['Série y', 1]].map(([n, i]) => champ(n, zoneTexte(V.r[i], (v) => { V.r[i] = v; calc(); }, 3, n))) : k === 'c' ? champ('Le tableau d’effectifs', zoneTexte(V.c, (v) => { V.c = v; calc(); }, 5, 'Tableau'), { aide: 'Une ligne par rangée, les nombres séparés par un espace.' }) : champ('Les valeurs', zoneTexte(V.ic, (v) => { V.ic = v; calc(); }, 4, 'Valeurs')), h('p', { class: 'discret petit' }, 'Colle directement une colonne de ton tableur.')); calc(); };
  const Q = [['t', 'Comparer deux moyennes'], ['c', 'Lier deux catégories'], ['r', 'Lier deux mesures'], ['ic', 'Estimer une moyenne']];
  fill(zone, h('div', { style: 'margin-bottom:16px' }, choix(Q, k, (v) => { k = v; rendre(); }, 'Test')), h('div', { class: 'deux' }, form, h('div', { class: 'pile-v' }, out)));
  rendre();
}

// ═══ Droit ═══
export function arret(zone, ctx) {
  const CH = { arret: ['Fiche d’arrêt', [['Juridiction et date', 'Cass. civ. 1re, 12 janvier 2022, n° 20-12.345', 1], ['Les faits', 'Qui, quoi, quand. Remplace les noms par des qualités : l’acheteur, le vendeur…', 4], ['La procédure', 'Qui demande quoi, première instance, appel, pourvoi', 3], ['Les prétentions des parties', 'Ce que soutient chacun, et ce qu’a dit la cour d’appel', 3], ['Le problème de droit', 'Une question générale, sans les noms ni les faits précis', 2], ['La solution', 'Ce que décide la juridiction et sur quel texte : cassation ou rejet', 3], ['La portée', 'Revirement, confirmation, arrêt d’espèce ?', 3]]], cas: ['Cas pratique', [['Les faits utiles', 'Résume avec des termes juridiques', 4], ['Le problème de droit', 'La question à résoudre', 2], ['La majeure', 'La règle : texte, conditions, jurisprudence', 5], ['La mineure', 'Application aux faits, condition par condition', 5], ['La conclusion', 'La réponse au problème', 2]]], com: ['Commentaire d’arrêt', [['Accroche', 'L’importance du thème', 2], ['Faits et procédure', 'En quelques phrases', 4], ['Problème et solution', 'La question, puis la réponse des juges', 3], ['I. Titre de la première partie', 'Une idée avec un adjectif qui qualifie : le sens de la décision', 1], ['A. et B.', 'Explique la solution', 4], ['II. Titre de la deuxième partie', 'La valeur et la portée', 1], ['A. et B. ', 'Critique, évolution, conséquences', 4]]] };
  const mem = ctx.memoire('arret', { k: 'arret', t: {} });
  const M = mem.v;
  if (!CH[M.k]) M.k = 'arret';
  function rendre() {
    const [nom, l] = CH[M.k];
    M.t[M.k] ||= {};
    const T = M.t[M.k];
    const plein = () => l.filter(([n]) => T[n]?.trim()).length;
    const j = h('i', {}); const maj = () => { j.style.width = `${(plein() / l.length) * 100}%`; };
    const txt = () => l.map(([n]) => `${n.trim().toUpperCase()}\n${T[n] || ''}\n`).join('\n');
    fill(zone, h('div', { style: 'margin-bottom:16px' }, choix(Object.entries(CH).map(([k, v]) => [k, v[0]]), M.k, (v) => { M.k = v; mem.ecrire(); rendre(); }, 'Exercice')), h('div', { class: 'deux g' }, h('section', { class: 'carte form' }, h('div', { class: 'jauge' }, j), l.map(([n, p, r]) => champ(n, zoneTexte(T[n], (v) => { T[n] = v; mem.ecrire(); maj(); }, r, n, p)))), h('div', { class: 'pile-v' }, carte(nom, h('div', { class: 'rang' }, btn('Copier', () => copier(txt()), 'copy', 'plein'), btn('Télécharger', () => telecharger(`${nom}.txt`, txt()), 'download'), btn('Vider', () => { const av = { ...T }; M.t[M.k] = {}; mem.ecrire(); rendre(); toast('Vidé.', 'info', { label: 'Annuler', fn: () => { M.t[M.k] = av; mem.ecrire(); rendre(); } }); }, 'trash'))), carte('Les réflexes', h('ul', { class: 'lab-puces pile-v' }, (M.k === 'arret' ? ['Le demandeur au pourvoi est celui qui a perdu en appel.', 'Cassation : la Cour annule. Rejet : elle confirme.', 'La règle de droit se trouve souvent dans le premier paragraphe ou le visa.', 'Pas de plan ni de critique dans une fiche d’arrêt.'] : M.k === 'cas' ? ['Un syllogisme par problème : règle, application, conclusion.', 'Cite toujours l’article ou l’arrêt.', 'Si un fait manque, envisage les deux hypothèses.', 'Ne conclus jamais sans avoir vérifié chaque condition.'] : ['Deux parties, deux sous-parties, avec des titres sans verbe conjugué.', 'Pas de conclusion : le II.B en fait office.', 'Pars toujours des mots de l’arrêt.', 'I : le sens. II : la valeur et la portée.']).map((x) => h('li', {}, x)))))));
    maj();
  }
  rendre();
}
export function juridictions(zone) {
  const A = { q: 'Le litige oppose…', r: [['Des personnes ou des entreprises entre elles', { q: 'C’est à propos de…', r: [['Un contrat de travail', ['Conseil de prud’hommes', 'Appel devant la chambre sociale de la cour d’appel, puis Cour de cassation.']], ['Une affaire entre commerçants', ['Tribunal de commerce', 'Dans certaines villes, il s’appelle tribunal des activités économiques. Appel devant la cour d’appel.']], ['Une famille : divorce, garde, pension', ['Juge aux affaires familiales', 'Il siège au tribunal judiciaire. Appel devant la cour d’appel.']], ['Un loyer ou un logement', ['Juge des contentieux de la protection', 'Au tribunal judiciaire ou au tribunal de proximité.']], ['Un mineur en danger', ['Juge des enfants', 'Au tribunal judiciaire.']], ['Autre chose : dette, voisinage, accident', ['Tribunal judiciaire', 'Chambre de proximité jusqu’à 10 000 euros. Pas d’appel jusqu’à 5 000 euros.']]] }], ['Une personne et l’administration', { q: 'Qui a pris la décision ?', r: [['Une mairie, un préfet, une université', ['Tribunal administratif', 'Appel devant la cour administrative d’appel, puis Conseil d’État. Délai : deux mois en général.']], ['Un ministre ou le gouvernement, par un décret', ['Conseil d’État', 'Il juge en premier et dernier ressort.']], ['Une loi qui violerait la Constitution', ['Conseil constitutionnel', 'Par une question prioritaire de constitutionnalité, posée pendant un procès.']]] }], ['La société et l’auteur d’une infraction', { q: 'L’infraction est…', r: [['Une contravention', ['Tribunal de police', 'Amende de 1 500 euros au plus, 3 000 en cas de récidive.']], ['Un délit, comme un vol', ['Tribunal correctionnel', 'Prison jusqu’à dix ans. Appel devant la chambre des appels correctionnels.']], ['Un crime puni de 15 ou 20 ans', ['Cour criminelle départementale', 'Cinq juges, sans jurés. Appel devant la cour d’assises.']], ['Un crime puni de plus de 20 ans', ['Cour d’assises', 'Trois juges et six jurés. Appel devant une autre cour d’assises.']], ['Un crime contre l’humanité', ['Cour pénale internationale', 'À La Haye, si l’État ne peut ou ne veut pas juger.']]] }], ['Deux États', ['Cour internationale de justice', 'À La Haye. Les États doivent accepter sa compétence.']], ['Une personne et un État qui viole ses droits', ['Cour européenne des droits de l’homme', 'À Strasbourg, après avoir épuisé tous les recours en France.']]] };
  const NORMES = [['Constitution et bloc de constitutionnalité', 'Contrôlé par le Conseil constitutionnel'], ['Traités et droit de l’Union européenne', 'Supérieurs aux lois : article 55'], ['Lois organiques et ordinaires', 'Votées par le Parlement : article 34'], ['Règlements : décrets et arrêtés', 'Gouvernement, préfets, maires'], ['Contrats et actes privés', 'Ils lient ceux qui les signent']];
  const boite = h('div', { class: 'sup-arbre' });
  const aller = (n, ch) => {
    if (Array.isArray(n)) fill(boite, h('section', { class: 'tuile aplat t-violet lab-res' }, h('h2', {}, 'Il faut saisir'), h('p', { class: 'grand-nombre', style: 'font-size:clamp(1.8rem,1rem + 3vw,3.4rem)' }, n[0]), h('p', {}, n[1])), h('p', { class: 'discret' }, ch.join(' › ')), btn('Recommencer', () => aller(A, []), 'reset', 'plein'));
    else fill(boite, h('h2', { class: 'lab-h' }, n.q), h('div', { class: 'st-liste sup-choix' }, n.r.map(([t, s]) => h('button', { type: 'button', onclick: () => aller(s, [...ch, t]) }, t, icon('right')))), ch.length ? btn('Recommencer', () => aller(A, []), 'reset', 'sm') : null);
  };
  fill(zone, h('div', { class: 'deux g' }, h('section', { class: 'carte' }, boite), carte('La hiérarchie des normes', h('ol', { class: 'sup-pyramide' }, NORMES.map(([t, d], i) => h('li', { style: `--w:${48 + i * 13}%` }, h('strong', {}, t), h('span', {}, d)))))));
  aller(A, []);
}
const mots = (items, nom, question) => (zone, ctx) => apprendre(zone, ctx, { items, nom, question });
export const motsdroit = mots(DROIT, 'Vocabulaire juridique', 'Quel est ce terme ?');
export const motsante = mots(MEDECINE, 'Vocabulaire médical', 'Quel est ce terme ?');
export const motsges = mots(GESTION, 'Vocabulaire de gestion', 'Quel est ce terme ?');
export const motspsy = mots(PSYCHO, 'Psychologie et sociologie', 'Quelle est cette notion ?');
export const motsinfo = mots(INFO, 'Vocabulaire informatique', 'Quel est ce terme ?');
export const motsgenie = mots(GENIE, 'Vocabulaire de l’ingénieur', 'Quel est ce terme ?');

// ═══ Santé ═══
export function medical(zone) {
  const out = h('div', { 'aria-live': 'polite' });
  const D = { PREFIXES, RACINES, SUFFIXES };
  const lireMot = () => { const l = i.value.trim().length > 2 ? L.decouper(i.value, D) : []; fill(out, l.length ? [h('div', { class: 'sup-mots' }, l.map(([m, s]) => h('div', { class: 'tuile aplat t-rouge' }, h('b', {}, m), h('span', {}, s)))), h('p', { class: 'discret', style: 'margin-top:10px' }, 'Lis de droite à gauche : le suffixe d’abord, puis les racines.')] : h('p', { class: 'discret' }, 'Je ne reconnais pas de morceau dans ce mot.')); };
  const i = saisie({ value: 'hépatomégalie', maxlength: 60, style: 'font-size:1.5rem;font-weight:700', 'aria-label': 'Mot médical', oninput: lireMot });
  const q = h('div', {});
  fill(zone, carte('Décode un mot', i, h('div', { class: 'cats', style: 'margin:12px 0' }, MOTS_MED.map((m) => h('button', { type: 'button', onclick: () => { i.value = m; lireMot(); } }, m))), out), h('div', { class: 'deux', style: 'margin-top:16px' }, carte('Teste-toi', q), carte('Les racines', h('div', { class: 'lab-defile', style: 'max-height:420px;overflow:auto' }, tableau(['Morceau', 'Sens'], [...Object.entries(PREFIXES).map(([a, b]) => [`${a}-`, b]), ...Object.entries(RACINES).filter(([, b]) => b).map(([a, b]) => [`${a}(o)-`, b]), ...Object.entries(SUFFIXES).map(([a, b]) => [`-${a}`, b])])))));
  const T = [...Object.entries(RACINES).filter(([, b]) => b).map(([a, b]) => [`${a}(o)-`, b, 'r']), ...Object.entries(SUFFIXES).map(([a, b]) => [`-${a}`, b, 's']), ...Object.entries(PREFIXES).map(([a, b]) => [`${a}-`, b, 'p'])];
  quiz(q, () => { const b = pris(T); return { q: `Que veut dire « ${b[0]} » ?`, bon: b[1], reps: [b[1], ...melanger([...new Set(T.filter((x) => x[2] === b[2] && x[1] !== b[1]).map((x) => x[1]))]).slice(0, 3)] }; });
  lireMot();
}
export function doses(zone) {
  const CAL = {
    dose: ['Dose à prélever', [['Dose prescrite (mg)', 75], ['Dans l’ampoule (mg)', 100], ['Volume de l’ampoule (mL)', 2]], (p, a, v) => [`${nb((p / a) * v, 4)} mL`, `${nb(p, 5)} ÷ ${nb(a, 5)} × ${nb(v, 5)}`, p > a ? `Il faudra plus d’une ampoule.` : '']],
    debit: ['Débit de perfusion', [['Volume (mL)', 500], ['Durée (heures)', 4], ['Gouttes par mL', 20]], (v, d, g) => [`${Math.round((v * g) / (d * 60))} gouttes/min`, `${nb(v, 5)} × ${nb(g, 4)} ÷ (${nb(d, 4)} × 60)`, `Soit ${nb(v / d, 4)} mL par heure.`]],
    poids: ['Dose selon le poids', [['Dose (mg/kg/jour)', 60], ['Poids (kg)', 18], ['Nombre de prises par jour', 4]], (d, p, n) => [`${nb((d * p) / n, 5)} mg par prise`, `${nb(d, 4)} × ${nb(p, 4)} ÷ ${nb(n, 3)}`, `Soit ${nb(d * p, 5)} mg par jour.`]],
    dilution: ['Dilution', [['Concentration de départ (mg/mL)', 10], ['Concentration voulue (mg/mL)', 2], ['Volume final (mL)', 50]], (a, b, v) => (b > a ? ['Impossible', 'On ne peut pas concentrer en diluant.', ''] : [`${nb((b * v) / a, 4)} mL de produit`, `${nb(b, 4)} × ${nb(v, 4)} ÷ ${nb(a, 4)}`, `Complète avec ${nb(v - (b * v) / a, 4)} mL de solvant.`])],
    imc: ['IMC', [['Poids (kg)', 65], ['Taille (cm)', 170]], (p, t) => { const i = p / (t / 100) ** 2; return [nb(i, 3), 'poids ÷ taille²', 'Pour un adulte, de 18,5 à 25 : corpulence normale.']; }],
  };
  let k = 'dose';
  const boite = h('div', { class: 'deux' });
  const rendre = () => { const [t, c, f] = CAL[k]; const v = c.map((x) => x[1]); const out = h('div', { 'aria-live': 'polite' }); const calc = () => { if (v.some((x) => !(x > 0))) { fill(out, h('p', { class: 'alerte' }, icon('info'), h('span', {}, 'Entre des nombres positifs.'))); return; } const [a, b, d] = f(...v); fill(out, resultat(t, a, d || b, 't-rouge'), d ? h('p', { class: 'discret', style: 'margin-top:10px' }, `Calcul : ${b}`) : null); }; fill(boite, h('div', { class: 'carte form' }, c.map(([n], i) => champ(n, nombre(v[i], (x) => { v[i] = x; calc(); }))), h('p', { class: 'alerte' }, icon('warn'), h('span', {}, 'Pour t’entraîner seulement. En stage, un calcul de dose se vérifie toujours à deux.'))), out); calc(); };
  fill(zone, h('div', { style: 'margin-bottom:16px' }, choix(Object.entries(CAL).map(([q, x]) => [q, x[0]]), k, (v) => { k = v; rendre(); }, 'Calcul')), boite);
  rendre();
}

// ═══ Gestion ═══
export function compta(zone, ctx) {
  const mem = ctx.memoire('compta', { v: 12000, d: 5, m: 12, mode: 'lineaire', a: { Immobilisations: 50000, Stocks: 8000, 'Créances clients': 12000, Trésorerie: 5000 }, p: { Capital: 30000, Résultat: 7000, Emprunts: 25000, 'Dettes fournisseurs': 13000 } });
  const M = mem.v;
  let k = 'bilan';
  const boite = h('div', {});
  const som = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  function bilan() {
    const out = h('div', { 'aria-live': 'polite' }); const gr = h('div', { class: 'sup-bilan' });
    const calc = () => {
      const [a, p] = [som(M.a), som(M.p)]; const e = a - p; const ok = Math.abs(e) < 0.5;
      const fr = M.p.Capital + M.p.Résultat + M.p.Emprunts - M.a.Immobilisations; const bfr = M.a.Stocks + M.a['Créances clients'] - M.p['Dettes fournisseurs'];
      fill(out, resultat(ok ? 'Bilan équilibré' : 'Bilan déséquilibré', eur(a), ok ? 'L’actif est égal au passif.' : `Il manque ${eur(Math.abs(e))} ${e > 0 ? 'au passif' : 'à l’actif'}.`, ok ? 't-vert' : 't-rouge'), carte('L’analyse', tableau(['Indicateur', 'Valeur'], [['Fonds de roulement', eur(fr)], ['Besoin en fonds de roulement', eur(bfr)], ['Trésorerie nette', eur(fr - bfr)], ['Autonomie financière', `${nb(((M.p.Capital + M.p.Résultat) / (p || 1)) * 100, 3)} %`]]), h('p', { class: 'discret', style: 'margin-top:10px' }, fr - bfr >= 0 ? 'La trésorerie est positive : l’entreprise respire.' : 'La trésorerie est négative : il faut du découvert ou de l’argent frais.')));
      const mx = Math.max(a, p) || 1; const C = ['#6d8dff', '#4cc3f7', '#4fd6c0', '#ffd43b']; const D = ['#3ecf7f', '#b08cff', '#ff9646', '#ff6b5e'];
      fill(gr, [[M.a, C, 'Actif'], [M.p, D, 'Passif']].map(([o, c, n]) => h('div', {}, h('strong', {}, n), h('div', {}, Object.entries(o).map(([t, v], i) => (v > 0 ? h('span', { style: `height:${(v / mx) * 300}px;background:${c[i]}` }, (v / mx) * 300 > 24 ? t : '') : null))))));
      mem.ecrire();
    };
    const col = (o, t) => carte(t, h('div', { class: 'form' }, Object.keys(o).map((n) => champ(n, nombre(o[n], (v) => { if (v >= -1e9 && v < 1e9) { o[n] = v; calc(); } })))));
    fill(boite, h('div', { class: 'deux g' }, h('div', { class: 'pile-v' }, h('div', { class: 'duo' }, col(M.a, 'Actif'), col(M.p, 'Passif'))), h('div', { class: 'pile-v' }, out, carte(null, gr))));
    calc();
  }
  function amort() {
    const out = h('div', {});
    const calc = () => { if (!(M.v > 0) || !(M.d >= 1 && M.d <= 50)) { fill(out, h('p', { class: 'alerte' }, icon('info'), h('span', {}, 'Une valeur positive, et une durée de 1 à 50 ans.'))); return; } const l = L.amortir(M.v, M.d, M.mode, M.m); fill(out, carte('Plan d’amortissement', tableau(['Année', 'Dotation', 'Cumul', 'Valeur nette'], l.map((x) => [x.an, eur(x.dotation), eur(x.cumul), eur(x.vnc)])))); mem.ecrire(); };
    fill(boite, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, champ('Valeur du bien (€ hors taxes)', nombre(M.v, (v) => { M.v = v; calc(); })), champ('Durée (années)', nombre(M.d, (v) => { M.d = Math.round(v); calc(); })), curseur('Mois utilisés la première année', { min: 1, max: 12, val: M.m }, (v) => { M.m = v; calc(); }), choix([['lineaire', 'Linéaire'], ['degressif', 'Dégressif']], M.mode, (v) => { M.mode = v; calc(); }, 'Mode'), h('p', { class: 'discret petit' }, 'Coefficients dégressifs : 1,25 jusqu’à 4 ans, 1,75 jusqu’à 6 ans, 2,25 au-delà.')), out));
    calc();
  }
  const voir = (v) => { k = v; if (k === 'bilan') bilan(); else amort(); };
  fill(zone, h('div', { style: 'margin-bottom:16px' }, choix([['bilan', 'Bilan'], ['amort', 'Amortissement']], k, voir, 'Outil')), boite);
  voir(k);
}
export function investir(zone, ctx) {
  const mem = ctx.memoire('investir', { i: 10000, t: 8, f: '3000 3500 4000 3000 2500', c: 15000, ta: 4, mo: 48, cf: 20000, pv: 25, cv: 15 });
  const M = mem.v;
  let k = 'van';
  const boite = h('div', { class: 'deux' });
  const outils = {
    van: ['Rentabilité d’un projet', () => { const out = h('div', { class: 'pile-v', 'aria-live': 'polite' }); const calc = () => { const fl = serie(M.f).slice(0, 30); if (!(M.i > 0) || !fl.length) { fill(out, h('p', { class: 'alerte' }, icon('info'), h('span', {}, 'Entre un investissement et au moins un flux.'))); return; } const v = L.van(M.t / 100, M.i, fl); const tri = L.tri(M.i, fl); let cum = -M.i; let dr = null; fl.forEach((x, j) => { const av = cum; cum += x; if (dr === null && cum >= 0 && x > 0) dr = j + -av / x; }); fill(out, resultat('Valeur actuelle nette', eur(v), v > 0 ? 'Positive : le projet rapporte plus que le taux demandé.' : 'Négative : mieux vaut renoncer.', v > 0 ? 't-vert' : 't-rouge'), carte(null, tableau(['Indicateur', 'Valeur'], [['Taux de rentabilité interne', tri === null ? 'Non calculable' : `${nb(tri * 100, 4)} %`], ['Délai de récupération', dr === null ? 'Jamais' : `${nb(dr, 3)} ans`], ['Indice de profitabilité', nb(1 + v / M.i, 4)]]))); mem.ecrire(); }; const r = [h('div', { class: 'carte form' }, champ('Investissement (€)', nombre(M.i, (v) => { M.i = v; calc(); })), champ('Taux d’actualisation (%)', nombre(M.t, (v) => { if (v > -99) { M.t = v; calc(); } })), champ('Ce que ça rapporte chaque année (€)', saisie({ value: M.f, maxlength: 200, oninput: (e) => { M.f = e.target.value; calc(); } }), { aide: 'Séparés par des espaces.' })), out]; calc(); return r; }],
    pret: ['Emprunt', () => { const out = h('div', { class: 'pile-v', 'aria-live': 'polite' }); const calc = () => { if (!(M.c > 0) || !(M.mo >= 1 && M.mo <= 480) || !(M.ta >= 0)) { fill(out, h('p', { class: 'alerte' }, icon('info'), h('span', {}, 'Vérifie les montants.'))); return; } const m = L.mensualite(M.c, M.ta / 100, M.mo); let r = M.c; const l = []; for (let j = 1; j <= M.mo; j++) { const it = (r * M.ta) / 1200; r -= m - it; if (j <= 3 || j % 12 === 0 || j === M.mo) l.push([j, eur(it), eur(m - it), eur(Math.max(0, r))]); } fill(out, resultat('Tu rembourses', eur(m), `par mois. Le crédit te coûte ${eur(m * M.mo - M.c)} d’intérêts.`, 't-bleu'), carte('Le tableau', tableau(['Mois', 'Intérêts', 'Capital', 'Reste'], l))); mem.ecrire(); }; const r = [h('div', { class: 'carte form' }, champ('Somme empruntée (€)', nombre(M.c, (v) => { M.c = v; calc(); })), champ('Taux annuel (%)', nombre(M.ta, (v) => { M.ta = v; calc(); })), champ('Durée (mois)', nombre(M.mo, (v) => { M.mo = Math.round(v); calc(); }))), out]; calc(); return r; }],
    seuil: ['Seuil de rentabilité', () => { const out = h('div', { class: 'pile-v', 'aria-live': 'polite' }); const t = toile((x, W, H) => { const q = M.cf / (M.pv - M.cv); if (!(q > 0) || !Number.isFinite(q)) return; const X = (v) => 20 + (v / (2 * q)) * (W - 40); const mx = 2 * q * M.pv; const Y = (v) => H - 30 - (v / mx) * (H - 60); trait(x, '#3ecf7f', 4, [[X(0), Y(0)], [X(2 * q), Y(mx)]]); trait(x, '#ff6b5e', 4, [[X(0), Y(M.cf)], [X(2 * q), Y(M.cf + 2 * q * M.cv)]]); point(x, '#ffb01f', X(q), Y(q * M.pv), 9); x.font = '700 14px sans-serif'; ecrit(x, '#3ecf7f', 'Ventes', X(1.55 * q), Y(1.75 * q * M.pv)); ecrit(x, '#ff6b5e', 'Coûts', X(0.15 * q), Y(M.cf + 0.15 * q * M.cv) - 14); }, { hauteur: 300, label: 'Ventes et coûts' }); const calc = () => { const mg = M.pv - M.cv; if (!(mg > 0) || !(M.cf > 0)) { fill(out, h('p', { class: 'alerte' }, icon('info'), h('span', {}, 'Le prix de vente doit dépasser le coût de fabrication.'))); return; } const q = Math.ceil(M.cf / mg); fill(out, resultat('Il faut vendre', q.toLocaleString('fr-FR'), `produits, soit ${eur(q * M.pv)} de chiffre d’affaires. Marge par produit : ${eur(mg)}.`, 't-jaune'), carte(null, t.el)); t.redessine(); mem.ecrire(); }; const r = [h('div', { class: 'carte form' }, champ('Charges fixes (€)', nombre(M.cf, (v) => { M.cf = v; calc(); })), champ('Prix de vente (€)', nombre(M.pv, (v) => { M.pv = v; calc(); })), champ('Coût par produit (€)', nombre(M.cv, (v) => { M.cv = v; calc(); }))), out]; calc(); return r; }],
  };
  fill(zone, h('div', { style: 'margin-bottom:16px' }, choix(Object.entries(outils).map(([q, x]) => [q, x[0]]), k, (v) => { k = v; fill(boite, outils[k][1]()); }, 'Calcul')), boite, h('p', { class: 'discret petit', style: 'margin-top:14px' }, 'Pour les exercices de cours. Ce n’est pas un conseil financier.'));
  fill(boite, outils[k][1]());
}
export function strategie(zone, ctx) {
  const CH = { swot: ['SWOT', [['Forces', 'vert', 'Ce que l’entreprise fait bien'], ['Faiblesses', 'rouge', 'Ce qui lui manque'], ['Opportunités', 'bleu', 'Ce que le marché offre'], ['Menaces', 'orange', 'Ce qui peut lui nuire']]], mix: ['Mix marketing', [['Produit', 'bleu', 'Qualité, gamme, design'], ['Prix', 'jaune', 'Écrémage, pénétration, alignement'], ['Distribution', 'vert', 'Magasins, en ligne, intensive ou sélective'], ['Communication', 'rose', 'Pub, réseaux, événements']]], pestel: ['PESTEL', [['Politique', 'rouge', 'Lois, stabilité, fiscalité'], ['Économique', 'vert', 'Croissance, pouvoir d’achat, taux'], ['Socioculturel', 'orange', 'Modes de vie, âge, valeurs'], ['Technologique', 'cyan', 'Innovations, brevets'], ['Écologique', 'menthe', 'Climat, énergie, déchets'], ['Légal', 'violet', 'Normes, droit du travail']]], canvas: ['Modèle économique', [['Clients', 'jaune', 'À qui on vend'], ['Proposition de valeur', 'rouge', 'Pourquoi on nous choisit'], ['Canaux', 'orange', 'Comment on les atteint'], ['Relation client', 'rose', 'Comment on les garde'], ['Revenus', 'vert', 'D’où vient l’argent'], ['Ressources clés', 'cyan', 'Ce qu’il faut posséder'], ['Activités clés', 'bleu', 'Ce qu’il faut faire'], ['Partenaires', 'violet', 'Avec qui'], ['Coûts', 'ardoise', 'Ce qu’il faut payer']]] };
  const mem = ctx.memoire('strategie', { k: 'swot', nom: '', t: {} });
  const M = mem.v;
  if (!CH[M.k]) M.k = 'swot';
  const rendre = () => { const [n, l] = CH[M.k]; M.t[M.k] ||= {}; const T = M.t[M.k]; const txt = () => `${n}${M.nom ? `, ${M.nom}` : ''}\n\n${l.map(([t]) => `${t.toUpperCase()}\n${T[t] || ''}\n`).join('\n')}`; fill(zone, h('div', { class: 'rang', style: 'margin-bottom:16px' }, choix(Object.entries(CH).map(([k, v]) => [k, v[0]]), M.k, (v) => { M.k = v; mem.ecrire(); rendre(); }, 'Modèle'), saisie({ value: M.nom, maxlength: 60, placeholder: 'Nom de l’entreprise', 'aria-label': 'Entreprise', style: 'max-width:260px', oninput: (e) => { M.nom = e.target.value; mem.ecrire(); } }), btn('Télécharger', () => telecharger(`${n}.txt`, txt()), 'download')), h('div', { class: `sup-cases n${l.length}` }, l.map(([t, c, p]) => h('section', { class: `tuile aplat t-${c}` }, h('h2', {}, t), zoneTexte(T[t], (v) => { T[t] = v; mem.ecrire(); }, 5, t, p))))); };
  rendre();
}
