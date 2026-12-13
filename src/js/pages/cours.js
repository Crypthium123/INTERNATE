import { h, $, fill, icon, toast, erreur, gain, champ, saisie, liste, choix, fenetre, confirmer, demander, occupe, copier, vide, avatar, nomComplet, ilya, pluriel, sansAccent, taille } from '../core/dom.js';
import { signaler } from '../core/signaler.js';
import { api, on, bus } from '../core/api.js';
import { monter, entete } from '../core/shell.js';
import { prefs } from '../core/prefs.js';
import { rendre } from '../core/md.js';
import { couverture, dessin } from '../core/couverture.js';
import { matiere, ANNEES, filieresDe, cycleDe, parcours, matieresTriees, specialites, FICHIERS, FICHIER_MAX, FICHIERS_PAR_COURS, APERCU } from '../../data/referentiel.js';

const { main, user } = await monter('cours');
const params = new URLSearchParams(location.search);
const opts = (o) => Object.entries(o);
const ext = (n) => n.split('.').pop().toLowerCase();

const VISIBILITES = [['public', 'Tout le monde', 'globe'], ['classe', 'Ma classe', 'users'], ['prive', 'Moi seulement', 'lock']];
const visibilite = (c) => (c.visibility === 'public' ? ['globe', 'Public'] : c.visibility === 'classe' ? ['users', c.class_name || 'Classe'] : ['lock', 'Privé']);

async function termine(c, apres) {
  try {
    const r = await api.put(`/courses/${c.id}/progress`, { done: !c.done });
    c.done = !c.done;
    if (c.done) gain(r.points, 'Cours terminé.');
    apres();
  } catch (e) { erreur(e); }
}

// ═══ Lecture à voix haute ═══
function boutonEcoute(corps) {
  const b = h('button', { class: 'btn sm', type: 'button' });
  const etat = (v) => { fill(b, icon(v ? 'square' : 'son'), v ? 'Arrêter' : 'Écouter'); b.setAttribute('aria-pressed', String(v)); };
  let encours = false;
  const stop = () => { encours = false; speechSynthesis.cancel(); etat(false); };
  b.onclick = () => {
    if (encours) { stop(); return; }
    const clone = corps.cloneNode(true);
    for (const x of clone.querySelectorAll('.katex-html, pre, table')) x.remove();
    const blocs = [...clone.querySelectorAll('h1, h2, h3, h4, p, li')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).flatMap((t) => t.match(/[^.!?]{1,200}(?:[.!?]+|\s|$)/g) || []);
    if (!blocs.length) { toast('Rien à lire dans ce cours.'); return; }
    encours = true;
    etat(true);
    speechSynthesis.cancel();
    blocs.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; if (i === blocs.length - 1) u.onend = stop; u.onerror = (e) => { if (e.error !== 'canceled' && e.error !== 'interrupted') { stop(); toast('Ton appareil n’a pas de voix française.', 'err'); } }; speechSynthesis.speak(u); });
  };
  addEventListener('pagehide', () => speechSynthesis.cancel());
  etat(false);
  return b;
}

// ═══ Éditeur ═══
async function editer(c, classePrechoisie) {
  let classes = [];
  try { ({ classes } = await api.get('/classes')); } catch (e) { erreur(e); return; }
  const titre = saisie({ required: true, maxlength: 100, value: c?.title || '', placeholder: 'Les suites arithmétiques' });
  const mat = liste([['', 'Choisir…'], ...matieresTriees(user, prefs.matieres).map((m) => [m.id, m.nom])], c?.matiere || '', { required: true });
  const an = liste(opts(ANNEES), c?.annee || user.annee || '2nde');
  const fil = h('select', { class: 'saisie', required: true });
  const majFil = (v) => { const o = filieresDe(an.value); fill(fil, Object.entries(o).map(([k, t]) => h('option', { value: k }, t))); fil.value = v in o ? v : user.filiere in o ? user.filiere : Object.keys(o)[0]; };
  majFil(c?.filiere);
  const spe = h('select', { class: 'saisie' });
  const desc = saisie({ maxlength: 300, value: c?.description || '', placeholder: 'En une phrase, de quoi ça parle' });
  const lien = saisie({ type: 'url', maxlength: 500, value: c?.link || '', placeholder: 'https://' });
  const contenu = saisie({ rows: 11, maxlength: 60000, placeholder: '## Définition\nUne suite est **arithmétique** si…\n\n$$u_{n+1} = u_n + r$$' });
  contenu.value = c?.content || '';
  const cls = liste(classes.map((k) => [k.id, k.name]), c?.class_id || classePrechoisie || classes[0]?.id);
  if (c?.class_id && !classes.some((k) => k.id === c.class_id)) { cls.append(h('option', { value: c.class_id }, c.class_name || 'Ancienne classe')); cls.value = c.class_id; }
  let vis = c?.visibility || (classePrechoisie ? 'classe' : prefs.visibilite === 'classe' && !classes.length ? 'prive' : prefs.visibilite);
  const champSpe = champ('Spécialité ou série', spe, { optionnel: true });
  const majSpe = (v) => { const l = specialites(fil.value, an.value); champSpe.hidden = !l.length; champSpe.querySelector('label').firstChild.textContent = cycleDe(an.value) === 'sup' ? 'Diplôme ou école' : 'Spécialité ou série'; fill(spe, h('option', { value: '' }, 'Aucune'), l.map((s) => h('option', { value: s }, s))); spe.value = l.includes(v) ? v : ''; };
  majSpe(c?.specialite);
  fil.onchange = () => majSpe(spe.value);
  an.onchange = () => { majFil(fil.value); majSpe(spe.value); };
  const champCls = champ('Quelle classe ?', cls);
  const sansClasse = h('p', { class: 'alerte' }, icon('info'), h('span', {}, 'Tu n’as pas encore de classe. ', h('a', { class: 'lien', href: '/classes' }, 'Crée ou rejoins-en une'), '.'));
  const majVis = (v) => { vis = v; champCls.hidden = v !== 'classe' || !cls.options.length; sansClasse.hidden = v !== 'classe' || !!cls.options.length; };
  const choixVis = choix(VISIBILITES, vis, majVis, 'Visibilité');
  majVis(vis);

  // fichiers
  const existants = [...(c?.fichiers || [])];
  const retires = [];
  const nouveaux = [];
  const zoneF = h('div', { class: 'fichiers' });
  const input = h('input', { type: 'file', multiple: true, class: 'sr', accept: Object.keys(FICHIERS).map((x) => `.${x}`).join(','), onchange: () => { ajouter(input.files); input.value = ''; } });
  const depot = h('label', { class: 'depot', ondragover: (e) => { e.preventDefault(); depot.classList.add('survol'); }, ondragleave: () => depot.classList.remove('survol'), ondrop: (e) => { e.preventDefault(); depot.classList.remove('survol'); ajouter(e.dataTransfer.files); } }, icon('upload'), h('span', {}, 'Glisse des fichiers ici, ou clique pour choisir'), h('span', { class: 'discret petit' }, 'PDF, images, documents. 25 Mo par fichier, 8 fichiers maximum.'), input);
  function ajouter(files) {
    for (const f of files) {
      if (existants.length + nouveaux.length >= FICHIERS_PAR_COURS) { toast(`${FICHIERS_PAR_COURS} fichiers maximum par cours.`, 'err'); break; }
      if (!Object.hasOwn(FICHIERS, ext(f.name)) || !f.name.includes('.')) { toast(`${f.name} : format non accepté. Essaie en PDF ou en image.`, 'err'); continue; }
      if (f.size > FICHIER_MAX) { toast(`${f.name} est trop lourd : 25 Mo maximum.`, 'err'); continue; }
      if (!f.size) { toast(`${f.name} est vide.`, 'err'); continue; }
      nouveaux.push(f);
    }
    rendreF();
  }
  function rendreF() {
    const ligne = (f, enlever) => h('div', { class: 'fichier' }, icon('file'), h('div', { style: 'min-width:0;flex:1' }, h('strong', {}, f.name), h('span', {}, taille(f.size))), h('button', { class: 'ico danger', type: 'button', 'aria-label': `Retirer ${f.name}`, onclick: () => { enlever(); rendreF(); } }, icon('x')));
    fill(zoneF, existants.map((f) => ligne(f, () => { existants.splice(existants.indexOf(f), 1); retires.push(f); })), nouveaux.map((f) => ligne(f, () => nouveaux.splice(nouveaux.indexOf(f), 1))), existants.length + nouveaux.length < FICHIERS_PAR_COURS ? depot : null);
  }
  rendreF();

  // écrire / aperçu
  const apercu = h('div', { class: 'apercu', hidden: true });
  const onglets = choix([['ecrire', 'Écrire'], ['voir', 'Aperçu']], 'ecrire', (v) => { contenu.hidden = v === 'voir'; apercu.hidden = v !== 'voir'; if (v === 'voir') fill(apercu, contenu.value.trim() ? rendre(contenu.value) : h('p', { class: 'discret' }, 'Rien à afficher pour l’instant.')); }, 'Contenu');
  const champContenu = champ('Contenu', contenu, { optionnel: true, aide: '**gras**, *italique*, ==surligné==, ## titre, - liste, $formule$' });
  champContenu.prepend(h('div', { class: 'editeur-onglets' }, champContenu.firstChild, onglets));
  contenu.after(apercu);

  const form = h('form', { class: 'form', id: 'form-cours' }, champ('Titre', titre), h('div', { class: 'duo' }, champ('Matière', mat), champ('Année', an), champ('Filière', fil), champSpe), champ('Description', desc, { optionnel: true }), champContenu,
    h('div', { class: 'champ' }, h('span', { class: 'etiquette' }, 'Fichiers ', h('span', { class: 'discret', style: 'font-weight:400' }, '(facultatif)')), zoneF), champ('Lien', lien, { optionnel: true }),
    h('div', { class: 'champ' }, h('span', { class: 'etiquette' }, 'Qui peut le voir ?'), h('div', {}, choixVis)), champCls, sansClasse);
  const etat = () => JSON.stringify([titre.value, mat.value, fil.value, an.value, spe.value, desc.value, lien.value, contenu.value, vis, cls.value, nouveaux.length, retires.length]);
  const depart = etat();
  let fini = false;
  let cree = null; // si un envoi de fichier échoue, on ne recrée pas le cours
  const btn = h('button', { class: 'btn plein', form: 'form-cours' }, c ? 'Enregistrer' : 'Publier');
  form.onsubmit = (e) => {
    e.preventDefault();
    if (vis === 'classe' && !cls.value) { toast('Choisis une classe, ou une autre visibilité.', 'err'); return; }
    occupe(btn, async () => {
      const b = { title: titre.value, matiere: mat.value, filiere: fil.value, annee: an.value, specialite: spe.value, description: desc.value, link: lien.value, content: contenu.value, visibility: vis, class_id: vis === 'classe' ? cls.value : null };
      let id = c?.id || cree;
      let points = 0;
      if (id) await api.patch(`/courses/${id}`, b);
      else { ({ id, points } = await api.post('/courses', b)); cree = id; }
      while (retires.length) { await api.del(`/files/${retires[0].id}`); retires.shift(); }
      while (nouveaux.length) {
        fill(btn, h('span', { class: 'tournis' }), `Envoi de ${nouveaux[0].name.slice(0, 24)}…`);
        const { file } = await api.post(`/courses/${id}/files?name=${encodeURIComponent(nouveaux[0].name)}`, nouveaux[0]);
        existants.push(file);
        nouveaux.shift();
        rendreF();
      }
      fini = true;
      if (c) { f.fermer(); ouvrir(id); toast('Cours enregistré.', 'ok'); } else { sessionStorage.setItem('internate:gain', points); location.href = `/cours?id=${id}`; }
    });
  };
  const f = fenetre(c ? 'Modifier le cours' : 'Ajouter un cours', form, { grande: true, pied: [h('button', { class: 'btn', type: 'button', onclick: async () => { if (await quitter()) f.fermer(); } }, 'Annuler'), btn], avantFermeture: quitter, onclose: () => { if (!c && cree && !fini) location.href = `/cours?id=${cree}`; } });
  async function quitter() { return fini || etat() === depart || confirmer('Abandonner les changements ?', 'Ce que tu as écrit ne sera pas enregistré.', { ok: 'Abandonner', danger: true }); }
  titre.focus();
}

async function supprimer(c, apres) {
  if (!(await confirmer('Supprimer ce cours ?', `« ${c.title} », ses fichiers et ses commentaires seront supprimés définitivement.`, { ok: 'Supprimer', danger: true }))) return;
  try { await api.del(`/courses/${c.id}`); toast('Cours supprimé.', 'ok'); apres(); } catch (e) { erreur(e); }
}

// ═══ Liste ═══
function carte(c, recharger) {
  const m = matiere(c.matiere);
  const [vi, vt] = visibilite(c);
  const b = h('button', { class: 'ico coche', type: 'button', 'aria-pressed': String(c.done), 'aria-label': c.done ? `Marquer « ${c.title} » comme à revoir` : `Marquer « ${c.title} » comme terminé`, title: c.done ? 'Terminé' : 'Marquer comme terminé', onclick: () => termine(c, recharger) }, icon('check'));
  return h('article', { class: `cours t-${m.teinte}${c.done ? ' fait' : ''}` },
    h('a', { class: 'cours-lien', href: `/cours?id=${c.id}` }, couverture(c.matiere, c.id), h('h3', {}, c.title), c.description ? h('p', { class: 'desc' }, c.description) : null),
    h('div', { class: 'cours-pied' }, avatar(c.author), h('span', { class: 'qui' }, `${c.author.id === user.id ? 'Toi' : c.author.prenom}, ${ANNEES[c.annee]}`), h('span', { class: 'pousse' }),
      c.files ? h('span', { class: 'mini', title: pluriel(c.files, 'fichier') }, icon('file'), c.files) : null, c.comments ? h('span', { class: 'mini', title: pluriel(c.comments, 'commentaire') }, icon('msg'), c.comments) : null, h('span', { class: 'mini', role: 'img', title: vt, 'aria-label': vt }, icon(vi))), b);
}

async function pageListe() {
  let cours = [];
  let classes = [];
  const f = { q: params.get('q') || '', matiere: params.get('matiere') || '', annee: params.get('annee') || '', vue: params.get('vue') || '', etat: params.get('etat') || '', tri: params.get('tri') || 'recent' };
  const q = saisie({ type: 'search', placeholder: 'Rechercher un cours', 'aria-label': 'Rechercher un cours', value: f.q, oninput: () => { f.q = q.value; rendu(); } });
  const sel = (nom, o, k) => { const s = liste(o, f[k], { 'aria-label': nom, onchange: () => { f[k] = s.value; rendu(); } }); return s; };
  const selM = sel('Matière', [['', 'Toutes matières'], ...matieresTriees(user, prefs.matieres).map((m) => [m.id, m.nom])], 'matiere');
  const selA = sel('Année', [['', 'Toutes années'], ...opts(ANNEES)], 'annee');
  const selV = h('select', { class: 'saisie', 'aria-label': 'Provenance', onchange: () => { f.vue = selV.value; rendu(); } });
  const selE = sel('Avancement', [['', 'Vus et à voir'], ['a-voir', 'À voir'], ['fait', 'Terminés']], 'etat');
  const selT = sel('Trier par', [['recent', 'Plus récents'], ['modif', 'Modifiés récemment'], ['titre', 'Titre'], ['matiere', 'Matière']], 'tri');
  const compte = h('span', { 'aria-live': 'polite' });
  const raz = h('button', { class: 'btn nu sm', type: 'button', onclick: () => { Object.assign(f, { q: '', matiere: '', annee: '', vue: '', etat: '' }); q.value = ''; for (const s of [selM, selA, selV, selE]) s.value = ''; rendu(); } }, icon('x'), 'Effacer les filtres');
  const grille = h('div', { class: 'cours-grille' }, Array.from({ length: 6 }, () => h('div', { class: 'squelette', style: 'aspect-ratio:4/3;min-height:0' })));
  const nouveau = () => editer(null, f.vue && classes.some((k) => k.id === f.vue) ? f.vue : undefined);
  main.append(entete('Cours', 'Tout ce que ta classe a partagé, rangé par matière.', h('button', { class: 'btn plein', type: 'button', onclick: nouveau }, icon('plus'), 'Ajouter un cours')),
    h('div', { class: 'filtres' }, h('div', { class: 'avec-ico' }, icon('search'), q), selM, selA, selV, selE), h('div', { class: 'filtres-bas' }, compte, raz, h('span', { class: 'pousse' }), h('span', {}, 'Trier par'), selT), grille);

  function rendu() {
    const mots = sansAccent(f.q).split(/\s+/).filter(Boolean);
    const l = cours.filter((c) => (!f.matiere || c.matiere === f.matiere) && (!f.annee || c.annee === f.annee) && (!f.vue || (f.vue === 'moi' ? c.user_id === user.id : c.class_id === f.vue)) && (!f.etat || c.done === (f.etat === 'fait'))
      && mots.every((m) => sansAccent(`${c.title} ${c.description} ${matiere(c.matiere).nom} ${nomComplet(c.author)} ${c.specialite} ${c.class_name || ''}`).includes(m)));
    const alpha = (a, b) => a.title.localeCompare(b.title, 'fr', { numeric: true });
    l.sort({ recent: (a, b) => b.created - a.created, modif: (a, b) => b.updated - a.updated, titre: alpha, matiere: (a, b) => matiere(a.matiere).nom.localeCompare(matiere(b.matiere).nom, 'fr') || alpha(a, b) }[f.tri]);
    const filtre = !!(f.q.trim() || f.matiere || f.annee || f.vue || f.etat);
    raz.hidden = !filtre;
    compte.textContent = cours.length ? pluriel(l.length, 'cours', 'cours') : '';
    fill(grille, l.map((c) => carte(c, rendu)));
    if (!l.length) fill(grille, h('div', { style: 'grid-column:1/-1' }, cours.length ? vide('search', 'Aucun cours ne correspond', 'Essaie un autre mot, ou enlève un filtre.', h('button', { class: 'btn', type: 'button', onclick: () => raz.click() }, 'Effacer les filtres')) : vide('book', 'Le premier cours, c’est toi', 'Écris-le ici, joins un PDF ou colle un lien. Ta classe le verra tout de suite.', h('button', { class: 'btn plein', type: 'button', onclick: nouveau }, icon('plus'), 'Ajouter un cours'))));
    const u = new URLSearchParams(Object.entries(f).filter(([k, v]) => v && !(k === 'tri' && v === 'recent')));
    history.replaceState(null, '', `/cours${u.size ? `?${u}` : ''}`);
  }
  async function charger() {
    try {
      const [a, b] = await Promise.all([api.get('/courses'), api.get('/classes')]);
      cours = a.courses;
      classes = b.classes;
      fill(selV, [['', 'Tous les cours'], ['moi', 'Mes cours'], ...classes.map((k) => [k.id, k.name])].map(([v, t]) => h('option', { value: v }, t)));
      if (f.vue && f.vue !== 'moi' && !classes.some((k) => k.id === f.vue)) f.vue = '';
      selV.value = f.vue;
      rendu();
    } catch (e) { if (!cours.length) fill(grille, h('div', { style: 'grid-column:1/-1' }, vide('off', 'Impossible de charger les cours', e.message, h('button', { class: 'btn', type: 'button', onclick: charger }, 'Réessayer')))); }
  }
  const ouvrirNouveau = params.has('nouveau');
  await charger();
  let t;
  const bientot = () => { clearTimeout(t); t = setTimeout(charger, 250); };
  on('cours', bientot);
  on('commentaire', bientot);
  on('classes', bientot);
  bus.addEventListener('reconnexion', charger);
  if (ouvrirNouveau) nouveau();
}

// ═══ Lecture ═══
let branche = false;
let version = "";
let chargerComs = async () => {};
let courant = null;
async function ouvrir(id) {
  let c;
  try { ({ course: c } = await api.get(`/courses/${id}`)); } catch (e) {
    courant = null;
    fill(main, h('a', { class: 'retour', href: '/cours' }, icon('left'), 'Tous les cours'), vide('search', 'Cours introuvable', e.message));
    return;
  }
  const premier = courant !== id;
  courant = id;
  const m = matiere(c.matiere);
  const mien = c.user_id === user.id;
  document.title = `${c.title} · Internate`;
  const [vi, vt] = visibilite(c);
  const fait = h('button', { class: 'btn plein large', type: 'button' });
  const majFait = () => { fait.classList.toggle('plein', !c.done); fill(fait, icon('check'), c.done ? 'Terminé' : 'Marquer comme terminé'); fait.setAttribute('aria-pressed', c.done); fait.title = c.done ? 'Cliquer pour remettre à voir' : ''; };
  fait.onclick = () => termine(c, majFait);
  majFait();
  const corps = c.content.trim() ? rendre(c.content) : null;
  const banniere = h('header', { class: `banniere aplat t-${m.teinte}` }, dessin(c.matiere, c.id),
    h('div', { class: 'rang', style: 'gap:6px' }, h('span', { class: 'etq' }, icon(m.icon), m.nom), h('span', { class: 'etq' }, parcours(c.annee, c.filiere)), c.specialite ? h('span', { class: 'etq' }, c.specialite) : null, h('span', { class: 'etq' }, icon(vi), vt)),
    c.masque ? h('span', { class: 'etq rouge' }, 'Caché par la modération') : null, h('h1', {}, c.title), c.description ? h('p', { class: 'chapo' }, c.description) : null,
    h('p', { class: 'qui' }, avatar(c.author), h('span', {}, `${mien ? 'Par toi' : `Par ${nomComplet(c.author)}`}, ${c.updated - c.created > 60e3 ? `modifié ${ilya(c.updated)}` : ilya(c.created)}`)));
  const copie = h('article', { class: `copie t-${m.teinte}` },
    corps,
    c.link ? h('p', { style: 'margin-top:24px' }, h('a', { class: 'btn', href: c.link, target: '_blank', rel: 'noopener noreferrer' }, icon('ext'), `Ouvrir sur ${new URL(c.link).hostname.replace(/^www\./, '')}`)) : null,
    c.fichiers.length ? h('section', { style: 'margin-top:28px' }, h('h2', { class: 'carte-titre', style: 'margin-bottom:12px' }, pluriel(c.fichiers.length, 'fichier')), h('div', { class: 'fichiers' }, c.fichiers.map((f) => h('div', { class: 'fichier' }, icon(/^(png|jpe?g|webp|gif)$/.test(ext(f.name)) ? 'image' : 'file'), h('a', { href: `/api/files/${f.id}`, ...(APERCU.includes(ext(f.name)) ? { target: '_blank', rel: 'noopener' } : { download: f.name }) }, h('strong', {}, f.name), h('span', {}, taille(f.size))), h('a', { class: 'ico', href: `/api/files/${f.id}?dl`, download: f.name, 'aria-label': `Télécharger ${f.name}` }, icon('download')))))) : null,
    !corps && !c.link && !c.fichiers.length ? h('p', { class: 'discret' }, mien ? 'Ce cours est vide pour l’instant. Modifie-le pour ajouter du contenu, un lien ou des fichiers.' : 'Ce cours est vide pour l’instant.') : null);

  const actions = h('div', { class: 'rang' }, corps || c.fichiers.length ? h('a', { class: 'btn plein sm', href: `/outils/scanner?cours=${c.id}` }, icon('layers'), 'En faire des fiches') : null, corps && 'speechSynthesis' in window ? boutonEcoute(corps) : null, h('button', { class: 'btn sm', type: 'button', onclick: () => copier(`${location.origin}/cours?id=${c.id}`, 'Lien copié') }, icon('share'), 'Copier le lien'), corps ? h('button', { class: 'btn sm', type: 'button', onclick: () => print() }, icon('print'), 'Imprimer') : null,
    mien ? h('button', { class: 'btn sm', type: 'button', onclick: () => editer(c) }, icon('edit'), 'Modifier') : h('button', { class: 'btn nu sm', type: 'button', onclick: () => signaler('cours', c.id) }, icon('flag'), 'Signaler'),
    mien || user.admin || user.modo ? h('button', { class: 'btn rouge sm', type: 'button', onclick: () => supprimer(c, () => { location.href = '/cours'; }) }, icon('trash'), 'Supprimer') : null);

  const coms = h('div', { class: 'commentaires' });
  const titreComs = h('h2', { class: 'carte-titre' }, 'Commentaires');
  const txt = saisie({ rows: 1, maxlength: 1000, placeholder: 'Une question, une précision…', 'aria-label': 'Ton commentaire', onkeydown: (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } } });
  const ancien = $('.ecrire textarea', main)?.value; // ne pas perdre un commentaire en cours d'écriture
  if (!premier && ancien) txt.value = ancien;
  const envoyer = h('button', { class: 'btn plein', 'aria-label': 'Envoyer' }, icon('send'));
  const form = h('form', { class: 'ecrire', onsubmit: (e) => { e.preventDefault(); const text = txt.value.trim(); if (!text) return; occupe(envoyer, async () => { const r = await api.post(`/courses/${c.id}/comments`, { text }); txt.value = ''; gain(r.points, 'Commentaire publié.'); await chargerComs(); txt.focus(); }); } }, txt, envoyer);
  chargerComs = async () => {
    try {
      const { comments } = await api.get(`/courses/${c.id}/comments`);
      titreComs.textContent = comments.length ? pluriel(comments.length, 'commentaire') : 'Commentaires';
      fill(coms, comments.length ? comments.map((k) => h('div', { class: 'com' }, avatar(k.author), h('div', { class: 'bulle' }, h('div', { class: 'meta' }, h('strong', {}, k.author.id === user.id ? 'Toi' : k.author.prenom), ilya(k.created),
        k.author.id === user.id || mien || user.admin || user.modo ? h('button', { class: 'ico danger', type: 'button', 'aria-label': 'Supprimer ce commentaire', onclick: async () => { if (!(await confirmer('Supprimer ce commentaire ?', k.text.slice(0, 140), { ok: 'Supprimer', danger: true }))) return; try { await api.del(`/comments/${k.id}`); chargerComs(); } catch (e) { erreur(e); } } }, icon('trash')) : h('button', { class: 'ico', type: 'button', 'aria-label': 'Signaler ce commentaire', onclick: () => signaler('commentaire', k.id) }, icon('flag'))), h('p', {}, k.text)))) : h('p', { class: 'discret' }, 'Pas encore de commentaire.'));
    } catch { /* le cours vient d'être supprimé ou le serveur est coupé */ }
  };
  fill(main, h('a', { class: 'retour', href: '/cours' }, icon('left'), 'Tous les cours'), banniere, h('div', { class: 'lecture' }, h('div', { style: 'min-width:0' }, copie, h('div', { style: 'margin-top:16px' }, actions)), h('aside', { class: 'cote' }, fait, h('section', { class: 'carte' }, titreComs, coms, form))));
  chargerComs();
  const points = sessionStorage.getItem('internate:gain');
  if (points !== null) { sessionStorage.removeItem('internate:gain'); gain(Number(points), 'Cours publié.'); }
  if (!branche) {
    branche = true;
    let t;
    on('commentaire', (d) => { if (d.course_id === courant) chargerComs(); });
    on('cours', () => { clearTimeout(t); t = setTimeout(() => { if (courant && !$('dialog[open]')) rafraichir(); }, 300); });
    bus.addEventListener('reconnexion', rafraichir);
  }
  version = JSON.stringify([c.updated, c.fichiers, c.visibility]);
}
async function rafraichir() {
  try { const { course: c } = await api.get(`/courses/${courant}`); if (JSON.stringify([c.updated, c.fichiers, c.visibility]) !== version) ouvrir(courant); } catch (e) { if (e.status === 404) ouvrir(courant); }
}

if (params.get('id')) { main.append(h('div', { class: 'squelette', style: 'min-height:420px' })); ouvrir(params.get('id')); } else pageListe();
