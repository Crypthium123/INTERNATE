import { h } from '../core/dom.js';
import { pagePublique, entete } from '../core/shell.js';

const { main } = await pagePublique();
const P = (t) => h('p', {}, t);
const L = (...l) => h('ul', {}, l.map((t) => h('li', {}, t)));
const T = (t, ...c) => [h('h2', {}, t), c];
main.append(entete('Conditions et confidentialité', 'Dernière mise à jour : décembre 2026.'), h('div', { class: 'texte-long' },
  T('Ce qu’est Internate', P('Internate est une plateforme éducative gratuite, faite par des étudiants, pour partager des cours avec sa classe et réviser. Elle fonctionne sur l’ordinateur de la personne qui l’a installée, appelée ici « l’administrateur ».')),
  T('Les règles', P('En utilisant Internate, tu t’engages à ne pas :'), L('publier de contenu illégal, insultant ou haineux, ni harceler qui que ce soit ;', 'partager des documents sans en avoir le droit, comme un manuel scanné en entier ;', 'essayer d’accéder au compte de quelqu’un d’autre ;', 'utiliser la plateforme pour vendre quelque chose.'), P('Un contenu qui ne respecte pas ces règles peut être signalé et supprimé par l’administrateur, tout comme le compte qui l’a publié.')),
  T('Tes contenus', P('Tes cours restent à toi. En les partageant, tu permets aux personnes qui y ont accès de les lire et de les télécharger pour travailler. Tu peux les modifier ou les supprimer quand tu veux.')),
  T('Les données enregistrées', L('ton prénom, ton nom et ton email ;', 'ton mot de passe et ton code de secours, sous une forme chiffrée que personne ne peut relire ;', 'ce que tu publies : cours, fichiers, commentaires, messages ;', 'ta progression (XP, QCM) et les données de tes outils.')),
  T('Où elles sont, et qui les voit', P('Tout est stocké sur l’ordinateur de l’administrateur. Rien n’est envoyé sur Internet, à une entreprise ou à un service extérieur. Les autres utilisateurs voient ton prénom, ton nom et ce que tu publies, selon la visibilité choisie. L’administrateur voit aussi ton email. Il a techniquement accès à l’ordinateur où sont stockées les données : n’inscris-toi que chez quelqu’un de confiance.')),
  T('Cookies', P('Un seul cookie, celui qui te garde connecté. Pas de publicité, pas de mesure d’audience, pas de pistage.')),
  T('Tes droits', P('Comme le prévoit le RGPD, tu peux consulter, corriger, télécharger et supprimer tes données, directement depuis ton profil. La suppression du compte efface tes cours, fichiers, commentaires et messages.')),
  T('Responsabilité', P('Internate est fourni tel quel, sans garantie. Les outils aident à réviser : vérifie les résultats importants, et pense à sauvegarder tes documents.')),
  T('Contact', P(['Pour toute question : ', h('a', { class: 'lien', href: 'mailto:internatesupport@gmail.com' }, 'internatesupport@gmail.com'), '.']))));
