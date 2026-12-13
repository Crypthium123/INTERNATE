import '../../css/outils.css';
import { h, fill, icon, saisie, champ, liste, fenetre, confirmer, toast, gain, vide, pluriel, telecharger } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { ouvrir } from '../core/store.js';
import { api } from '../core/api.js';
import { rendreLigne } from '../core/md.js';
import { matieresTriees, matiere } from '../../data/referentiel.js';
import { prefs } from '../core/prefs.js';
import { noter, aRevoir, melanger, importer, jourDe, DELAIS } from '../logic/revision.js';

const { main, user } = await outil('fiches');
const store = await ouvrir('fiches', user, { paquets: [] });
const data = Array.isArray(store.data?.paquets) ? store.data : { paquets: [] };
const sauver = () => store.save(data);
const uid = () => Math.random().toString(36).slice(2, 10);
const zone = h('div');
main.append(zone);
const tete = main.querySelector('.entete');

// ═══ Les paquets ═══
function accueil() {
  tete.hidden = false;
  const dues = data.paquets.reduce((n, p) => n + aRevoir(p.cartes).length, 0);
  fill(zone, h('div', { class: 'rang', style: 'margin-bottom:26px' }, h('button', { class: 'btn plein', type: 'button', onclick: nouveau }, icon('plus'), 'Nouveau paquet'), h('a', { class: 'btn', href: '/outils/scanner' }, icon('camera'), 'Depuis une photo'), dues ? h('button', { class: 'btn', type: 'button', onclick: () => reviser(data.paquets) }, icon('play'), `Réviser ${dues > 1 ? `les ${dues} cartes` : 'la carte'} du jour`) : null),
    data.paquets.length ? h('div', { class: 'paquets' }, data.paquets.map((p) => { const n = aRevoir(p.cartes).length; return h('button', { class: `paquet aplat t-${matiere(p.matiere).teinte}`, type: 'button', onclick: () => editer(p) }, h('h3', {}, p.nom), h('p', {}, `${matiere(p.matiere).court}, ${pluriel(p.cartes.length, 'carte')}`), p.cartes.length ? h('span', { class: `etq ${n ? 'jaune' : 'ok'}` }, n ? `${n} à revoir` : 'À jour') : h('span', { class: 'etq' }, 'Vide')); }))
      : vide('layers', 'Ton premier paquet', 'Une question au recto, la réponse au verso. Internate te les repropose juste avant que tu les oublies.', h('button', { class: 'btn plein', type: 'button', onclick: nouveau }, icon('plus'), 'Nouveau paquet')));
}
function infos(p, fin) {
  const nom = saisie({ required: true, maxlength: 60, value: p?.nom || '', placeholder: 'Vocabulaire chapitre 3' });
  const mat = liste(matieresTriees(user, prefs.matieres).map((m) => [m.id, m.nom]), p?.matiere || matieresTriees(user, prefs.matieres)[0].id);
  const f = fenetre(p ? 'Modifier le paquet' : 'Nouveau paquet', h('form', { class: 'form', id: 'f-paquet', onsubmit: (e) => { e.preventDefault(); if (!nom.value.trim()) return; f.fermer(); fin({ nom: nom.value.trim(), matiere: mat.value }); } }, champ('Nom', nom), champ('Matière', mat)), { pied: [h('button', { class: 'btn', type: 'button', onclick: () => f.fermer() }, 'Annuler'), h('button', { class: 'btn plein', form: 'f-paquet' }, p ? 'Enregistrer' : 'Créer')] });
  nom.focus();
}
const nouveau = () => infos(null, (i) => { const p = { id: uid(), ...i, cartes: [] }; data.paquets.unshift(p); sauver(); editer(p); ajouter(p); });

// ═══ Un paquet ═══
let lignes;
function ligne(p, k) {
  const inp = (champNom, label) => { const t = saisie({ rows: 1, maxlength: 1000, 'aria-label': label, placeholder: label, oninput: () => { k[champNom] = t.value; sauver(); } }); t.value = k[champNom]; return t; };
  const r = inp('r', 'Réponse');
  r.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ajouter(p); } };
  const el = h('div', { class: 'ligne-carte' }, inp('q', 'Question'), r, h('button', { class: 'ico danger', type: 'button', 'aria-label': 'Supprimer la carte', onclick: () => { p.cartes.splice(p.cartes.indexOf(k), 1); sauver(); el.remove(); majTete(p); } }, icon('trash')));
  return el;
}
function ajouter(p) {
  const k = { id: uid(), q: '', r: '', boite: 0, due: 0 };
  p.cartes.push(k);
  const el = ligne(p, k);
  lignes.append(el);
  el.querySelector('textarea').focus();
  majTete(p);
}
let majTete = () => {};
const pretes = (p) => p.cartes.filter((k) => k.q.trim() && k.r.trim());
function editer(p) {
  // les cartes laissées vides ne sont pas gardées
  tete.hidden = true;
  p.cartes = p.cartes.filter((k) => k.q.trim() || k.r.trim());
  lignes = h('div', { class: 'lignes-cartes' }, p.cartes.map((k) => ligne(p, k)));
  const actions = h('div', { class: 'rang' });
  const compte = h('p', { class: 'discret' });
  majTete = () => {
    const ok = pretes(p);
    const n = aRevoir(ok).length;
    compte.textContent = `${matiere(p.matiere).nom}, ${pluriel(p.cartes.length, 'carte')}${n ? `, ${n} à revoir aujourd’hui` : ''}`;
    fill(actions, h('button', { class: 'btn plein', type: 'button', onclick: () => { const c = pretes(p); if (!c.length) { toast('Remplis au moins une carte, recto et verso.', 'err'); return; } reviser([p], !aRevoir(c).length); } }, icon('play'), n || !ok.length ? 'Réviser' : 'Tout réviser quand même'), h('button', { class: 'btn', type: 'button', onclick: () => importe(p) }, icon('upload'), 'Importer'), h('button', { class: 'ico', type: 'button', 'aria-label': 'Renommer le paquet', title: 'Renommer', onclick: () => infos(p, (i) => { Object.assign(p, i); sauver(); editer(p); }) }, icon('edit')), h('button', { class: 'ico', type: 'button', 'aria-label': 'Exporter le paquet', title: 'Exporter', onclick: () => telecharger(`${p.nom}.txt`, pretes(p).map((k) => `${k.q.replace(/\s+/g, ' ')} ; ${k.r.replace(/\s+/g, ' ')}`).join('\r\n')) }, icon('download')), h('button', { class: 'ico danger', type: 'button', 'aria-label': 'Supprimer le paquet', title: 'Supprimer', onclick: async () => { if (!(await confirmer('Supprimer ce paquet ?', `« ${p.nom} » et ses ${pluriel(p.cartes.length, 'carte')} seront perdus.`, { ok: 'Supprimer', danger: true }))) return; data.paquets.splice(data.paquets.indexOf(p), 1); sauver(); accueil(); } }, icon('trash')));
  };
  fill(zone, h('button', { class: 'retour', type: 'button', onclick: () => { p.cartes = p.cartes.filter((k) => k.q.trim() || k.r.trim()); sauver(); accueil(); } }, icon('left'), 'Tous les paquets'), h('div', { class: 'entete' }, h('div', {}, h('h1', {}, p.nom), compte), actions), lignes, h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn', type: 'button', onclick: () => ajouter(p) }, icon('plus'), 'Ajouter une carte')), h('p', { class: 'discret petit', style: 'margin-top:16px' }, 'Entrée dans la réponse passe à la carte suivante. Les formules marchent entre dollars : $x^2$.'));
  majTete(p);
}
function importe(p) {
  const t = saisie({ rows: 9, placeholder: 'chat ; cat\nchien ; dog' });
  const f = fenetre('Importer des cartes', champ('Une carte par ligne', t, { aide: 'Question et réponse séparées par un point-virgule, ou collées depuis un tableur.' }), { pied: [h('button', { class: 'btn', type: 'button', onclick: () => f.fermer() }, 'Annuler'), h('button', { class: 'btn plein', type: 'button', onclick: () => { const l = importer(t.value); if (!l.length) { toast('Aucune carte reconnue : sépare question et réponse par un point-virgule.', 'err'); return; } p.cartes.push(...l.map((k) => ({ id: uid(), ...k, boite: 0, due: 0 }))); sauver(); f.fermer(); editer(p); toast(`${pluriel(l.length, 'carte importée', 'cartes importées')}.`, 'ok'); } }, 'Importer')] });
  t.focus();
}

// ═══ Révision ═══
let clavier = null;
function reviser(paquets, tout = false) {
  tete.hidden = true;
  const toutes = paquets.flatMap((p) => (tout ? pretes(p) : aRevoir(pretes(p))).map((k) => ({ p, k })));
  const file = (prefs.ordre === 'melange' ? melanger(toutes) : toutes).slice(0, prefs.cartesMax);
  const total = file.length;
  if (!total) { toast('Rien à revoir aujourd’hui.', 'ok'); accueil(); return; }
  const ratees = new Set();
  let faites = 0;
  const quitter = () => { removeEventListener('keydown', clavier); if (paquets.length === 1) editer(paquets[0]); else accueil(); };
  const jauge = h('i', { style: 'width:0' });
  const compte = h('span', { class: 'num discret' });
  const scene = h('div');
  const retourner = () => { if (scene.querySelector('.fiche.tourne') || !file.length) return; scene.querySelector('.fiche')?.classList.add('tourne'); fill(scene.lastChild, h('button', { class: 'btn rouge lg', type: 'button', onclick: () => juger(false) }, icon('x'), 'À revoir'), h('button', { class: 'btn plein lg', type: 'button', onclick: () => juger(true) }, icon('check'), 'Je savais')); };
  function carte() {
    jauge.style.width = `${(faites / total) * 100}%`;
    compte.textContent = `${faites} / ${total}`;
    if (!file.length) { bilan(); return; }
    const { k } = file[0];
    fill(scene, h('button', { class: 'fiche', type: 'button', 'aria-label': 'Retourner la carte', onclick: retourner }, h('span', {}, h('span', { class: 'face' }, rendreLigne(prefs.sens === 'verso' ? k.r : k.q)), h('span', { class: 'face dos' }, rendreLigne(prefs.sens === 'verso' ? k.q : k.r)))), h('div', { class: 'revision-actions' }, h('button', { class: 'btn lg', type: 'button', onclick: retourner }, 'Voir la réponse')));
  }
  function juger(su) {
    const x = file.shift();
    if (!su) { ratees.add(x.k); Object.assign(x.k, noter(x.k, false)); file.splice(Math.min(3, file.length), 0, x); } else {
      faites += 1;
      // une carte ratée pendant la session revient demain, pas plus tard
      Object.assign(x.k, ratees.has(x.k) ? { boite: 1, due: jourDe() + DELAIS[1] } : noter(x.k, true));
    }
    sauver();
    carte();
  }
  function bilan() {
    removeEventListener('keydown', clavier);
    zone.querySelector('.aide-clavier')?.remove();
    const bons = total - ratees.size;
    fill(scene, h('div', { class: 'bilan' }, h('p', { class: 'note-copie' }, `${bons}/${total}`), h('h2', {}, bons === total ? 'Sans faute !' : bons >= total / 2 ? 'Bien joué.' : 'Ça va rentrer.'), h('p', { class: 'discret' }, ratees.size ? `${pluriel(ratees.size, 'carte ratée', 'cartes ratées')} du premier coup : ${ratees.size > 1 ? 'elles reviennent' : 'elle revient'} demain.` : 'Les cartes reviendront juste avant que tu les oublies.'), h('button', { class: 'btn plein', type: 'button', onclick: quitter }, 'Terminer')));
    if (user && total >= 3) api.post('/xp', { action: 'fiches' }).then((r) => { if (r.points) gain(r.points, 'Révision terminée.'); }).catch(() => {});
  }
  clavier = (e) => {
    if (document.querySelector('dialog[open]')) return;
    const t = scene.querySelector('.fiche.tourne');
    if ((e.key === ' ' || e.key === 'Enter') && !t) { e.preventDefault(); retourner(); } else if (t && (e.key === 'ArrowRight' || e.key === '2')) juger(true); else if (t && (e.key === 'ArrowLeft' || e.key === '1')) juger(false);
  };
  addEventListener('keydown', clavier);
  fill(zone, h('div', { class: 'revision' }, h('h1', { class: 'sr' }, 'Révision'), h('div', { class: 'rang' }, h('button', { class: 'retour', type: 'button', style: 'margin:0', onclick: quitter }, icon('left'), 'Arrêter'), h('span', { class: 'pousse' }), compte), h('div', { class: 'jauge', style: 'margin-top:10px' }, jauge), scene, h('p', { class: 'discret petit aide-clavier', style: 'text-align:center;margin-top:10px' }, 'Au clavier : espace pour retourner, flèche droite si tu savais, flèche gauche sinon.')));
  carte();
}
accueil();
if (new URLSearchParams(location.search).has('reviser') && data.paquets.some((p) => aRevoir(pretes(p)).length)) reviser(data.paquets);
