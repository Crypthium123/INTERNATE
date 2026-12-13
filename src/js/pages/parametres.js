import { h, fill, icon, toast, erreur, saisie, liste, choix, confirmer, occupe, telecharger, sansAccent } from '../core/dom.js';
import { api } from '../core/api.js';
import { monter, entete, deconnexion } from '../core/shell.js';
import { prefs, regler, reinitialiser, importer } from '../core/prefs.js';
import { changerPasse, nouveauCode, supprimer } from '../core/compte.js';
import * as pomo from '../core/pomodoro.js';
import { OUTILS } from '../../data/outils.js';
import { MOTEURS } from '../../data/sites.js';
import { MATIERES, ANNEES, filieresDe, accorde } from '../../data/referentiel.js';
import { lireNombre } from '../logic/revision.js';

const { main, user } = await monter('parametres');

// ── briques ──
const inter = (nom, v, fn) => h('label', { class: 'inter' }, h('input', { type: 'checkbox', role: 'switch', checked: v, 'aria-label': nom, onchange: (e) => fn(e.target.checked) }), h('i', {}));
const bascule = (k, nom) => inter(nom, prefs[k], (v) => regler({ [k]: v }));
const segments = (k, options, nom) => choix(options, String(prefs[k]), (v) => regler({ [k]: v }), nom);
const menu = (nom, options, v, fn) => { const s = liste(options, v, { 'aria-label': nom, onchange: () => fn(s.value) }); return s; };
function nombre(nom, v, min, max, fn, unite) {
  let bon = v;
  const i = saisie({ type: 'number', min, max, step: 1, value: v, 'aria-label': nom, onchange: () => { const x = Math.round(lireNombre(i.value) ?? NaN); if (Number.isFinite(x)) { bon = Math.min(max, Math.max(min, x)); fn(bon); } i.value = bon; } });
  return h('span', { class: 'nombre' }, i, unite);
}
const cases = (options, choisis, fn) => h('div', { class: 'cases' }, options.map(([id, nom, teinte, ic]) => h('label', { class: `t-${teinte}` }, h('input', { type: 'checkbox', checked: choisis().includes(id), onchange: (e) => fn(e.target.checked ? [...choisis(), id] : choisis().filter((x) => x !== id)) }), icon(ic), nom)));
const ligne = (titre, desc, controle, large) => h('div', { class: `reglage${large ? ' large' : ''}`, 'data-mots': sansAccent(`${titre} ${desc || ''} ${controle?.textContent || ''}`) }, h('div', {}, h('strong', {}, titre), desc ? h('p', {}, desc) : null), controle);
const bouton = (t, ic, fn, cls = '') => h('button', { class: `btn ${cls}`, type: 'button', onclick: fn }, icon(ic), t);
const bloc = (cle, nom) => ligne(nom, null, inter(nom, prefs.blocs[cle], (v) => regler({ blocs: { ...prefs.blocs, [cle]: v } })));
const notif = (cle, nom, d) => ligne(nom, d, inter(nom, prefs.notifs[cle], (v) => regler({ notifs: { ...prefs.notifs, [cle]: v } })));

const ACCENTS = [['jaune', 'Jaune', '#ffd43b'], ['bleu', 'Bleu', '#6d8dff'], ['vert', 'Vert', '#3ecf7f'], ['rose', 'Rose', '#ff84c0'], ['orange', 'Orange', '#ff9646'], ['violet', 'Violet', '#b08cff'], ['rouge', 'Corail', '#ff6b5e'], ['cyan', 'Ciel', '#4cc3f7']];
const accents = h('div', { class: 'couleurs', role: 'radiogroup', 'aria-label': 'Couleur principale' }, ACCENTS.map(([id, nom, c]) => h('label', { title: nom }, h('input', { type: 'radio', name: 'accent', checked: prefs.accent === id, 'aria-label': nom, onchange: () => regler({ accent: id }) }), h('span', { class: 'avatar', style: `--av:${c}` }))));
const themes = h('div', { class: 'themes', role: 'radiogroup', 'aria-label': 'Thème' }, [['nuit', 'Nuit'], ['jour', 'Jour'], ['auto', 'Comme l’appareil']].map(([v, t]) => h('label', {}, h('input', { type: 'radio', name: 'theme', value: v, checked: prefs.theme === v, onchange: () => regler({ theme: v }) }), h('span', { class: `mini-ecran ${v}`, 'aria-hidden': 'true' }, h('i', {}), h('b', {}), h('b', {}), h('b', {})), t)));
addEventListener('theme', () => { const r = themes.querySelector(`[value=${prefs.theme}]`); if (r) r.checked = true; });

const scolaire = async (patch) => { try { const r = await api.patch('/me', { prenom: user.prenom, nom: user.nom, annee: user.annee, filiere: user.filiere, bio: user.bio, couleur: user.couleur, ...patch }); Object.assign(user, r.user); toast('Enregistré.', 'ok'); } catch (e) { erreur(e); } };
const choixFil = h('div', {});
function majFil() { fill(choixFil, menu('Filière', [['', 'Non précisée'], ...Object.entries(filieresDe(user.annee))], user.filiere, (v) => scolaire({ filiere: v }))); }
majFil();
const rp = pomo.lire().reglages;
const volume = h('input', { type: 'range', min: 5, max: 100, step: 5, value: prefs.volume, 'aria-label': 'Volume', class: 'glisse', onchange: () => { regler({ volume: Number(volume.value) }); pomo.sonner(); } });
async function notifierAppareil(b) {
  if (!('Notification' in window)) { toast('Ton navigateur ne sait pas faire.', 'err'); return; }
  const r = await Notification.requestPermission();
  if (r === 'granted') toast('Notifications activées.', 'ok'); else toast('Ton navigateur les bloque. Autorise-les dans ses réglages.', 'err');
  if (r === 'granted') b.disabled = true;
}
const bNotif = bouton('Activer', 'bell', () => notifierAppareil(bNotif));
if ('Notification' in window && Notification.permission === 'granted') { bNotif.disabled = true; bNotif.lastChild.textContent = 'Activées'; }
const bExport = bouton('Télécharger', 'download', () => occupe(bExport, async () => telecharger('mes-donnees-internate.json', JSON.stringify(await api.get('/me/export'), null, 2), 'application/json')));
const fichier = h('input', { type: 'file', accept: '.json', hidden: true, onchange: async () => { const f = fichier.files[0]; fichier.value = ''; if (!f) return; try { const d = JSON.parse(await f.text()); if (d?.type !== 'internate-reglages' || typeof d.reglages !== 'object') throw new Error(); importer(d.reglages); location.reload(); } catch { toast('Ce n’est pas un fichier de réglages Internate.', 'err'); } } });

const SECTIONS = [
  ['apparence', 'Apparence', 'palette', [
    ligne('Thème', null, themes, true),
    ligne('Couleur principale', 'Les boutons, les repères, la progression.', accents),
    ligne('Taille de l’affichage', null, choix([['90', 'Petite'], ['100', 'Normale'], ['110', 'Grande'], ['125', 'Très grande']], String(prefs.taille), (v) => regler({ taille: Number(v) }), 'Taille')),
    ligne('Police', 'La police lisible écarte les lettres, pratique en cas de dyslexie.', segments('police', [['standard', 'Standard'], ['lisible', 'Lisible']], 'Police')),
    ligne('Espacement', null, segments('densite', [['aere', 'Aéré'], ['compact', 'Compact']], 'Espacement')),
    ligne('Menu de gauche', null, segments('lateral', [['complet', 'Complet'], ['icones', 'Icônes seules']], 'Menu de gauche')),
    ligne('Couvertures des cours', null, segments('couvertures', [['illustrees', 'Illustrées'], ['unies', 'Unies']], 'Couvertures')),
    ligne('Contraste renforcé', 'Textes plus francs, contours visibles.', bascule('contraste', 'Contraste renforcé')),
    ligne('Animations', null, bascule('animations', 'Animations')),
  ]],
  ['accueil', 'Accueil et menu', 'home', [
    ligne('Page d’ouverture', 'Celle qui s’affiche quand tu te connectes.', menu('Page d’ouverture', [['/tableau-de-bord', 'Tableau de bord'], ['/planning', 'Ma journée'], ['/agenda', 'Agenda'], ['/matieres', 'Matières'], ['/cours', 'Cours'], ['/classes', 'Classes'], ['/sites', 'Sites']], prefs.demarrage, (v) => regler({ demarrage: v }))),
    ligne('Outils dans le menu', 'Les autres restent dans « Tous les outils ».', cases(OUTILS.map((o) => [o.id, o.court, o.teinte, o.icon]), () => prefs.outils, (v) => regler({ outils: v })), true),
    h('h3', {}, 'Sur le tableau de bord'), bloc('cherche', 'Recherche sur tous les sites'), bloc('suite', 'Prochains cours'), bloc('devoirs', 'À faire'), bloc('niveau', 'Niveau et XP'), bloc('semaine', 'Ma série'), bloc('fiches', 'Fiches à revoir'), bloc('classes', 'Mes classes'), bloc('outils', 'Outils'),
  ]],
  ['scolarite', 'Scolarité', 'book', [
    ligne('Année', 'De la sixième au doctorat.', menu('Année', [['', 'Non précisée'], ...Object.entries(ANNEES)], user.annee, (v) => { scolaire({ annee: v, filiere: accorde(v, user.filiere) ? user.filiere : '' }).then(majFil); })),
    ligne('Filière ou domaine', 'Internate met tes matières et tes outils en premier.', choixFil),
    ligne('Seulement les outils de mon niveau', 'Cache les outils du collège, du lycée ou du supérieur qui ne te servent pas. Ils restent trouvables avec la recherche.', bascule('niveauSeul', 'Seulement les outils de mon niveau')),
    ligne('Mes matières', 'Si tu ne coches rien, on prend celles de tes études.', cases(MATIERES.map((m) => [m.id, m.court, m.teinte, m.icon]), () => prefs.matieres, (v) => regler({ matieres: v })), true),
    ligne('Objectif de moyenne', 'Chaque matière te dit si tu y es.', nombre('Objectif de moyenne', prefs.objectifMoyenne, 1, 20, (v) => regler({ objectifMoyenne: v }), 'sur 20')),
    ligne('Samedi dans l’agenda', null, bascule('samedi', 'Samedi dans l’agenda')),
    ligne('Rappel des devoirs', 'Une fois par jour, ce qui est à rendre d’ici demain.', bascule('rappels', 'Rappel des devoirs')),
  ]],
  ['revision', 'Révision', 'layers', [
    ligne('Objectif du jour', null, nombre('Objectif du jour', prefs.objectifXp, 5, 300, (v) => regler({ objectifXp: v }), 'XP')),
    ligne('Cartes par séance', 'Au maximum, pour ne pas s’épuiser.', nombre('Cartes par séance', prefs.cartesMax, 5, 500, (v) => regler({ cartesMax: v }), 'cartes')),
    ligne('Ordre des cartes', null, segments('ordre', [['melange', 'Mélangées'], ['ordre', 'Dans l’ordre']], 'Ordre des cartes')),
    ligne('Face montrée en premier', null, segments('sens', [['recto', 'Recto'], ['verso', 'Verso']], 'Face montrée')),
    h('h3', {}, 'Minuteur'),
    ligne('Travail', null, nombre('Travail', rp.travail, 1, 180, (v) => pomo.regler({ travail: v }), 'min')), ligne('Pause', null, nombre('Pause', rp.pause, 1, 60, (v) => pomo.regler({ pause: v }), 'min')), ligne('Longue pause', null, nombre('Longue pause', rp.longue, 1, 120, (v) => pomo.regler({ longue: v }), 'min')), ligne('Longue pause toutes les', null, nombre('Longue pause toutes les', rp.cycle, 2, 12, (v) => pomo.regler({ cycle: v }), 'sessions')),
    ligne('Enchaîner les sessions', null, inter('Enchaîner les sessions', rp.auto, (v) => pomo.regler({ auto: v }))),
    ligne('Sonnerie', null, bascule('son', 'Sonnerie')), ligne('Volume', null, volume),
  ]],
  ['notifications', 'Notifications', 'bell', [
    notif('cours', 'Nouveaux cours', 'Quand quelqu’un partage un cours dans ta classe.'), notif('commentaire', 'Commentaires', 'Quand on commente un de tes cours.'), notif('classe', 'Vie de la classe', 'Arrivées, départs, suppression.'), notif('niveau', 'Nouveau niveau', null),
    ligne('Gains d’XP', 'Affiche « +10 XP » quand tu en gagnes.', bascule('messagesXp', 'Gains d’XP')),
    ligne('Notifications de l’appareil', 'Pour entendre la fin du minuteur même dans un autre onglet.', bNotif),
  ]],
  ['partage', 'Partage et liens', 'share', [
    ligne('Qui voit mes nouveaux cours', 'Tu peux toujours changer, cours par cours.', menu('Qui voit mes nouveaux cours', [['public', 'Tout le monde'], ['classe', 'Ma classe'], ['prive', 'Moi seulement']], prefs.visibilite, (v) => regler({ visibilite: v }))),
    ligne('Entrée envoie le message', 'Sinon, c’est Ctrl et Entrée.', bascule('entree', 'Entrée envoie le message')),
    ligne('Moteur de recherche', 'Utilisé pour les sites sans recherche directe.', menu('Moteur de recherche', Object.entries(MOTEURS).map(([k, [n]]) => [k, n]), prefs.moteur, (v) => regler({ moteur: v }))),
    ligne('Seulement les sites gratuits', 'Cache ceux qui font payer une partie de leurs cours.', bascule('gratuit', 'Seulement les sites gratuits')),
    ligne('Ouvrir les sites dans un nouvel onglet', null, bascule('nouvelOnglet', 'Ouvrir les sites dans un nouvel onglet')),
  ]],
  ['compte', 'Compte et données', 'shield', [
    ligne('Profil', 'Nom, présentation, couleur.', h('a', { class: 'btn', href: '/profil' }, icon('user'), 'Ouvrir mon profil')),
    ligne('Mot de passe', 'Le changer déconnecte tes autres appareils.', bouton('Changer', 'key', changerPasse)),
    ligne('Code de secours', 'Pour récupérer ton compte si tu oublies ton mot de passe.', bouton('En créer un nouveau', 'refresh', nouveauCode)),
    ligne('Autres appareils', 'Ferme ta session partout, sauf ici.', bouton('Déconnecter', 'logout', async () => { if (!(await confirmer('Déconnecter tes autres appareils ?', 'Il faudra s’y reconnecter avec ton mot de passe.', { ok: 'Déconnecter' }))) return; try { await api.post('/me/logout-others'); toast('Tes autres appareils sont déconnectés.', 'ok'); } catch (e) { erreur(e); } })),
    ligne('Mes données', 'Tout ce qu’Internate sait de toi, dans un fichier.', bExport),
    ligne('Mes réglages', 'Pour les garder ou les donner à un ami.', h('div', { class: 'rang' }, bouton('Exporter', 'download', () => telecharger('reglages-internate.json', JSON.stringify({ type: 'internate-reglages', reglages: prefs }, null, 2), 'application/json')), bouton('Importer', 'upload', () => fichier.click()))),
    ligne('Réinitialiser les réglages', 'Tes cours et tes données ne bougent pas.', bouton('Réinitialiser', 'reset', async () => { if (await confirmer('Réinitialiser les réglages ?', 'Tout revient comme au premier jour. Tes cours et tes données restent.', { ok: 'Réinitialiser' })) { reinitialiser(); pomo.regler({ ...pomo.REGLAGES }); location.reload(); } })),
    ligne('Session', null, bouton('Fermer la session', 'logout', deconnexion)),
    ligne('Supprimer mon compte', 'Efface tout, immédiatement.', bouton('Supprimer', 'trash', () => supprimer(user), 'rouge')),
  ]],
];

const cherche = saisie({ type: 'search', placeholder: 'Chercher un réglage', 'aria-label': 'Chercher un réglage', autocomplete: 'off' });
const sommaire = h('nav', { class: 'param-nav', 'aria-label': 'Sections' }, h('div', { class: 'avec-ico debut' }, icon('search'), cherche), SECTIONS.map(([id, nom, ic]) => h('a', { href: `#${id}` }, icon(ic), nom)));
const sections = h('div', { class: 'param' }, SECTIONS.map(([id, nom, , l]) => h('section', { class: 'carte', id }, h('h2', {}, nom), l)));
const rien = h('p', { class: 'discret', hidden: true }, 'Aucun réglage ne correspond.');
cherche.oninput = () => {
  const mots = sansAccent(cherche.value).split(/\s+/).filter(Boolean);
  let n = 0;
  for (const s of sections.querySelectorAll('section')) {
    let vus = 0;
    for (const r of s.querySelectorAll('.reglage')) { r.hidden = !mots.every((m) => r.dataset.mots.includes(m)); if (!r.hidden) vus += 1; }
    for (const t of s.querySelectorAll('h3')) t.hidden = mots.length > 0;
    s.hidden = !vus;
    n += vus;
  }
  rien.hidden = n > 0;
};
main.append(entete('Paramètres', 'Tout s’enregistre tout seul et te suit sur tes appareils.'), h('div', { class: 'param-cadre' }, sommaire, h('div', {}, sections, rien)), fichier);
const obs = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) for (const a of sommaire.querySelectorAll('a')) { if (a.hash === `#${e.target.id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); } }, { rootMargin: '-15% 0px -75% 0px' });
for (const s of sections.children) obs.observe(s);
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
