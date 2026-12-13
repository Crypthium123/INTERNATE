import { h, icon, saisie, sansAccent, $$ } from '../core/dom.js';
import { pagePublique, entete } from '../core/shell.js';

const { main } = await pagePublique();
const FAQ = [
  ['Compte', [
    ['Comment créer un compte ?', 'Depuis la page d’inscription : ton prénom, ton nom, un email et un mot de passe. Note bien le code de secours affiché à la fin. La première personne inscrite devient administratrice.'],
    ['J’ai oublié mon mot de passe', 'Sur la page de connexion, clique sur « Mot de passe oublié ? » et entre ton code de secours. Si tu l’as perdu aussi, l’administrateur peut t’en créer un nouveau depuis la page Administration.'],
    ['Mon email est-il visible ?', 'Non. Les autres voient seulement ton prénom, ton nom et la couleur de ton avatar. Seul l’administrateur voit les emails.'],
    ['Comment récupérer ou supprimer mes données ?', 'Dans ton profil, tu peux télécharger toutes tes données dans un fichier, ou supprimer ton compte. La suppression est immédiate et définitive.'],
  ]],
  ['Cours', [
    ['Comment ajouter un cours ?', 'Page Cours, bouton « Ajouter un cours ». Tu peux écrire le contenu, coller un lien, ou joindre jusqu’à 8 fichiers de 25 Mo (PDF, images, documents…).'],
    ['Comment écrire des formules ?', 'Entoure la formule avec des dollars, par exemple $x^2 + 3x$. Double les dollars pour la mettre au centre sur sa propre ligne. C’est la syntaxe LaTeX.'],
    ['Qui voit mes cours ?', 'C’est toi qui choisis pour chaque cours : tout le monde sur cet Internate, seulement une de tes classes, ou seulement toi. Si une classe est supprimée, ses cours redeviennent privés.'],
  ]],
  ['Classes', [
    ['Comment créer ou rejoindre une classe ?', 'Page Classes. En créant une classe tu obtiens un code à 6 caractères : donne-le à tes camarades, ils l’entrent au même endroit.'],
    ['Le code de ma classe a fuité', 'Le créateur peut en générer un nouveau dans les informations de la classe. L’ancien ne marche plus, les membres restent.'],
    ['Que devient la classe si son créateur part ?', 'S’il supprime son compte, la classe passe au plus ancien membre.'],
  ]],
  ['Outils et progression', [
    ['Faut-il un compte pour les outils ?', 'Non. Sans compte, tes données restent dans ce navigateur. Avec un compte, elles te suivent sur tous tes appareils.'],
    ['Comment gagner de l’XP ?', 'En partageant des cours, en les terminant, en révisant tes fiches, en réussissant des QCM, en finissant des sessions Pomodoro… Chaque action a un plafond par jour. Un niveau tous les 500 XP.'],
    ['Comment marche la série ?', 'Elle augmente chaque jour où tu gagnes au moins 1 XP. Elle retombe à zéro si tu sautes une journée.'],
  ]],
  ['Installation', [
    ['Internate ne s’ouvre plus', 'Le serveur doit tourner sur l’ordinateur : lance « Demarrer Internate.bat » et garde sa fenêtre ouverte.'],
    ['Comment y accéder depuis mon téléphone ?', 'Lance « Demarrer Internate (reseau).bat ». L’adresse à ouvrir sur le téléphone s’affiche dans la fenêtre. Les deux appareils doivent être sur le même Wi-Fi.'],
    ['Où sont mes données ?', 'Sur l’ordinateur qui fait tourner Internate, dans le dossier .internate de ton dossier utilisateur. Une sauvegarde de la base est faite chaque jour dans le sous-dossier sauvegardes.'],
  ]],
];
const q = saisie({ type: 'search', placeholder: 'Rechercher dans l’aide', 'aria-label': 'Rechercher dans l’aide' });
const rien = h('p', { class: 'discret', hidden: true, style: 'margin-top:24px' }, 'Rien trouvé. ', h('a', { class: 'lien', href: '/contact' }, 'Pose-nous la question'), '.');
const corps = h('div', {}, FAQ.map(([t, l]) => h('section', {}, h('h2', {}, t), l.map(([qu, r]) => h('details', { class: 'faq' }, h('summary', {}, qu, icon('chevron')), h('div', {}, r))))));
q.oninput = () => {
  const mots = sansAccent(q.value).split(/\s+/).filter(Boolean);
  for (const s of $$('section', corps)) {
    let n = 0;
    for (const d of $$('details', s)) { const ok = mots.every((m) => sansAccent(d.textContent).includes(m)); d.hidden = !ok; d.open = ok && mots.length > 0; n += ok; }
    s.hidden = !n;
  }
  rien.hidden = $$('section', corps).some((s) => !s.hidden);
};
main.append(entete('Aide', 'Les réponses aux questions qu’on nous pose le plus.'), h('div', { class: 'texte-long' }, h('div', { class: 'avec-ico' }, icon('search'), q), corps, rien));
