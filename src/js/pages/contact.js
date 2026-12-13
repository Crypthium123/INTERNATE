import { h, icon } from '../core/dom.js';
import { pagePublique, entete } from '../core/shell.js';

const { main } = await pagePublique();
const lien = (href, ic, t, d) => h('a', { class: 'outil t-bleu', href, ...(href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {}) }, h('span', { class: 'vignette' }, icon(ic)), h('div', {}, h('strong', {}, t), h('span', {}, d)));
main.append(entete('Contact', 'Une question, une idée, un bug ? On lit tout.'),
  h('div', { class: 'outils', style: 'max-width:900px;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr))' },
    lien('mailto:internatesupport@gmail.com', 'mail', 'Nous écrire', 'internatesupport@gmail.com'), lien('https://forms.gle/KzNnZrZNkXEyJFV16', 'msg', 'Envoyer un retour', 'Un petit formulaire, pour un bug ou une idée.'), lien('https://github.com/Crypthium123/INTERNATE', 'code', 'GitHub', 'Le code source. Les contributions sont bienvenues.'), lien('/aide', 'help', 'Aide', 'La réponse est peut-être déjà là.')),
  h('div', { class: 'texte-long' }, h('h2', {}, 'Pour un bug'), h('p', {}, 'Dis-nous sur quelle page tu étais, ce que tu as fait, ce qui s’est passé et ce que tu attendais. Une capture d’écran aide énormément.')));
