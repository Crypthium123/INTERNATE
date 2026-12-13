import '../../css/base.css';
import '../../css/app.css';
import { h } from '../core/dom.js';

document.body.append(h('main', { class: 'perdu aplat t-jaune' }, h('p', { class: 'gros', 'aria-hidden': 'true' }, '04/20'), h('h1', { class: 'h1' }, 'Hors sujet'), h('p', { class: '' }, 'Cette page n’existe pas, ou plus.'), h('a', { class: 'btn plein', href: '/' }, 'Revenir à l’accueil')));
