import '../../css/outils.css';
import { h, fill, icon, saisie, liste, champ, toast, erreur, pluriel } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { ouvrir } from '../core/store.js';
import { api } from '../core/api.js';
import { prefs } from '../core/prefs.js';
import { matieresTriees } from '../../data/referentiel.js';
import { devinerMatiere } from '../logic/agenda.js';
import { fiches, questions, nettoyer } from '../logic/generer.js';

const { main, user } = await outil('scanner');
const uid = () => Math.random().toString(36).slice(2, 10);
const zone = h('div', {});
main.append(zone);
let nom = '';
let matiereDe = 'mathematiques';

// ═══ Lecture des documents, entièrement dans le navigateur ═══
let ouvrier = null;
async function lecteur(suivi) {
  if (ouvrier) return ouvrier;
  const { createWorker } = await import('tesseract.js');
  ouvrier = await createWorker('fra', 1, { workerPath: `${location.origin}/lecture/worker.min.js`, corePath: `${location.origin}/lecture/tesseract-core-simd-lstm.wasm.js`, langPath: `${location.origin}/lecture`, workerBlobURL: false, logger: (m) => { if (m.status === 'recognizing text') suivi(m.progress); } });
  return ouvrier;
}
async function lireImage(source, suivi) {
  const img = source instanceof HTMLCanvasElement ? source : await createImageBitmap(source);
  const k = Math.min(1, 2400 / Math.max(img.width, img.height));
  const c = h('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return (await (await lecteur(suivi)).recognize(c)).data.text;
}
async function lirePdf(fichier, suivi) {
  const pdf = await import('pdfjs-dist');
  pdf.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).href;
  const tache = pdf.getDocument({ data: new Uint8Array(await fichier.arrayBuffer()) });
  const doc = await tache.promise;
  const out = [];
  const n = Math.min(doc.numPages, 40);
  if (doc.numPages > n) toast(`Je lis les ${n} premières pages.`);
  let scannees = 0;
  for (let p = 1; p <= n; p++) {
    const page = await doc.getPage(p);
    const { items } = await page.getTextContent();
    let t = '';
    let y = null;
    for (const it of items) {
      if (it.str === undefined) continue;
      const yy = it.transform[5];
      if (y !== null && Math.abs(yy - y) > 3 && !t.endsWith('\n')) t += '\n';
      y = yy;
      t += it.str + (it.hasEOL ? '\n' : '');
    }
    if (t.trim().length < 20 && scannees < 12) {
      scannees += 1;
      const v = page.getViewport({ scale: 2 });
      const c = h('canvas', { width: v.width, height: v.height });
      await page.render({ canvas: c, viewport: v }).promise;
      t = await lireImage(c, (k) => suivi((p - 1 + k) / n));
    }
    out.push(t);
    suivi(p / n);
  }
  await tache.destroy();
  return out.join('\n\n');
}
async function lireFichiers(l) {
  const jauge = h('i', { style: 'width:2%' });
  const etat = h('p', { 'aria-live': 'polite' }, 'Je lis ton document…');
  fill(zone, h('section', { class: 'carte lecture-cours' }, icon('scan'), h('h2', {}, 'Lecture en cours'), etat, h('div', { class: 'jauge' }, jauge), h('p', { class: 'discret petit' }, 'Tout se passe sur ton appareil. Une page en photo prend une dizaine de secondes.')));
  const out = [];
  let rates = 0;
  for (let i = 0; i < l.length; i++) {
    etat.textContent = l.length > 1 ? `Document ${i + 1} sur ${l.length}` : 'Je lis ton document…';
    const suivi = (k) => { jauge.style.width = `${Math.max(2, ((i + k) / l.length) * 100)}%`; };
    try {
      const f = l[i];
      if (!nom) nom = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 60);
      nom = nom.charAt(0).toUpperCase() + nom.slice(1);
      if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) out.push(await lirePdf(f, suivi));
      else if (/^text\//.test(f.type) || /\.(txt|md|csv)$/i.test(f.name)) out.push(await f.text());
      else if (/^image\//.test(f.type) || /\.(png|jpe?g|webp|gif)$/i.test(f.name)) out.push(await lireImage(f, suivi));
      else throw new Error();
    } catch (e) { if (e?.message) console.warn(e); rates += 1; }
    suivi(1);
  }
  const t = nettoyer(out.join('\n\n'));
  if (rates) toast(rates === l.length ? 'Je n’ai pas réussi à lire ce document.' : `${pluriel(rates, 'document illisible', 'documents illisibles')}.`, 'err');
  if (!t) { if (!rates) toast('Aucun texte trouvé. Essaie une photo plus nette, bien droite.', 'err'); depart(); return; }
  texte(t);
}

// ═══ 1. Le document ═══
function depart() {
  const f = h('input', { type: 'file', accept: 'image/*,.pdf,.txt,.md', multiple: true, hidden: true, onchange: () => { const l = [...f.files]; f.value = ''; if (l.length) lireFichiers(l.slice(0, 20)); } });
  const photo = h('input', { type: 'file', accept: 'image/*', capture: 'environment', hidden: true, onchange: () => { const l = [...photo.files]; photo.value = ''; if (l.length) lireFichiers(l); } });
  const depot = h('button', { class: 'depot-geant aplat t-rose', type: 'button', onclick: () => f.click() }, icon('camera'), h('strong', {}, 'Dépose une photo ou un PDF de ton cours'), h('span', {}, 'ou clique pour choisir. Plusieurs pages à la fois, c’est possible.'));
  depot.ondragover = (e) => { e.preventDefault(); depot.classList.add('survol'); };
  depot.ondragleave = () => depot.classList.remove('survol');
  depot.ondrop = (e) => { e.preventDefault(); depot.classList.remove('survol'); const l = [...e.dataTransfer.files]; if (l.length) lireFichiers(l.slice(0, 20)); };
  fill(zone, depot, h('div', { class: 'rang', style: 'margin-top:16px' }, h('button', { class: 'btn lg tactile', type: 'button', onclick: () => photo.click() }, icon('camera'), 'Prendre une photo'), h('button', { class: 'btn lg', type: 'button', onclick: () => texte('') }, icon('type'), 'Coller un texte'), user ? h('a', { class: 'btn lg', href: '/cours' }, icon('book'), 'Partir d’un de mes cours') : null), h('p', { class: 'discret', style: 'margin-top:18px;max-width:60ch' }, 'Marche bien avec un cours imprimé ou tapé. L’écriture à la main est mal reconnue : dans ce cas, colle ou tape le texte.'), f, photo);
}

// ═══ 2. Le texte, à relire ═══
function texte(t) {
  const z = saisie({ rows: 16, maxlength: 100000, 'aria-label': 'Texte du cours', placeholder: 'Mitose : division d’une cellule en deux cellules identiques.\nEn 1789, les États généraux sont réunis.\nLe noyau est un organite qui contient l’ADN.' });
  z.value = t;
  fill(zone, h('button', { class: 'retour', type: 'button', onclick: depart }, icon('left'), 'Changer de document'), h('section', { class: 'carte form' }, h('h2', {}, t ? 'Relis vite fait' : 'Colle ton cours'), h('p', { class: 'discret' }, 'Corrige les mots mal lus. Les meilleures fiches viennent des lignes « mot : définition ».'), z, h('div', { class: 'rang' }, h('button', { class: 'btn plein lg', type: 'button', onclick: () => {
    const l = fiches(z.value);
    if (!l.length) { toast('Je n’ai rien trouvé à apprendre là-dedans. Écris quelques lignes « mot : définition ».', 'err'); return; }
    matiereDe = devinerMatiere(`${nom} ${z.value.slice(0, 200)}`) || matiereDe;
    choisir(l, z.value);
  } }, icon('layers'), 'Trouver les fiches'))));
  if (!t) z.focus();
}

// ═══ 3. Le choix ═══
function choisir(l, source) {
  for (const c of l) c.garde = true;
  const titre = saisie({ maxlength: 60, value: nom, placeholder: 'Chapitre 3', required: true });
  const mat = liste(matieresTriees(user, prefs.matieres).map((m) => [m.id, m.nom]), matiereDe);
  const qcm = h('input', { type: 'checkbox', checked: questions(l).length >= 3 });
  const compte = h('b', {});
  const majCompte = () => { const n = l.filter((c) => c.garde).length; compte.textContent = pluriel(n, 'fiche gardée', 'fiches gardées'); bOk.disabled = !n; };
  const bOk = h('button', { class: 'btn plein lg', type: 'button', onclick: async () => {
    const g = l.filter((c) => c.garde && c.q.trim() && c.r.trim());
    const n = titre.value.trim() || 'Mon cours';
    bOk.disabled = true;
    try {
      const sf = await ouvrir('fiches', user, { paquets: [] });
      const df = Array.isArray(sf.data?.paquets) ? sf.data : { paquets: [] };
      df.paquets.unshift({ id: uid(), nom: n, matiere: mat.value, cartes: g.map((c) => ({ id: uid(), q: c.q, r: c.r, boite: 0, due: 0 })) });
      sf.save(df);
      let nq = 0;
      if (qcm.checked) {
        const qs = questions(g);
        nq = qs.length;
        if (nq) {
          const sq = await ouvrir('qcm', user, { qcm: [] });
          const dq = Array.isArray(sq.data?.qcm) ? sq.data : { qcm: [] };
          dq.qcm.unshift({ id: uid(), titre: n, questions: qs });
          sq.save(dq);
        }
      }
      fini(n, g.length, nq);
    } catch (e) { bOk.disabled = false; erreur(e); }
  } }, icon('check'), 'C’est bon');
  fill(zone, h('button', { class: 'retour', type: 'button', onclick: () => texte(source) }, icon('left'), 'Revoir le texte'), h('div', { class: 'carte form', style: 'margin-bottom:16px' }, h('div', { class: 'duo' }, champ('Nom du paquet', titre), champ('Matière', mat)), h('label', { class: 'case' }, qcm, 'Faire aussi un QCM')),
    h('p', { style: 'margin:0 0 12px' }, compte, ', décoche celles qui ne servent à rien.'),
    h('div', { class: 'cartes-trouvees' }, l.map((c) => { const q = saisie({ rows: 2, maxlength: 400, 'aria-label': 'Question', oninput: () => { c.q = q.value; } }); q.value = c.q; const r = saisie({ rows: 2, maxlength: 600, 'aria-label': 'Réponse', oninput: () => { c.r = r.value; } }); r.value = c.r; const el = h('div', { class: 'trouvee' }, h('label', { class: 'inter' }, h('input', { type: 'checkbox', checked: true, 'aria-label': 'Garder cette fiche', onchange: (e) => { c.garde = e.target.checked; el.classList.toggle('ecartee', !c.garde); majCompte(); } }), h('i', {})), q, r); return el; })),
    h('div', { class: 'barre-fin' }, bOk));
  majCompte();
}
function fini(n, nf, nq) {
  fill(zone, h('section', { class: 'tuile aplat t-vert fini' }, icon('check'), h('h2', {}, n), h('p', {}, `${pluriel(nf, 'fiche prête', 'fiches prêtes')}${nq ? ` et un QCM de ${pluriel(nq, 'question')}` : ''}. Internate te les repropose au bon moment.`), h('div', { class: 'rang' }, h('a', { class: 'btn plein lg', href: '/outils/fiches?reviser' }, icon('play'), 'Réviser maintenant'), nq ? h('a', { class: 'btn lg', href: '/outils/qcm' }, 'Voir le QCM') : null, h('button', { class: 'btn lg', type: 'button', onclick: () => { nom = ''; depart(); } }, 'Un autre cours'))));
}

// ═══ Depuis un cours d'Internate ═══
const cours = new URLSearchParams(location.search).get('cours');
if (cours && user) {
  try {
    const { course: c } = await api.get(`/courses/${encodeURIComponent(cours)}`);
    nom = c.title.slice(0, 60);
    matiereDe = c.matiere;
    const lisibles = (c.fichiers || []).filter((f) => /\.(pdf|png|jpe?g|webp|txt|md)$/i.test(f.name)).slice(0, 8);
    if (c.content.trim().length > 40 || !lisibles.length) texte(c.content);
    else lireFichiers(await Promise.all(lisibles.map(async (f) => { const r = await fetch(`/api/files/${f.id}`); if (!r.ok) throw new Error('Fichier introuvable.'); return new File([await r.blob()], f.name, { type: r.headers.get('content-type')?.split(';')[0] }); })));
  } catch (e) { erreur(e); depart(); }
} else depart();
