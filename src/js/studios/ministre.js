// Le simulateur d'économie : un pays, quinze ans, six leviers. Modèle volontairement simple.
import { studio, h, fill, btn, curseur, toile, trait, ecrit, chiffre, bloc, alea } from './socle.js';

const LEV = { impots: ['Impôts', 30, 60, 45, '% du PIB'], depenses: ['Dépenses publiques', 35, 65, 47, '% du PIB'], taux: ['Taux de la banque centrale', 0, 10, 3, '%'], ecole: ['École et recherche', 2, 12, 6, '% du PIB'], climat: ['Transition écologique', 0, 6, 2, '% du PIB'], salaire: ['Hausse du salaire minimum', 0, 10, 2, '%'] };
const SORT = [['Année calme', {}, 'Rien de spécial cette année.'], ['Crise financière', { g: -3, c: 1.6 }, 'Les banques vacillent, les entreprises n’investissent plus.'], ['Choc pétrolier', { i: 3, g: -1 }, 'Le prix de l’énergie double.'], ['Grande innovation', { g: 1.8 }, 'Une découverte française se vend dans le monde entier.'], ['Canicule et sécheresse', { g: -0.8, k: 2 }, 'Les récoltes sont perdues.'], ['Année calme', {}, 'Rien de spécial cette année.'], ['Les touristes affluent', { g: 0.9 }, 'Un grand événement sportif remplit les hôtels.']];
const neuf = () => ({ an: 2026, pib: 100, g: 1.2, i: 2, c: 7.5, dette: 100, deficit: -2, pop: 50, ineg: 30, climat: 60, capital: 0, l: { ...Object.fromEntries(Object.entries(LEV).map(([k, v]) => [k, v[3]])) }, h: [[2025, 1.2, 7.5, 2, 100, 50]], ev: ['Ta première année', 'Règle les six leviers, puis lance l’année.'] });
const b = (x, a, z) => Math.max(a, Math.min(z, x));
const n1 = (x) => (Math.round(x * 10) / 10 || 0).toLocaleString('fr-FR');

export default function ministre(zone, ctx) {
  const mem = ctx.memoire('ministre', { s: null, record: 0 });
  let S = mem.v.s && mem.v.s.l && Array.isArray(mem.v.s.h) ? mem.v.s : neuf();
  function annee() {
    const [nom, e, dit] = SORT[alea(0, SORT.length - 1)];
    const L = S.l;
    const totalDep = L.depenses;
    const relance = (totalDep - 47) * 0.16 - (L.impots - 45) * 0.14;
    S.capital += (L.ecole - 6) * 0.06 + (L.climat - 2) * 0.02;
    S.g = b(1.2 + relance - (L.taux - 3) * 0.32 + b(S.capital, -1.5, 2) - (S.c > 12 ? 0.3 : 0) + (e.g || 0) + (Math.random() - 0.5) * 0.5 - Math.max(0, S.dette - 130) * 0.015, -8, 7);
    S.i = b(S.i * 0.6 + 0.8 + (S.g - 1.2) * 0.35 - (L.taux - 3) * 0.28 + Math.max(0, L.salaire - 3) * 0.22 + (e.i || 0), -2, 18);
    S.c = b(S.c - (S.g - 1.2) * 0.42 + Math.max(0, L.salaire - 4) * 0.16 + (e.c || 0) - (L.ecole - 6) * 0.03, 2.5, 25);
    const croise = 1 + S.g / 100;
    S.pib *= croise;
    S.deficit = L.impots - totalDep - (L.ecole - 6) * 0.35 - (L.climat - 2) * 0.35 + (S.g - 1.2) * 0.45 - S.dette * Math.max(0, L.taux - 2) * 0.003;
    S.dette = b((S.dette / (croise * (1 + S.i / 100))) - S.deficit, 0, 300);
    S.ineg = b(S.ineg + (46 - L.impots) * 0.09 - (L.salaire - 2) * 0.14 - (L.ecole - 6) * 0.1 - (L.depenses - 47) * 0.07 + (S.c - 7.5) * 0.06, 15, 60);
    S.climat = b(S.climat + (L.climat - 2) * 1.7 - 1 - S.g * 0.2 - (e.k || 0), 0, 100);
    S.pop = b(S.pop * 0.55 + 24 + S.g * 2.2 - Math.max(0, S.i - 2.5) * 1.8 - (S.c - 7.5) * 1.5 - (L.impots - 45) * 0.8 + (L.salaire - 2) * 0.7 + (30 - S.ineg) * 0.4 + (S.climat - 60) * 0.06 + (L.depenses - 47) * 0.3 + (e.g || 0), 2, 98);
    S.h.push([S.an, S.g, S.c, S.i, S.dette, S.pop]);
    S.an += 1;
    S.ev = [nom, dit];
    mem.v.s = S;
    mem.ecrire();
    rendre();
  }
  const fini = () => (S.h.length >= 16 ? 'bilan' : S.pop < 12 ? 'renvoi' : S.dette > 240 ? 'faillite' : '');
  const note = () => Math.round(b(S.pop * 3 + (25 - S.c) * 8 + (220 - S.dette) * 1.1 + S.climat * 2 + (60 - S.ineg) * 3 + (S.pib - 100) * 3, 0, 1000));
  const t = toile((x, W, H) => {
    const bas = 170; const haut = 90;
    const F = [['Croissance', '#3ecf7f', -8, 8, 1], ['Chômage', '#ff6b5e', 0, 25, 2], ['Inflation', '#ffd43b', -4, 18, 3], ['Dette', '#b08cff', 0, 240, 4], ['Popularité', '#6d8dff', 0, 100, 5]];
    const cols = W > 720 ? 3 : W > 420 ? 2 : 1;
    const lg = Math.ceil(F.length / cols);
    const cw = (W - 48) / cols; const ch = (H - bas - haut) / lg;
    F.forEach(([n, c, mi, ma, k], i) => {
      const X = 24 + (i % cols) * cw; const Y = haut + Math.floor(i / cols) * ch;
      const w = cw - 14; const hh = ch - 14;
      x.fillStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.roundRect(X, Y, w, hh, 20); x.fill();
      const val = [0, S.g, S.c, S.i, S.dette, S.pop][k];
      x.font = '700 15px "Figtree Variable", sans-serif'; ecrit(x, '#c6c6cf', n, X + 18, Y + 28);
      x.font = `900 ${Math.min(42, hh * 0.3)}px "Gabarito Variable", sans-serif`; ecrit(x, c, `${n1(val)} %`, X + 18, Y + 30 + Math.min(42, hh * 0.3));
      const pts = S.h.map((v, j) => [X + 18 + (j / 15) * (w - 36), Y + hh - 14 - ((b(v[k], mi, ma) - mi) / (ma - mi)) * hh * 0.42]);
      x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
      if (pts.length > 1) trait(x, c, 4, pts);
      if (pts.length) { x.fillStyle = '#fff'; x.beginPath(); x.arc(...pts.at(-1), 6, 0, 7); x.fill(); }
      x.restore();
    });
  }, { hauteur: 560, label: 'Les indicateurs du pays' });
  t.el.classList.add('st-2d');
  const legende = h('div', { 'aria-live': 'polite' });
  const corps = h('div', { class: 'pile-v' });
  function rendre() {
    const f = fini();
    t.redessine();
    fill(legende, h('strong', {}, f === 'renvoi' ? 'Tu es renvoyé' : f === 'faillite' ? 'Le pays ne peut plus emprunter' : f ? 'Ton mandat est fini' : `${S.ev[0]}`), h('span', {}, f === 'renvoi' ? 'Trop impopulaire : le gouvernement tombe.' : f === 'faillite' ? 'La dette a fait fuir les prêteurs.' : f ? 'Quinze ans de pouvoir. Voici ton bilan.' : S.ev[1]));
    if (f) {
      const p = note();
      const rec = p > (mem.v.record || 0);
      if (rec) { mem.v.record = p; mem.ecrire(); }
      fill(corps, h('div', { class: 'st-chiffres' }, chiffre(p, 'points sur 1 000'), chiffre(mem.v.record, 'ton record')), bloc('Ton bilan', [[S.c < 7.5, 'Le chômage a baissé.', 'Le chômage a monté.'], [S.dette < 105, 'La dette est tenue.', 'La dette a gonflé.'], [S.ineg < 30, 'Le pays est plus égal.', 'Les inégalités ont augmenté.'], [S.climat > 60, 'Le climat va mieux.', 'Le climat s’est dégradé.'], [S.pib > 118, 'Le pays s’est enrichi.', 'La croissance a été molle.']].map(([o, a, z]) => h('p', {}, o ? `Réussi : ${a}` : `Raté : ${z}`))), btn('Recommencer', () => { S = neuf(); mem.v.s = S; mem.ecrire(); rendre(); }, 'reset', 'plein lg'));
      return;
    }
    const jour = () => { mem.v.s = S; mem.ecrire(); };
    fill(corps, h('div', { class: 'st-chiffres' }, chiffre(S.an, 'année'), chiffre(`${n1(S.pop)} %`, 'de popularité')), btn(`Lancer l’année ${S.an}`, annee, 'play', 'plein lg large'), bloc('Tes leviers', Object.entries(LEV).map(([k, [n, mi, ma, , u]]) => curseur(n, { min: mi, max: ma, pas: k === 'taux' ? 0.5 : 1, val: S.l[k], unite: u }, (v) => { if (S.l[k] !== v) { S.l[k] = v; jour(); } }))), h('div', { class: 'st-chiffres' }, chiffre(`${n1(-S.deficit)} %`, 'de déficit'), chiffre(`${n1(S.ineg)}`, 'inégalités (Gini)'), chiffre(Math.round(S.climat), 'climat, sur 100')),
      bloc('Comprendre', h('p', {}, 'Dépenser plus relance l’économie, mais creuse la dette. Monter les taux calme les prix, mais freine l’emploi. Aucun réglage n’est parfait : c’est tout le débat.'), h('p', { class: 'discret petit' }, 'Modèle très simplifié, fait pour réfléchir.')));
  }
  studio(zone, { scene: t.el, legende, panneau: [corps] });
  rendre();
}
