// Cartes de sites et recherche sur plusieurs sites, partagées entre les pages Sites, Matières et le tableau de bord.
import { h, icon } from './dom.js';
import { prefs } from './prefs.js';
import { SITES, MOTEURS, adresse, chercherSur } from '../../data/sites.js';
import { matiere } from '../../data/referentiel.js';

const TEINTES = { cours: 'bleu', exos: 'vert', dico: 'orange', outil: 'cyan', sup: 'bleu', lycee: 'violet', aides: 'rose', perso: 'jaune' };
export const lienExterne = (url, props, ...enfants) => h('a', { ...props, href: url, rel: 'noopener noreferrer', target: prefs.nouvelOnglet ? '_blank' : null }, enfants);
export const tousLesSites = (perso = []) => [...perso.filter((p) => p && p.id && p.nom && adresse(p.url)).map((p) => ({ ...p, url: adresse(p.url), cat: 'perso', desc: new URL(adresse(p.url)).hostname.replace(/^www\./, ''), mats: p.mat ? [p.mat] : [] })), ...SITES];
export const teinteSite = (s) => (s.mats.length === 1 ? matiere(s.mats[0]).teinte : TEINTES[s.cat]);
export const initiale = (s) => h('span', { class: 'initiale', 'aria-hidden': 'true' }, s.nom.replace(/^(L’|Le |La |Les )/i, '')[0].toUpperCase());
/** Les liens qui lancent la même recherche sur chaque site. */
export const recherchePartout = (mots, sites) => h('ul', { class: 'partout' }, h('li', {}, lienExterne(MOTEURS[prefs.moteur]?.[1] + encodeURIComponent(mots), { class: 't-jaune' }, h('span', { class: 'initiale' }, icon('search')), h('strong', {}, MOTEURS[prefs.moteur]?.[0]), icon('ext'))),
  sites.map((s) => h('li', {}, lienExterne(chercherSur(s, mots, prefs.moteur), { class: `t-${teinteSite(s)}` }, initiale(s), h('strong', {}, s.nom), icon('ext')))));
