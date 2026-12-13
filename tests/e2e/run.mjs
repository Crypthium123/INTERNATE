// Parcours complet dans un vrai Chrome : npm run test:e2e
// Le serveur tourne à part, sur une base vide temporaire : tes données ne sont jamais touchées.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { controler } from './controle.mjs';

const PORT = 3299;
const URL_ = `http://localhost:${PORT}`;
const SHOTS = process.env.SHOTS || join(tmpdir(), 'internate-captures');
mkdirSync(SHOTS, { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'internate-e2e-'));
const srv = spawn(process.execPath, ['server/index.js', '--port', String(PORT)], { env: { ...process.env, INTERNATE_DATA: dir }, stdio: ['ignore', 'pipe', 'pipe'] });
let journal = '';
srv.stdout.on('data', (d) => { journal += d; });
srv.stderr.on('data', (d) => { journal += d; });
for (let i = 0; i < 60; i++) { try { await fetch(URL_); break; } catch { await new Promise((r) => { setTimeout(r, 100); }); } }

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const problemes = [];
let attendu = [];
async function contexte(opts = {}) {
  const ctx = await browser.newContext({ baseURL: URL_, locale: 'fr-FR', viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'], ...opts });
  ctx.on('page', (p) => {
    p.on('pageerror', (e) => problemes.push(`[${p.url()}] ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !attendu.some((x) => m.text().includes(x))) problemes.push(`[${p.url()}] ${m.text()}`); });
  });
  return ctx;
}
const ok = [];
async function etape(nom, fn) {
  try { await fn(); ok.push(nom); console.log(`✔ ${nom}`); } catch (e) { console.log(`✖ ${nom}\n   ${e.message.split('\n').slice(0, 6).join('\n   ')}`); problemes.push(`${nom} : ${e.message.split('\n')[0]}`); await Promise.all(browser.contexts().flatMap((c) => c.pages()).map((p, i) => p.screenshot({ path: join(SHOTS, `ECHEC-${ok.length}-${i}.png`) }).catch(() => {}))); if (process.env.STOP) throw e; }
}
const voir = (p, t) => p.getByText(t, { exact: false }).first().waitFor({ timeout: 5000 });
const toast = (p, t) => p.locator('.toast', { hasText: t }).first().waitFor({ timeout: 5000 });

async function inspecter(p, nom) { for (const x of await controler(p)) problemes.push(`${nom} : ${x}`); }
async function photo(p, nom) {
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(700);
  await p.screenshot({ path: join(SHOTS, `${nom}.png`) });
  await inspecter(p, nom);
}

const A = await contexte();
const B = await contexte();
const a = await A.newPage();
const b = await B.newPage();
let secours;
let coursId;
let classeUrl;

// ═══ Accès ═══
await etape('accueil', async () => { await a.goto('/'); await voir(a, 'T’as le cours de maths'); await a.waitForTimeout(1800); await photo(a, '01-accueil'); });
await etape('une page privée renvoie vers la connexion', async () => { await a.goto('/cours?matiere=svt'); await a.waitForURL(/connexion\?suite=/); await photo(a, '02-connexion'); });
async function inscrire(p, prenom, nom, email) {
  await p.goto('/inscription');
  await p.getByLabel('Prénom').fill(prenom);
  await p.getByLabel('Nom', { exact: true }).fill(nom);
  await p.getByLabel('Email').fill(email);
  await p.getByLabel('Mot de passe', { exact: true }).fill('Motdepasse1!');
  await p.getByRole('button', { name: 'Créer mon compte' }).click();
  await voir(p, 'code de secours');
  return (await p.locator('.secours').textContent()).trim();
}
await etape('inscription (admin) et code de secours', async () => { await a.goto('/inscription'); await photo(a, '03-inscription'); secours = await inscrire(a, 'Camille', 'Martin', 'camille@test.fr'); await photo(a, '04-code'); await a.getByText('Je l’ai noté').click(); await a.getByRole('link', { name: 'Continuer' }).click(); await a.waitForURL('**/tableau-de-bord'); await voir(a, 'Camille'); await photo(a, '05-bord-vide'); });
await etape('inscription de Noé', async () => { await inscrire(b, 'Noé', 'Petit', 'noe@test.fr'); });
attendu = ['409', '401', '403', '404', '429', '400'];
await etape('email déjà pris', async () => { const c = await contexte(); const p = await c.newPage(); await p.goto('/inscription'); await p.getByLabel('Prénom').fill('X'); await p.getByLabel('Nom', { exact: true }).fill('Y'); await p.getByLabel('Email').fill('noe@test.fr'); await p.getByLabel('Mot de passe', { exact: true }).fill('Motdepasse1!'); await p.getByRole('button', { name: 'Créer mon compte' }).click(); await voir(p, 'existe déjà'); await c.close(); });
await etape('mauvais mot de passe, puis code de secours', async () => {
  const c = await contexte(); const p = await c.newPage();
  await p.goto('/connexion'); await p.getByLabel('Email').fill('camille@test.fr'); await p.getByLabel('Mot de passe', { exact: true }).fill('faux-faux'); await p.getByRole('button', { name: 'Se connecter' }).click(); await voir(p, 'incorrect');
  await p.getByRole('link', { name: 'Mot de passe oublié' }).click(); await p.getByLabel('Email').fill('camille@test.fr'); await p.getByLabel('Code de secours').fill(secours.toLowerCase()); await p.getByLabel('Nouveau mot de passe', { exact: true }).fill('Nouveau-pass-22'); await p.getByRole('button', { name: 'Changer mon mot de passe' }).click(); await voir(p, 'Mot de passe changé'); await c.close();
});
await etape('la session précédente est fermée, on se reconnecte', async () => { await a.goto('/cours?matiere=svt'); await a.waitForURL(/connexion/); await a.getByLabel('Email').fill('camille@test.fr'); await a.getByLabel('Mot de passe', { exact: true }).fill('Nouveau-pass-22'); await a.getByRole('button', { name: 'Se connecter' }).click(); await a.waitForURL(/cours\?matiere=svt/); });

// ═══ Classes ═══
await etape('créer une classe, la rejoindre', async () => {
  await a.goto('/classes'); await voir(a, 'Pas encore de classe'); await photo(a, '10-classes-vide');
  await a.getByLabel('Nom de la classe').fill('Première G2'); await a.getByRole('button', { name: 'Créer', exact: true }).click(); await a.waitForURL(/classes\?id=/); classeUrl = a.url();
  const code = (await a.locator('.codeclasse b').textContent()).trim(); assert.equal(code.length, 6);
  await b.goto('/classes'); await b.getByLabel('Code de la classe').fill('AAAAAA'); await b.getByRole('button', { name: 'Rejoindre' }).click(); await toast(b, 'Aucune classe');
  await b.getByLabel('Code de la classe').fill(code.toLowerCase()); await b.getByRole('button', { name: 'Rejoindre' }).click(); await b.waitForURL(/classes\?id=/);
  await a.locator('.membre', { hasText: 'Noé' }).waitFor({ timeout: 5000 });
});
await etape('discussion en direct', async () => {
  await a.getByLabel('Ton message').fill('Salut ! <b>Tu</b> as le cours ?'); await a.keyboard.press('Enter');
  await b.locator('.msg .texte', { hasText: '<b>Tu</b>' }).waitFor({ timeout: 5000 });
  await b.getByLabel('Ton message').fill('Oui, je le mets tout de suite'); await b.keyboard.press('Enter');
  await a.locator('.msg .texte', { hasText: 'tout de suite' }).waitFor({ timeout: 5000 });
  await a.getByLabel('Ton message').fill('Merci !'); await a.keyboard.press('Enter'); await voir(b, 'Merci !'); await photo(a, '11-classe');
  await a.locator('.msg', { hasText: 'Merci !' }).hover(); await a.locator('.msg', { hasText: 'Merci !' }).getByLabel('Supprimer').click(); await a.locator('dialog').getByRole('button', { name: 'Supprimer' }).click();
  await b.locator('.msg', { hasText: 'Merci !' }).waitFor({ state: 'detached', timeout: 5000 });
});
await etape('non-lus', async () => { await b.goto('/classes'); await a.getByLabel('Ton message').fill('Tu es là ?'); await a.keyboard.press('Enter'); await b.locator('.classe .pastille').waitFor({ timeout: 5000 }); await b.locator('.classe').click(); await b.locator('.msg', { hasText: 'Tu es là' }).waitFor(); await b.waitForTimeout(300); await b.goto('/classes'); await b.waitForTimeout(500); assert.equal(await b.locator('.classe .pastille').count(), 0); });

// ═══ Cours ═══
await etape('publier un cours avec fichiers, formules', async () => {
  const pdf = join(dir, 'Suites (été).pdf'); writeFileSync(pdf, '%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF'); const exe = join(dir, 'virus.exe'); writeFileSync(exe, 'x');
  await a.goto('/cours?nouveau'); await a.locator('dialog').waitFor();
  await a.getByLabel('Titre').fill('Les suites arithmétiques'); await a.getByLabel('Matière', { exact: true }).last().selectOption('mathematiques'); await a.locator('dialog').getByLabel('Année').selectOption('1ere'); await a.locator('dialog').getByLabel('Spécialité').selectOption('Mathématiques');
  await a.getByLabel('Description').fill('Définition, terme général et somme.');
  await a.locator('dialog textarea').fill('## Définition\n\nUne suite est **arithmétique** si on ajoute toujours le même nombre $r$, la ==raison==.\n\n$$u_{n+1} = u_n + r$$\n\n### À retenir\n\n- Terme général : $u_n = u_0 + nr$\n- Exemple : 2, 5, 8\n  - ici $r = 3$\n\n| n | 0 | 1 | 2 |\n|---|---|---|---|\n| u | 2 | 5 | 8 |\n\n> Attention au premier terme !\n\n<img src=x onerror=alert(1)> [piège](javascript:alert(1)) https://fr.wikipedia.org/wiki/Suite');
  await a.locator('dialog').getByRole('button', { name: 'Aperçu' }).click(); await a.locator('dialog .katex').first().waitFor({ timeout: 8000 }); await photo(a, '12-editeur');
  await a.locator('dialog input[type=file]').setInputFiles([pdf, exe]); await toast(a, 'non accepté');
  await a.locator('dialog').getByRole('button', { name: 'Ma classe' }).click();
  await a.getByRole('button', { name: 'Publier' }).click(); await a.waitForURL(/cours\?id=/); coursId = new URL(a.url()).searchParams.get('id');
  await a.locator('.copie .katex').first().waitFor({ timeout: 8000 }); assert.equal(await a.locator('.copie img').count(), 0); assert.equal(await a.locator('.copie a[href^=javascript]').count(), 0); await photo(a, '13-cours');
  const r = await a.request.get(await a.locator('.fichier a').first().getAttribute('href')); assert.equal(r.status(), 200); assert.match(r.headers()['content-disposition'], /^inline/);
});
await etape('le camarade est prévenu, lit, commente', async () => {
  await b.locator('.barre .pastille').waitFor({ timeout: 5000 }); await b.getByRole('button', { name: /Notifications/ }).click(); await b.locator('.notifs li', { hasText: 'Nouveau cours' }).first().waitFor(); await photo(b, '14-notifs'); await b.locator('.notifs li a', { hasText: 'Nouveau cours' }).first().click(); await b.waitForURL(/cours\?id=/);
  await b.getByLabel('Ton commentaire').fill('Super clair, merci'); await b.keyboard.press('Enter'); await toast(b, 'publié'); await a.locator('.com', { hasText: 'Super clair' }).waitFor({ timeout: 5000 });
  await b.getByRole('button', { name: 'Marquer comme terminé' }).click(); await toast(b, '+10 XP');
});
await etape('signaler', async () => { await b.getByRole('button', { name: 'Signaler' }).first().click(); await b.locator('dialog').getByLabel(/ne va pas/).fill('Test du signalement'); await b.locator('dialog').getByRole('button', { name: 'Envoyer' }).click(); await toast(b, 'Merci'); });
await etape('modifier le cours', async () => { await a.getByRole('button', { name: 'Modifier' }).click(); await a.getByLabel('Titre').fill('Les suites arithmétiques (complet)'); await a.locator('dialog').getByRole('button', { name: 'Annuler' }).click(); await voir(a, 'Abandonner les changements'); await a.locator('dialog').last().getByRole('button', { name: 'Annuler' }).click(); await a.getByRole('button', { name: 'Enregistrer' }).click(); await toast(a, 'enregistré'); await voir(a, '(complet)'); await b.locator('h1', { hasText: '(complet)' }).waitFor({ timeout: 5000 }); });
await etape('liste, filtres, recherche', async () => {
  const cr = (d) => a.request.post('/api/courses', { headers: { 'X-Internate': '1' }, data: { title: 'x', filiere: 'generale', annee: '1ere', specialite: '', matiere: 'svt', visibility: 'public', description: '', content: 'Contenu', link: '', ...d } });
  for (const d of [{ title: 'La cellule et ses organites', description: 'Le schéma complet à connaître pour le contrôle, avec les légendes.', matiere: 'svt', annee: '2nde' }, { title: 'La Révolution française', matiere: 'histoire-geo', description: 'De 1789 à 1799.' }, { title: 'Le Cid, acte II', matiere: 'francais' }, { title: 'Present perfect ou prétérit ?', matiere: 'anglais', visibility: 'prive' }, { title: 'Python : les boucles', matiere: 'nsi', description: 'for, while, et les pièges.' }, { title: 'Offre et demande', matiere: 'ses' }]) assert.equal((await cr(d)).status(), 200);
  await a.goto('/cours'); await a.locator('.cours').nth(6).waitFor(); await photo(a, '15-cours-liste');
  await a.getByLabel('Rechercher un cours').fill('revolution'); await a.waitForTimeout(200); assert.equal(await a.locator('.cours').count(), 1); await a.getByRole('button', { name: 'Effacer les filtres' }).click(); await a.getByLabel('Matière').selectOption('svt'); assert.equal(await a.locator('.cours').count(), 1); assert.match(a.url(), /matiere=svt/); await a.getByRole('button', { name: 'Effacer les filtres' }).click();
  await b.goto('/cours'); await b.locator('.cours').nth(5).waitFor(); assert.equal(await b.getByText('Present perfect').count(), 0, 'le cours privé est caché');
});
await etape('tableau de bord rempli', async () => { await a.goto('/tableau-de-bord'); await a.locator('.livre').nth(3).waitFor(); await photo(a, '06-bord'); });
await etape('recherche globale Ctrl K', async () => { await a.keyboard.press('Control+k'); await a.keyboard.type('cellule'); await a.locator('.palette li', { hasText: 'La cellule' }).waitFor(); await photo(a, '07-palette'); await a.keyboard.press('Enter'); await a.waitForURL(/cours\?id=/); });

// ═══ Profil, admin ═══
await etape('profil', async () => { await a.goto('/profil'); await a.getByLabel('Présentation').fill('Fan de maths'); await a.locator('.couleurs label').nth(4).click(); await a.getByRole('button', { name: 'Enregistrer' }).click(); await toast(a, 'Profil enregistré'); await photo(a, '20-profil'); await a.goto('/parametres'); await a.getByRole('button', { name: 'Changer' }).click(); await a.getByLabel('Mot de passe actuel').fill('faux'); await a.getByLabel('Nouveau mot de passe', { exact: true }).fill('Encore-un-33'); await a.locator('dialog').getByRole('button', { name: 'Changer' }).click(); await toast(a, 'incorrect'); await a.keyboard.press('Escape'); const [d] = await Promise.all([a.waitForEvent('download'), a.getByRole('button', { name: 'Télécharger' }).click()]); assert.match(d.suggestedFilename(), /json$/); });
await etape('administration', async () => { await a.goto('/admin'); await voir(a, 'Test du signalement'); await photo(a, '21-admin'); await a.getByRole('button', { name: 'Ignorer' }).click(); await voir(a, 'Rien à signaler'); await b.goto('/admin'); await voir(b, 'Réservé aux administrateurs'); });
await etape('modération : tous les onglets, sanction, annonce', async () => {
  await a.goto('/admin');
  for (const n of ['Personnes', 'Contenus', 'Classes', 'Réglages', 'Journal']) { await a.locator('.mod-onglets').getByRole('button', { name: n }).click(); await a.locator('.mod-zone h2').first().waitFor(); await a.waitForTimeout(400); await photo(a, `22-mod-${n}`); }
  await a.locator('.mod-onglets').getByRole('button', { name: 'Personnes' }).click();
  await a.getByRole('button', { name: /Ouvrir le dossier/ }).first().click(); await a.locator('dialog.grande').waitFor(); await photo(a, '22-mod-dossier'); await a.keyboard.press('Escape');
  await a.getByRole('button', { name: /^Sanctionner / }).first().click(); await photo(a, '22-mod-sanction'); await a.locator('dialog').getByLabel('Raison').fill('Reste poli'); await a.locator('dialog').getByRole('button', { name: 'Appliquer' }).click(); await toast(a, 'Sanction appliquée');
  await a.locator('.mod-onglets').getByRole('button', { name: 'Réglages' }).click(); await a.getByLabel('Annonce').fill('Contrôle commun mardi'); await a.getByRole('button', { name: 'Publier' }).click(); await toast(a, 'Enregistré');
  const avert = b.locator('dialog', { hasText: 'Reste poli' }); await avert.waitFor({ timeout: 8000 }); await photo(b, '22-mod-averti'); await b.getByRole('button', { name: 'J’ai compris' }).click(); await voir(b, 'Contrôle commun mardi');
  await a.getByRole('button', { name: 'Retirer' }).click(); await toast(a, 'Enregistré');
});

// ═══ Outils ═══
await etape('calculatrice', async () => {
  await a.goto('/outils/calculatrice'); const e = a.getByLabel('Calcul', { exact: true }); await e.fill('2+3×4'); await voir(a, '= 14'); await e.press('Enter'); assert.equal(await a.locator('output').textContent(), '14');
  for (const t of ['+', '1']) await a.locator('.touches').getByRole('button', { name: t === '+' ? 'plus' : t, exact: true }).click(); assert.equal(await e.inputValue(), 'Ans+1'); await a.getByRole('button', { name: 'égal' }).click(); assert.equal(await a.locator('output').textContent(), '15');
  await e.press('7'); assert.equal(await e.inputValue(), '7'); await e.fill('sin(30)'); await a.getByRole('button', { name: 'Degrés' }).click(); await e.press('Enter'); assert.equal(await a.locator('output').textContent(), '0,5'); await a.getByRole('button', { name: 'Tout effacer' }).click(); await e.fill('1/0'); await e.press('Enter'); await voir(a, 'Division par zéro');
  await a.getByLabel('Fonction g').fill('sin(x)'); await a.getByLabel('Fonction h').fill('1/x'); await a.locator('.courbe').scrollIntoViewIfNeeded(); await photo(a, '30-calculatrice');
});
await etape('convertisseur', async () => { await a.goto('/outils/convertisseur'); await a.getByLabel('Valeur à convertir').fill('2,5'); assert.equal(await a.getByLabel('Valeur convertie').inputValue(), '0,0025'); await a.getByRole('button', { name: 'Température' }).click(); await a.getByLabel('Valeur à convertir').fill('-300'); await voir(a, 'zéro absolu'); await a.getByRole('button', { name: 'Vitesse' }).click(); await a.getByLabel('Valeur à convertir').fill('90'); assert.equal(await a.getByLabel('Valeur convertie').inputValue(), '25'); await photo(a, '31-convertisseur'); });
await etape('fiches', async () => {
  await a.goto('/outils/fiches'); await a.getByRole('button', { name: 'Nouveau paquet' }).first().click(); await a.getByLabel('Nom').fill('Vocabulaire'); await a.getByRole('button', { name: 'Créer' }).click();
  await a.keyboard.type('chat'); await a.keyboard.press('Tab'); await a.keyboard.type('cat'); await a.keyboard.press('Enter'); await a.keyboard.type('chien'); await a.keyboard.press('Tab'); await a.keyboard.type('dog');
  await a.getByRole('button', { name: 'Importer' }).click(); await a.locator('dialog textarea').fill('oiseau ; bird\n$x^2$ ; carré'); await a.locator('dialog').getByRole('button', { name: 'Importer' }).click(); await voir(a, '4 cartes'); await photo(a, '32-fiches-paquet');
  await a.getByRole('button', { name: 'Réviser' }).click(); await a.locator('.fiche').waitFor(); await photo(a, '33-fiches-revision');
  for (let i = 0; i < 4; i++) { await a.keyboard.press('Space'); await a.keyboard.press(i ? 'ArrowRight' : 'ArrowLeft'); } await a.waitForTimeout(150); await a.keyboard.press('Space'); await a.keyboard.press('ArrowRight'); await voir(a, '3/4'); await photo(a, '34-fiches-bilan'); await a.getByRole('button', { name: 'Terminer' }).click(); await a.locator('button.retour').click(); await voir(a, 'À jour'); await photo(a, '35-fiches');
  await a.waitForTimeout(800); await a.reload(); await voir(a, 'Vocabulaire');
});
await etape('QCM', async () => {
  await a.goto('/outils/qcm'); await a.getByRole('button', { name: 'Nouveau QCM' }).first().click(); await a.getByLabel('Titre du QCM').fill('Capitales'); await a.getByRole('textbox', { name: 'Question 1' }).fill('Capitale de l’Italie ?'); await a.getByLabel('Réponse 1', { exact: true }).fill('Rome'); await a.getByLabel('Réponse 2', { exact: true }).fill('Milan'); await a.getByRole('button', { name: 'Ajouter une question' }).click(); await a.getByRole('textbox', { name: 'Question 2' }).fill('Villes de France ?'); const q2 = a.locator('.question').nth(1); await q2.getByLabel('Réponse 1', { exact: true }).fill('Lyon'); await q2.getByLabel('Réponse 2', { exact: true }).fill('Lille'); await q2.getByLabel('La réponse 2 est juste').check(); await q2.getByLabel('Réponse 3', { exact: true }).fill('Rome'); await photo(a, '36-qcm-editeur');
  await a.getByRole('button', { name: 'C’est prêt' }).click(); await a.getByRole('button', { name: 'Jouer' }).click();
  for (let i = 0; i < 2; i++) { if (await a.getByText('Capitale de l’Italie').count()) { await a.locator('.qcm-reps button', { hasText: 'Milan' }).click(); await voir(a, 'Raté'); await photo(a, '37-qcm-jeu'); } else { for (const t of ['Lyon', 'Lille']) await a.locator('.qcm-reps button', { hasText: t }).click(); await a.getByRole('button', { name: 'Valider' }).click(); await voir(a, 'Juste'); } await a.getByRole('button', { name: /suivante|note/ }).click(); }
  await voir(a, '1/2'); await photo(a, '38-qcm-bilan');
});
await etape('pomodoro : continue d’une page à l’autre', async () => { await a.goto('/outils/pomodoro'); await a.getByRole('button', { name: 'Démarrer' }).click(); await a.waitForTimeout(1200); await photo(a, '39-pomodoro'); await a.goto('/cours'); await a.locator('.pomo').waitFor(); await photo(a, '40-pomodoro-flottant'); await a.evaluate(() => { const s = JSON.parse(localStorage['internate:pomodoro']); s.fin = Date.now() + 300; localStorage['internate:pomodoro'] = JSON.stringify(s); }); await toast(a, 'Session terminée'); await a.goto('/outils/pomodoro'); await voir(a, '1 session aujourd’hui'); });
await etape('moyenne', async () => { await a.goto('/outils/moyenne'); await a.getByRole('button', { name: 'Ajouter une matière' }).click(); await a.getByLabel('Nom de la matière').fill('Maths'); for (const [n, d, c] of [['12', '', ''], ['8', '10', '2']]) { await a.getByLabel('Note', { exact: true }).fill(n); await a.getByLabel('Barème').fill(d); await a.getByLabel('Coefficient de la note').fill(c); await a.keyboard.press('Enter'); } assert.equal(await a.locator('.grand-nombre').textContent(), '14,67'); await a.getByLabel('Je vise').fill('15'); await voir(a, '16/20'); await photo(a, '41-moyenne'); });
await etape('conjugueur', async () => { await a.goto('/outils/conjugueur'); await a.getByLabel('Verbe à conjuguer').fill('se lev'); await a.locator('.suggestions button', { hasText: 'lever' }).first().click(); await voir(a, 'me suis levé'); await a.getByRole('button', { name: 'Féminin' }).click(); await voir(a, 'me suis levée'); await photo(a, '42-conjugueur'); await a.getByLabel('Verbe à conjuguer').fill('mangeons'); await a.getByRole('button', { name: 'Conjuguer' }).click(); await voir(a, 'une forme du verbe manger'); await a.getByLabel('Verbe à conjuguer').fill('zzzzz'); await a.getByRole('button', { name: 'Conjuguer' }).click(); await voir(a, 'pas un verbe connu'); });
await etape('plan', async () => { await a.goto('/outils/plan'); await a.getByRole('button', { name: 'Modèles' }).click(); await a.getByRole('button', { name: /thèse, antithèse/ }).click(); await a.getByLabel('Sujet').fill('La liberté'); assert.equal(await a.locator('.plan-ligne').count(), 21); await a.locator('.plan-ligne input').nth(4).focus(); await a.keyboard.press('End'); await a.keyboard.press('Enter'); await a.keyboard.type('Ma nouvelle partie'); await a.keyboard.press('Tab'); assert.equal(await a.locator('.plan-ligne.n2 input').first().inputValue(), 'Ma nouvelle partie'); await photo(a, '43-plan'); await a.getByRole('button', { name: 'Annuler', exact: true }).click(); await a.getByRole('button', { name: 'Exporter' }).click(); await a.locator('dialog pre', { hasText: 'LA LIBERTÉ' }).waitFor(); await photo(a, '44-plan-export'); await a.keyboard.press('Escape'); });
await etape('analyseur', async () => { await a.goto('/outils/analyseur'); await a.getByLabel('Texte à analyser').fill('Si j’aurais su, je serais venu. La liberté est une idée importante : la liberté permet de choisir, et la liberté oblige. Malgré que ce soit difficile, il faut la défendre. Nous devons réfléchir à cette liberté qui nous est donnée.'); await voir(a, '« Si » n’aime pas'); await a.waitForTimeout(500); await photo(a, '45-analyseur'); await a.locator('.piege').first().click(); });
await etape('citations', async () => { await a.goto('/outils/citations'); await a.getByLabel('Rechercher une citation').fill('hugo'); await voir(a, '2 citations'); await a.locator('.citation .fav').first().click(); await a.getByLabel('Thème').selectOption('favoris'); assert.equal(await a.locator('.citation').count(), 1); await a.getByLabel('Rechercher une citation').fill(''); await a.getByLabel('Thème').selectOption(''); await photo(a, '46-citations'); });
await etape('tableau blanc', async () => {
  await a.goto('/outils/tableau-blanc'); const c = a.locator('.tb canvas'); await c.waitFor(); const r = await c.boundingBox(); const g = async (x1, y1, x2, y2) => { await a.mouse.move(r.x + x1, r.y + y1); await a.mouse.down(); await a.mouse.move(r.x + (x1 + x2) / 2, r.y + (y1 + y2) / 2 + 20, { steps: 8 }); await a.mouse.move(r.x + x2, r.y + y2, { steps: 8 }); await a.mouse.up(); };
  await g(100, 100, 300, 160); await a.keyboard.press('r'); await g(380, 90, 560, 200); await a.keyboard.press('o'); await a.getByLabel('Rouge').click(); await g(620, 90, 820, 200); await a.keyboard.press('a'); await g(300, 280, 560, 280); await a.keyboard.press('t'); await a.mouse.click(r.x + 120, r.y + 330); await a.waitForTimeout(150); await a.keyboard.type('La cellule'); await a.keyboard.press('Enter'); await photo(a, '47-tableau');
  await a.getByRole('button', { name: 'Annuler' }).click(); await a.getByRole('button', { name: 'Rétablir' }).click(); const [d] = await Promise.all([a.waitForEvent('download'), a.getByRole('button', { name: 'Télécharger' }).click()]); assert.equal(d.suggestedFilename(), 'tableau-internate.png');
  await a.waitForTimeout(900); const s = await (await a.request.get('/api/store/tableau')).json(); assert.equal(s.data.formes.length, 5);
});
await etape('outils sans compte', async () => { const c = await contexte(); const p = await c.newPage(); for (const t of ['fiches', 'calculatrice', 'pomodoro', 'tableau-blanc']) { await p.goto(`/outils/${t}`); await p.locator('h1').waitFor(); } await c.close(); });
await etape('agenda : devoir, emploi du temps, import', async () => {
  await a.goto('/agenda'); await voir(a, 'Rien à faire'); await a.getByRole('button', { name: 'Ajouter un devoir' }).first().click(); await a.getByLabel('Quoi ?').fill('Exercice 12 page 84'); await a.locator('dialog').getByRole('button', { name: 'Ajouter' }).click();
  await a.getByRole('button', { name: 'Ajouter un devoir' }).first().click(); await a.getByLabel('Quoi ?').fill('Contrôle sur les suites'); await a.getByLabel('Type').selectOption('controle'); await a.locator('dialog').getByRole('button', { name: 'Ajouter' }).click(); await a.locator('.tache').nth(1).waitFor(); await photo(a, '50-agenda');
  await a.getByRole('checkbox').first().click(); await voir(a, '1 tâche terminée');
  await a.getByRole('button', { name: 'Ma semaine' }).click(); await a.getByRole('button', { name: 'Ajouter un cours' }).click(); await a.locator('dialog').getByRole('button', { name: 'Ajouter' }).click(); await a.locator('.seance').waitFor();
  const d = new Date(); const j = new Date(d); j.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const c = (n, h1) => { const x = new Date(j); x.setDate(j.getDate() + n); return `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}T${h1}`; };
  const ev = [[1, '0900', '1000', 'Français'], [1, '1000', '1200', 'Physique-Chimie'], [2, '0800', '1000', 'Histoire-Géo'], [3, '1300', '1500', 'SVT'], [4, '1000', '1100', 'Anglais'], [4, '1400', '1600', 'NSI'], [0, '1000', '1200', 'Philosophie']].map(([n, x, y, t]) => `BEGIN:VEVENT\r\nSUMMARY:${t}\r\nDTSTART:${c(n, x)}00\r\nDTEND:${c(n, y)}00\r\nLOCATION:B204\r\nEND:VEVENT`).join('\r\n');
  await a.locator('input[type=file]').setInputFiles({ name: 'edt.ics', mimeType: 'text/calendar', buffer: Buffer.from(`BEGIN:VCALENDAR\r\n${ev}\r\nEND:VCALENDAR`) }); await toast(a, '7 cours importés'); await a.locator('.seance').nth(7).waitFor(); await photo(a, '51-semaine');
});
await etape('sites : recherche partout, site perso, favori', async () => {
  await a.goto('/sites'); await photo(a, '52-sites'); await a.getByLabel('Notion à chercher').fill('mitose'); await a.keyboard.press('Enter'); await voir(a, '« mitose » ailleurs'); assert.match(await a.locator('.partout a', { hasText: 'Wikipédia' }).getAttribute('href'), /search=mitose/); await photo(a, '53-recherche');
  await a.getByRole('button', { name: 'Ajouter un site', exact: true }).click(); await a.getByLabel('Nom').fill('Pronote'); await a.getByLabel('Adresse').fill('javascript:alert(1)'); await a.locator('dialog').getByRole('button', { name: 'Ajouter' }).click(); await toast(a, 'ne marche pas'); await a.getByLabel('Adresse').fill('lycee.example.fr/pronote'); await a.locator('dialog').getByRole('button', { name: 'Ajouter' }).click(); await a.locator('.site', { hasText: 'Pronote' }).first().waitFor();
  await a.getByRole('button', { name: 'Lumni en favori' }).click(); await a.waitForTimeout(800); await a.reload(); await a.locator('.section').last().waitFor(); assert.equal(await a.getByRole('button', { name: 'Lumni en favori' }).getAttribute('aria-pressed'), 'true');
});
await etape('matières', async () => { await a.goto('/matieres'); await a.locator('.livre').nth(14).waitFor(); await photo(a, '54-matieres'); await a.goto('/matieres?m=mathematiques'); await a.locator('.resumes').waitFor(); await photo(a, '55-matiere'); await a.goto('/outils'); await a.locator('.to').nth(10).waitFor(); assert.equal(await a.locator('h1').textContent(), 'Outils'); await photo(a, '56-outils'); });
await etape('paramètres : tous les réglages prennent effet et restent', async () => {
  await a.goto('/parametres'); await photo(a, '57-parametres'); const html = (k) => a.evaluate((x) => document.documentElement.dataset[x], k);
  await a.locator('.couleurs label').nth(3).click(); assert.equal(await html('accent'), 'rose'); await a.locator('.themes label').nth(1).click(); assert.equal(await html('theme'), 'jour');
  for (const [b, k, v] of [['Très grande', null], ['Lisible', 'police', 'lisible'], ['Compact', 'densite', 'compact'], ['Icônes seules', 'lateral', 'icones'], ['Unies', 'couvertures', 'unies']]) { await a.getByRole('button', { name: b }).click(); if (k) assert.equal(await html(k), v); }
  await a.locator('.inter').nth(0).click(); assert.equal(await html('contraste'), 'fort'); await photo(a, '58-parametres-change'); await a.waitForTimeout(600); await a.evaluate(() => localStorage.removeItem('internate:prefs')); await a.goto('/tableau-de-bord'); await a.locator('h1').waitFor(); assert.equal(await html('accent'), 'rose', 'les réglages reviennent du compte'); await photo(a, '59-bord-change');
  await a.goto('/parametres'); await a.getByLabel('Chercher un réglage').fill('sonnerie'); assert.equal(await a.locator('.reglage:visible').count(), 1); await a.getByLabel('Chercher un réglage').fill(''); await a.getByLabel('Nouveaux cours', { exact: true }).locator('..').click(); await a.getByRole('button', { name: 'Réinitialiser' }).click(); await Promise.all([a.waitForEvent('load'), a.locator('dialog').getByRole('button', { name: 'Réinitialiser' }).click()]); await a.locator('h1').waitFor(); assert.equal(await html('accent'), undefined); assert.equal(await html('theme'), 'nuit');
});
const COURS_PHOTO = ['Mitose : division d’une cellule mère en deux cellules filles', 'Chromosome : filament qui porte les gènes', 'Génome : ensemble des gènes d’un individu', 'Noyau : compartiment qui contient l’ADN', 'Ribosome : organite qui fabrique les protéines'];
await etape('photo en fiches : une vraie image est lue', async () => {
  const x = await a.context().newPage(); await x.setViewportSize({ width: 1000, height: 560 }); await x.setContent(`<div style="font:28px Arial;padding:40px;line-height:2;background:#fff;color:#000"><h1>SVT chapitre 2</h1>${COURS_PHOTO.join('<br>')}</div>`); const img = await x.screenshot(); const pdf = await x.pdf(); await x.close();
  await a.goto('/outils/scanner'); await photo(a, '60-scanner'); await a.locator('input[type=file]').first().setInputFiles({ name: 'svt_chapitre_2.png', mimeType: 'image/png', buffer: img });
  await a.getByRole('heading', { name: 'Relis vite fait' }).waitFor({ timeout: 60000 }); const t = await a.getByLabel('Texte du cours').inputValue(); for (const k of ['Mitose', 'Chromosome', 'Ribosome']) assert.ok(t.includes(k), `lu : ${t}`);
  await a.getByRole('button', { name: 'Trouver les fiches' }).click(); await a.locator('.trouvee').nth(4).waitFor(); await photo(a, '61-fiches-trouvees');
  await a.locator('.trouvee .inter').nth(4).click(); await voir(a, '4 fiches gardées'); await a.getByRole('button', { name: 'C’est bon' }).click(); await voir(a, '4 fiches prêtes et un QCM de 4 questions'); await photo(a, '62-fiches-faites');
  await a.getByRole('link', { name: 'Réviser maintenant' }).click(); await a.waitForURL(/fiches/); await a.waitForTimeout(600); await photo(a, '63-reviser');
  await a.goto('/outils/scanner'); await a.locator('input[type=file]').first().setInputFiles({ name: 'cours.pdf', mimeType: 'application/pdf', buffer: pdf }); await a.getByRole('heading', { name: 'Relis vite fait' }).waitFor({ timeout: 30000 }); assert.match(await a.getByLabel('Texte du cours').inputValue(), /Ribosome : organite/);
  await a.goto('/outils/scanner'); await a.locator('input[type=file]').first().setInputFiles({ name: 'x.zip', mimeType: 'application/zip', buffer: Buffer.from('x') }); await toast(a, 'pas réussi'); await a.locator('.depot-geant').waitFor();
  await a.goto(`/cours?id=${coursId}`); await a.getByRole('link', { name: 'En faire des fiches' }).click(); await a.getByLabel('Texte du cours').waitFor({ timeout: 60000 });
});
const classeId = new URL(classeUrl, URL_).searchParams.get('id');
await etape('classe : un devoir noté par l’un arrive chez l’autre', async () => {
  await a.goto(`/travail?id=${classeId}`); await voir(a, 'Aucun devoir à venir'); await photo(a, '64-travail-vide'); await b.goto('/planning'); await b.locator('h1').waitFor();
  await a.getByRole('button', { name: 'Noter un devoir' }).click(); await a.getByLabel('Quoi ?').fill('Contrôle sur la mitose'); await a.getByLabel('Type').selectOption('controle'); await a.getByLabel('Matière').selectOption('svt'); await a.getByLabel('Pour quand ?').fill(new Date(Date.now() + 6 * 864e5).toISOString().slice(0, 10)); await a.getByRole('button', { name: 'Noter pour la classe' }).click(); await toast(a, 'toute la classe');
  await b.locator('.etape h3', { hasText: 'Contrôle sur la mitose' }).waitFor({ timeout: 6000 }); await photo(b, '65-planning');
  await b.getByRole('button', { name: 'C’est fait' }).first().click(); await toast(b, 'Séance faite'); await photo(b, '66-planning-fait');
  await b.getByRole('button', { name: 'Mon temps libre', exact: true }).click(); await photo(b, '67-dispo'); await b.locator('dialog').getByRole('button', { name: 'Recalculer' }).click();
  await b.goto('/agenda'); await voir(b, 'Contrôle sur la mitose');
  await a.getByRole('button', { name: 'Partager les miens' }).click(); await a.locator('dialog').getByRole('button', { name: 'Partager' }).click(); await toast(a, 'Partagé'); await b.goto(`/travail?id=${classeId}`); await b.getByRole('button', { name: 'Prendre' }).first().click(); await toast(b, 'Ajouté'); await photo(b, '68-travail');
  await b.getByRole('button', { name: 'J’étais absent' }).click(); await b.getByRole('button', { name: 'Qu’est-ce que j’ai raté ?' }).click(); await b.locator('dialog').getByText('Devoirs donnés').waitFor(); await photo(b, '69-absent'); await b.keyboard.press('Escape');
});
await etape('classe : quiz en direct à deux', async () => {
  await a.getByRole('button', { name: 'Quiz en direct' }).first().click(); await a.locator('dialog').getByRole('button', { name: 'Continuer' }).click(); await a.locator('dialog').getByRole('button', { name: 'Ouvrir la salle' }).click(); await a.waitForURL(/quiz\?id=/);
  await b.locator('.quiz-ouvert').click(); await b.waitForURL(/quiz\?id=/); await b.getByRole('button', { name: 'Rejoindre' }).click(); await voir(b, 'Tu es dedans'); await a.locator('.joueur').waitFor(); await photo(a, '70-quiz-salle'); await photo(b, '71-quiz-joueur');
  await a.getByRole('button', { name: 'Démarrer' }).click(); await b.locator('.qcm-reps button').first().waitFor(); await photo(b, '72-quiz-question'); await b.locator('.qcm-reps button').first().click(); await b.locator('.qcm-reps .juste').waitFor(); await photo(b, '73-quiz-reponse');
  for (let i = 0; i < 3; i++) { await a.getByRole('button', { name: 'Question suivante' }).click(); await b.locator('.qcm-reps button:enabled').first().click(); await a.locator('.qcm-reps .juste').waitFor(); }
  await a.getByRole('button', { name: 'Voir le podium' }).click(); await b.locator('.podium li').waitFor(); await voir(b, 'Tu gagnes !'); await photo(b, '74-quiz-fin');
});
await etape('un cours dans la conversation', async () => {
  await a.goto(classeUrl); await a.getByRole('button', { name: 'Envoyer un cours' }).click(); await a.locator('.choix-cours button').first().waitFor(); await photo(a, '74a-envoyer-cours');
  const n = await a.locator('.choix-cours button:enabled').count(); assert.ok(n > 0, 'aucun cours à envoyer');
  await a.locator('.choix-cours button:enabled').first().click(); await a.locator('.msg .carte-cours strong').last().waitFor(); await a.waitForTimeout(500); assert.notEqual(await a.locator('.carte-cours strong').last().textContent(), 'Cours indisponible');
  await a.getByLabel('Ton message').fill('Regarde https://fr.wikipedia.org/wiki/Mitose, et /cours?id=inconnu <b>x</b>'); await a.keyboard.press('Enter'); await a.locator('.carte-cours.perdue').waitFor();
  assert.equal(await a.locator('.msg .texte a[target=_blank]').last().getAttribute('href'), 'https://fr.wikipedia.org/wiki/Mitose'); assert.equal(await a.locator('.msg .texte b:not(.num)').count(), 0); await photo(a, '74b-cours-conv');
  await b.goto(classeUrl); await b.locator('a.carte-cours').last().waitFor(); await b.waitForTimeout(500); await photo(b, '74f-conv-recue'); await b.locator('a.carte-cours[href]').last().click(); await b.waitForURL(/cours\?id=/); await b.locator('h1').first().waitFor(); await b.waitForTimeout(400); assert.ok(!/introuvable/i.test(await b.locator('main').innerText()));
});
await etape('outils : matière, page, recherche, mémoire du compte', async () => {
  await a.goto('/matieres?m=nsi'); await a.locator('.tl').first().waitFor(); await photo(a, '74c-matiere-nsi'); await a.locator('.tl', { hasText: 'Python' }).click(); await a.waitForURL(/labo\?o=python&m=nsi/); await a.locator('.lab-code').waitFor(); await photo(a, '74d-python');
  await a.goto('/outils'); await photo(a, '74e-outils'); await a.keyboard.press('Control+k'); await a.locator('.palette input').fill('croquis'); await a.keyboard.press('Enter'); await a.waitForURL(/o=croquis/); await a.locator('.lab-croquis').waitFor();
  await a.goto('/labo?o=parcoursup'); await a.getByLabel('Ma lettre').fill('Une lettre'); await a.waitForTimeout(900); await a.evaluate(() => localStorage.clear()); await a.reload(); await a.waitForTimeout(600); assert.equal(await a.getByLabel('Ma lettre').inputValue(), 'Une lettre');
  await a.goto('/labo?o=figures&m=francais'); await a.getByRole('button', { name: 'En faire des fiches' }).click(); await toast(a, 'fiches ajoutées'); await a.goto('/labo?o=nimporte'); await a.waitForURL(/outils/);
});
await etape('simulateur de bac', async () => {
  await a.goto('/outils/bac'); await photo(a, '75-bac-vide'); await a.getByLabel('Français, écrit, coef. 5').fill('13'); await a.getByLabel('Français, oral, coef. 5').fill('15,5'); await a.getByLabel('Mathématiques, coef. 2').fill('25'); assert.equal(await a.getByLabel('Mathématiques, coef. 2').getAttribute('aria-invalid'), 'true'); await a.getByLabel('Mathématiques, coef. 2').fill('9'); await voir(a, 'sur 12 % du bac'); await photo(a, '76-bac'); await a.waitForTimeout(700); await a.reload(); await voir(a, 'sur 12 % du bac');
  await a.goto('/tableau-de-bord'); await a.locator('h1').waitFor(); await photo(a, '77-bord');
});
await etape('écouter un cours', async () => { await a.goto(`/cours?id=${coursId}`); const x = a.getByRole('button', { name: 'Écouter' }); if (await x.count()) { await x.click(); await a.waitForTimeout(300); const y = a.getByRole('button', { name: 'Arrêter' }); if (await y.count()) await y.click(); } else throw new Error('pas de bouton Écouter'); });
await etape('mode focus, thème jour', async () => { await a.goto('/cours'); await a.getByRole('button', { name: 'Mode focus' }).click(); assert.equal(await a.locator('.lateral').isVisible(), false); await a.keyboard.press('Escape'); assert.equal(await a.locator('.lateral').isVisible(), true); await a.getByRole('button', { name: 'Passer en mode jour' }).click(); });
for (const [n, u] of [['accueil', '/'], ['bord', '/tableau-de-bord'], ['cours', '/cours'], ['lecture', null], ['classe', 'classe'], ['classes', '/classes'], ['profil', '/profil'], ['agenda', '/agenda'], ['planning', '/planning'], ['travail', `/travail?id=${new URL(classeUrl, URL_).searchParams.get('id')}`], ['scanner', '/outils/scanner'], ['bac', '/outils/bac'], ['matieres', '/matieres'], ['matiere', '/matieres?m=svt'], ['sites', '/sites'], ['parametres', '/parametres'], ['outils', '/outils'], ['admin', '/admin'], ['aide', '/aide'], ['contact', '/contact'], ['legal', '/legal'], ['404', '/nimporte'], ['calculatrice', '/outils/calculatrice'], ['fiches', '/outils/fiches'], ['plan', '/outils/plan'], ['pomodoro', '/outils/pomodoro'], ['moyenne', '/outils/moyenne'], ['analyseur', '/outils/analyseur'], ['conjugueur', '/outils/conjugueur?verbe=finir'], ['citations', '/outils/citations'], ['qcm', '/outils/qcm'], ['tableau-blanc', '/outils/tableau-blanc'], ['convertisseur', '/outils/convertisseur']]) await etape(`mode jour : ${n}`, async () => { await a.goto(u === null ? `/cours?id=${coursId}` : u === 'classe' ? classeUrl : u); await a.locator('h1').first().waitFor(); await a.waitForTimeout(300); await photo(a, `60-jour-${n}`); });
await a.goto('/cours'); await a.getByRole('button', { name: 'Passer en mode nuit' }).click(); await a.waitForTimeout(600);

// ═══ Téléphone ═══
const M = await contexte({ viewport: { width: 375, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, storageState: await A.storageState() });
const m = await M.newPage();
for (const [n, u] of [['accueil', '/'], ['connexion', null], ['bord', '/tableau-de-bord'], ['cours', '/cours'], ['lecture', `/cours?id=${coursId}`], ['classes', '/classes'], ['classe', classeUrl], ['profil', '/profil'], ['agenda', '/agenda'], ['planning', '/planning'], ['travail', `/travail?id=${new URL(classeUrl, URL_).searchParams.get('id')}`], ['scanner', '/outils/scanner'], ['bac', '/outils/bac'], ['matieres', '/matieres'], ['matiere', '/matieres?m=svt'], ['sites', '/sites'], ['parametres', '/parametres'], ['outils', '/outils'], ['admin', '/admin'], ['aide', '/aide'], ...['calculatrice', 'convertisseur', 'fiches', 'qcm', 'pomodoro', 'moyenne', 'plan', 'analyseur', 'citations', 'tableau-blanc'].map((x) => [x, `/outils/${x}`]), ['conjugueur', '/outils/conjugueur?verbe=aller']]) if (u) await etape(`mobile : ${n}`, async () => { await m.goto(u); await m.locator('h1').first().waitFor(); await m.waitForTimeout(400); await photo(m, `80-mobile-${n}`); });
await etape('mobile : menu', async () => { await m.goto('/cours'); await m.getByRole('button', { name: 'Ouvrir le menu' }).click(); await m.waitForTimeout(350); await m.screenshot({ path: join(SHOTS, '81-mobile-menu.png') }); await m.keyboard.press('Escape'); await m.getByRole('button', { name: 'Ajouter un cours' }).click(); await photo(m, '82-mobile-editeur'); });
for (const w of [320, 768, 1024]) await etape(`largeur ${w}`, async () => { await m.setViewportSize({ width: w, height: 800 }); for (const u of ['/', '/planning', '/outils/scanner', '/outils/bac', `/travail?id=${new URL(classeUrl, URL_).searchParams.get('id')}`, '/tableau-de-bord', '/cours', `/cours?id=${coursId}`, classeUrl, '/profil', '/agenda', '/matieres?m=mathematiques', '/sites?q=mitose', '/parametres', '/outils/calculatrice', '/outils/moyenne', '/outils/plan', '/outils/tableau-blanc', '/outils/pomodoro']) { await m.goto(u); await m.locator('h1').first().waitFor(); await m.waitForTimeout(200); await inspecter(m, `largeur ${w} ${u}`); } });

// ═══ Fin de vie ═══
await etape('serveur coupé puis revenu : bannière', async () => { await b.goto('/cours'); await b.locator('.cours').first().waitFor(); attendu.push('ERR_'); await B.setOffline(true); await b.evaluate(() => fetch('/api/me').catch(() => {})); await B.setOffline(false); });
await etape('quitter la classe, supprimer le cours, déconnexion', async () => {
  await b.goto(classeUrl); await b.getByRole('button', { name: 'Quitter la classe' }).click(); await b.locator('dialog').getByRole('button', { name: 'Quitter' }).click(); await b.waitForURL(/classes$/); await b.goto(`/cours?id=${coursId}`); await voir(b, 'Cours introuvable');
  await a.goto(`/cours?id=${coursId}`); await a.getByRole('button', { name: 'Supprimer', exact: true }).click(); await a.locator('dialog').getByRole('button', { name: 'Supprimer' }).click(); await a.waitForURL(/cours$/);
  await b.goto('/parametres'); await b.getByRole('button', { name: 'Supprimer', exact: true }).click(); await b.getByLabel('Ton mot de passe').fill('Motdepasse1!'); await b.getByRole('button', { name: 'Supprimer définitivement' }).click(); await b.waitForURL(URL_ + '/');
  await a.goto('/tableau-de-bord'); await a.getByRole('button', { name: 'Se déconnecter' }).click(); await a.waitForURL(/connexion/);
});

await browser.close();
if (srv.exitCode !== null) problemes.push(`Le serveur s’est arrêté tout seul : ${journal}`);
else { const fin = new Promise((r) => { srv.on('exit', r); }); srv.kill(); await fin; }
try { rmSync(dir, { recursive: true, force: true }); } catch { /* Windows garde parfois un fichier ouvert */ }
if (/\[(GET|POST|PUT|PATCH|DELETE) /.test(journal)) problemes.push(`Erreur serveur : ${journal}`);
console.log(`\n${ok.length} étapes réussies.`);
if (problemes.length) { console.log(`\n${problemes.length} problème(s) :`); for (const x of [...new Set(problemes)]) console.log(`  - ${x}`); process.exit(1); }
