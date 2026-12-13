import { h, fill, icon, champ, saisie, liste, fenetre, confirmer, toast, sansAccent, pluriel } from '../core/dom.js';
import { monter, entete } from '../core/shell.js';
import { prefs } from '../core/prefs.js';
import { ouvrir } from '../core/store.js';
import { api } from '../core/api.js';
import { tousLesSites, lienExterne, teinteSite, initiale, recherchePartout } from '../core/sites.js';
import { CATEGORIES, PAYANTS, adresse } from '../../data/sites.js';
import { matieresTriees, matiere } from '../../data/referentiel.js';

const { main, user } = await monter('sites');
const params = new URLSearchParams(location.search);
const store = await ouvrir('sites', user, { fav: [], perso: [] });
const data = { fav: Array.isArray(store.data?.fav) ? store.data.fav : [], perso: Array.isArray(store.data?.perso) ? store.data.perso : [] };
const sauver = () => store.save(data);

// ── un seul champ pour tout chercher ──
const q = h('input', { type: 'search', maxlength: 100, placeholder: 'Mitose, Révolution française, dérivée…', 'aria-label': 'Notion à chercher', value: params.get('q') || '', autocomplete: 'off' });
const mat = liste([['', 'Toutes matières'], ...matieresTriees(user, prefs.matieres).map((m) => [m.id, m.nom])], params.get('matiere') || '', { 'aria-label': 'Matière' });
const resultats = h('div', {});
const zone = h('div', {});
let tout = { cours: [], fiches: [] };

const deLaMatiere = (s) => (!prefs.gratuit || !PAYANTS.has(s.id)) && ( !mat.value || !s.mats.length || s.mats.includes(mat.value));
function url() { const p = new URLSearchParams(); if (q.value.trim()) p.set('q', q.value.trim()); if (mat.value) p.set('matiere', mat.value); history.replaceState(null, '', `/sites${p.size ? `?${p}` : ''}`); }
function chercher() {
  url();
  const mots = q.value.trim();
  if (!mots) { fill(resultats); return; }
  const cherches = sansAccent(mots).split(/\s+/);
  const va = (t) => cherches.every((m) => sansAccent(t).includes(m));
  const ici = [...tout.cours.filter((c) => va(`${c.title} ${c.description} ${matiere(c.matiere).nom}`)).map((c) => ({ nom: c.title, d: `Cours de ${c.author.prenom}`, href: `/cours?id=${c.id}`, ic: 'book', t: matiere(c.matiere).teinte })),
    ...tout.fiches.filter((f) => va(`${f.nom} ${f.texte}`)).map((f) => ({ nom: f.nom, d: 'Paquet de fiches', href: '/outils/fiches', ic: 'layers', t: matiere(f.matiere).teinte }))].slice(0, 6);
  const sites = tousLesSites(data.perso).filter((s) => s.cat !== 'lycee' && s.cat !== 'aides' && s.cat !== 'outil' && deLaMatiere(s) && (mat.value || s.mats.length !== 1 || data.fav.includes(s.id))).sort((a, b) => data.fav.includes(b.id) - data.fav.includes(a.id) || (mat.value ? b.mats.includes(mat.value) - a.mats.includes(mat.value) : a.mats.length - b.mats.length)).slice(0, 17);
  fill(resultats, ici.length ? h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, 'Déjà dans Internate')), h('ul', { class: 'partout' }, ici.map((x) => h('li', {}, h('a', { href: x.href, class: `t-${x.t}` }, h('span', { class: 'initiale' }, icon(x.ic)), h('strong', {}, x.nom, h('small', {}, x.d)), icon('right')))))) : null,
    h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, `« ${mots} » ailleurs`)), h('p', { class: 'discret', style: 'margin:-8px 0 14px' }, 'Un clic lance la recherche directement sur le site.'), recherchePartout(mots, sites)));
}

// ── l'annuaire ──
function ajouter(s) {
  const nom = saisie({ required: true, maxlength: 40, value: s?.nom || '', placeholder: 'Pronote' });
  const u = saisie({ required: true, maxlength: 400, value: s?.url || '', placeholder: 'https://…', inputmode: 'url' });
  const m = liste([['', 'Toutes matières'], ...matieresTriees(user, prefs.matieres).map((x) => [x.id, x.nom])], s?.mat || '');
  const f = fenetre(s ? 'Modifier le site' : 'Ajouter un site', h('form', { class: 'form', id: 'f-site', onsubmit: (e) => {
    e.preventDefault();
    const a = adresse(u.value.trim());
    if (!a) { toast('Cette adresse ne marche pas.', 'err'); return; }
    if (s) Object.assign(s, { nom: nom.value.trim(), url: a, mat: m.value }); else { const id = `p${Date.now().toString(36)}`; data.perso.push({ id, nom: nom.value.trim(), url: a, mat: m.value }); data.fav.push(id); }
    sauver();
    f.fermer();
    rendre();
  } }, champ('Nom', nom), champ('Adresse', u, { aide: 'Copie-la depuis la barre de ton navigateur : Pronote, ton ENT, le blog d’un prof…' }), champ('Matière', m)), {
    pied: [s ? h('button', { class: 'btn rouge', type: 'button', style: 'margin-right:auto', onclick: async () => { if (!(await confirmer('Retirer ce site ?', `${s.nom} ne sera plus dans ta liste.`, { ok: 'Retirer', danger: true }))) return; data.perso = data.perso.filter((x) => x !== s); data.fav = data.fav.filter((x) => x !== s.id); sauver(); f.fermer(); rendre(); } }, 'Retirer') : null, h('button', { class: 'btn plein', form: 'f-site' }, s ? 'Enregistrer' : 'Ajouter')] });
  nom.focus();
}
function carte(s) {
  const fav = data.fav.includes(s.id);
  return h('li', { class: `site t-${teinteSite(s)}` }, lienExterne(s.url, {}, initiale(s), h('span', {}, h('strong', {}, s.nom), h('span', {}, s.desc), PAYANTS.has(s.id) ? h('em', {}, 'En partie payant') : null)),
    s.cat === 'perso' ? h('button', { class: 'ico', type: 'button', 'aria-label': `Modifier ${s.nom}`, onclick: () => ajouter(data.perso.find((x) => x.id === s.id)) }, icon('edit')) : null,
    h('button', { class: `ico${fav ? ' fav-ok' : ''}`, type: 'button', 'aria-pressed': String(fav), 'aria-label': `${s.nom} en favori`, title: fav ? 'Retirer des favoris' : 'Mettre en favori', onclick: () => { if (fav) data.fav = data.fav.filter((x) => x !== s.id); else data.fav.push(s.id); sauver(); rendre(); } }, icon('star')));
}
function rendre() {
  const l = tousLesSites(data.perso);
  const miens = l.filter((s) => s.cat === 'perso' || data.fav.includes(s.id));
  const bloc = (titre, sites) => (sites.length ? h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, titre), h('span', { class: 'discret' }, pluriel(sites.length, 'site'))), h('ul', { class: 'sites' }, sites.map(carte))) : null);
  fill(zone, h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, 'Mes sites')), h('ul', { class: 'sites' }, miens.map(carte), h('li', {}, h('button', { class: 'site ajout', type: 'button', onclick: () => ajouter() }, icon('plus'), 'Ajouter Pronote, ton ENT, un site…')))),
    Object.entries(CATEGORIES).map(([id, nom]) => bloc(nom, l.filter((s) => s.cat === id && !miens.includes(s) && deLaMatiere(s)))));
}
mat.onchange = () => { chercher(); rendre(); };
main.append(entete('Sites', 'Une seule recherche, et tous tes sites de révision répondent.', h('button', { class: 'btn', type: 'button', onclick: () => ajouter() }, icon('plus'), 'Ajouter un site')),
  h('form', { class: 'super-cherche aplat t-jaune', role: 'search', onsubmit: (e) => { e.preventDefault(); chercher(); } }, h('div', { class: 'champ-geant' }, icon('search'), q), mat, h('button', { class: 'btn plein lg' }, 'Chercher')), resultats, zone);
rendre();
Promise.allSettled([api.get('/courses').then((r) => { tout.cours = r.courses; }), api.get('/store/fiches').then(({ data: d }) => { tout.fiches = (d?.paquets || []).map((p) => ({ nom: p.nom || 'Sans nom', matiere: p.matiere, texte: (p.cartes || []).map((k) => `${k.q} ${k.r}`).join(' ') })); })]).then(() => { if (q.value.trim()) chercher(); });
if (q.value.trim()) chercher();
