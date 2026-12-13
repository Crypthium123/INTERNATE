// Les dialogues : une situation, on choisit sa réplique, on l'écoute.
import { studio, h, fill, icon, btn, parler, melanger, chiffre, bloc, versFiches, ecoute } from './socle.js';

// [ce que dit l'autre, traduction, bonne réponse, traduction, mauvaise 1, mauvaise 2, pourquoi]
const S = {
  anglais: ['en-GB', {
    'Au café': ['☕', 'bleu', [
      ['Hi there! What can I get you?', 'Bonjour ! Qu’est-ce que je vous sers ?', 'I’d like a hot chocolate, please.', 'Je voudrais un chocolat chaud, s’il vous plaît.', 'I want a hot chocolate.', 'I like a hot chocolate, please.', '« I’d like » (je voudrais) est poli ; « I like » veut dire j’aime.'],
      ['Sure! For here or to take away?', 'Bien sûr ! Sur place ou à emporter ?', 'To take away, please.', 'À emporter, s’il vous plaît.', 'For take, please.', 'Yes, please.', 'La question propose un choix : on ne répond pas par oui.'],
      ['Anything else?', 'Autre chose ?', 'No, that’s all, thanks.', 'Non, c’est tout, merci.', 'No, it’s finish.', 'No, I don’t.', '« That’s all » est l’expression toute faite.'],
      ['That’s three pounds fifty.', 'Ça fait trois livres cinquante.', 'Can I pay by card?', 'Je peux payer par carte ?', 'Can I pay with the card bank?', 'I can pay in card?', 'On dit « by card » et le verbe passe avant le sujet dans une question.'],
      ['Of course. Have a nice day!', 'Bien sûr. Bonne journée !', 'Thanks, you too!', 'Merci, vous aussi !', 'Thanks, me too!', 'You’re welcome!', '« You too » renvoie le souhait à l’autre.']]],
    'Un entretien': ['💼', 'vert', [
      ['Thanks for coming. Can you tell me about yourself?', 'Merci d’être venu. Parlez-moi de vous.', 'I’m a second-year student and I’ve been studying biology since 2025.', 'Je suis en deuxième année et j’étudie la biologie depuis 2025.', 'I am studying biology since 2025.', 'I study biology for 2025.', 'Une action commencée dans le passé et qui dure : present perfect avec « since ».'],
      ['What are your main strengths?', 'Quelles sont vos principales qualités ?', 'I’m reliable and I learn quickly.', 'Je suis fiable et j’apprends vite.', 'I’m sensible and I learn quick.', 'I have reliability fast.', '« Sensible » veut dire raisonnable, et l’adverbe de « quick » est « quickly ».'],
      ['Have you ever worked in a team?', 'Avez-vous déjà travaillé en équipe ?', 'Yes, I organised a student event last year.', 'Oui, j’ai organisé un événement étudiant l’an dernier.', 'Yes, I have organised an event last year.', 'Yes, I organise an event last year.', 'Avec « last year », l’action est finie : prétérit.'],
      ['When could you start?', 'Quand pourriez-vous commencer ?', 'I’m available from the 1st of June.', 'Je suis disponible à partir du 1er juin.', 'I’m disponible from June.', 'I will can start in June.', '« Will can » n’existe pas : on dit « I could » ou « I’ll be able to ».'],
      ['Do you have any questions?', 'Avez-vous des questions ?', 'Yes, what does a typical day look like?', 'Oui, à quoi ressemble une journée type ?', 'Yes, how looks a typical day?', 'No, it’s good for me.', 'On demande « what … look like » avec l’auxiliaire « does ».']]],
    'À l’aéroport': ['✈️', 'cyan', [
      ['Good morning. May I see your passport?', 'Bonjour. Puis-je voir votre passeport ?', 'Here you are.', 'Tenez.', 'Here it is you.', 'Take.', '« Here you are » s’utilise quand on tend quelque chose.'],
      ['How many bags are you checking in?', 'Combien de bagages enregistrez-vous ?', 'Just one, and this is my hand luggage.', 'Un seul, et voici mon bagage à main.', 'Just one, and this is my hands luggages.', 'I have one years.', '« Luggage » ne prend jamais de s.'],
      ['Would you like a window or an aisle seat?', 'Un siège côté hublot ou couloir ?', 'A window seat, if possible.', 'Côté hublot, si possible.', 'A windows, if it’s possible you.', 'I would to sit window.', '« Would like to » ou directement le nom du siège.'],
      ['Boarding starts at gate 12 in forty minutes.', 'L’embarquement commence porte 12 dans quarante minutes.', 'Sorry, could you repeat that, please?', 'Pardon, pouvez-vous répéter ?', 'What?', 'You can say again?', '« Could you repeat that, please? » est la formule polie.']]] }],
  espagnol: ['es-ES', {
    'Au restaurant': ['🥘', 'orange', [
      ['¡Buenas noches! ¿Qué van a tomar?', 'Bonsoir ! Qu’allez-vous prendre ?', 'Para mí, una paella, por favor.', 'Pour moi, une paella, s’il vous plaît.', 'Para yo, una paella.', 'Por mí una paella, por favor.', 'Après « para », on dit « mí ».'],
      ['¿Y para beber?', 'Et à boire ?', 'Un agua sin gas, gracias.', 'Une eau plate, merci.', 'Una agua no gas.', 'Beber un agua.', '« Agua » est féminin mais prend « un » devant le a accentué.'],
      ['¿Les gusta la comida?', 'Est-ce que ça vous plaît ?', 'Sí, me gusta mucho.', 'Oui, j’aime beaucoup.', 'Sí, yo gusto mucho.', 'Sí, me gusto mucho.', 'Avec « gustar », la chose aimée est le sujet : me gusta.'],
      ['¿Desean algo más?', 'Autre chose ?', 'No, la cuenta, por favor.', 'Non, l’addition, s’il vous plaît.', 'No, el cuento, por favor.', 'No, la adición.', '« La cuenta » : l’addition ; « el cuento » : le conte.'],
      ['Son veinte euros.', 'Ça fait vingt euros.', '¿Puedo pagar con tarjeta?', 'Je peux payer par carte ?', '¿Puedo pago con carta?', '¿Pago yo puede tarjeta?', 'Après « puedo », le verbe reste à l’infinitif. « Carta » est une lettre.']]],
    'Se présenter': ['👋', 'rose', [
      ['¡Hola! ¿Cómo te llamas?', 'Salut ! Comment tu t’appelles ?', 'Me llamo Alex, ¿y tú?', 'Je m’appelle Alex, et toi ?', 'Yo llamo Alex, ¿y tú?', 'Soy llamo Alex.', '« Llamarse » est pronominal : me llamo.'],
      ['Soy Lucía. ¿De dónde eres?', 'Je suis Lucía. D’où viens-tu ?', 'Soy de Francia.', 'Je viens de France.', 'Estoy de Francia.', 'Soy en Francia.', 'L’origine s’exprime avec « ser de ».'],
      ['¿Cuántos años tienes?', 'Quel âge as-tu ?', 'Tengo veinte años.', 'J’ai vingt ans.', 'Soy veinte años.', 'Tengo veinte anos.', 'Attention au ñ : « años » veut dire ans.'],
      ['¿Qué estudias?', 'Qu’étudies-tu ?', 'Estoy estudiando derecho.', 'J’étudie le droit.', 'Soy estudiando derecho.', 'Estoy estudiar derecho.', 'Action en cours : « estar » et le gérondif.']]],
    'Chercher son chemin': ['🗺️', 'vert', [
      ['Hola, ¿te puedo ayudar?', 'Bonjour, je peux t’aider ?', 'Sí, ¿dónde está la universidad?', 'Oui, où est l’université ?', 'Sí, ¿dónde es la universidad?', 'Sí, ¿dónde hay la universidad?', 'On situe un lieu précis avec « estar ».'],
      ['Sigue todo recto y gira a la izquierda.', 'Va tout droit et tourne à gauche.', '¿Está lejos de aquí?', 'C’est loin d’ici ?', '¿Es lejos de aquí?', '¿Hay lejos aquí?', 'La distance d’un lieu s’exprime avec « estar ».'],
      ['No, a cinco minutos andando.', 'Non, à cinq minutes à pied.', 'Muchas gracias por tu ayuda.', 'Merci beaucoup pour ton aide.', 'Muchas gracias para tu ayuda.', 'Muy gracias por ayudas.', 'On remercie avec « por ».']]] }],
  allemand: ['de-DE', {
    'À la boulangerie': ['🥨', 'jaune', [
      ['Guten Tag! Was möchten Sie?', 'Bonjour ! Que désirez-vous ?', 'Ich hätte gern zwei Brötchen.', 'Je voudrais deux petits pains.', 'Ich habe gern zwei Brötchen.', 'Ich will gern zwei Brot.', '« Ich hätte gern » est la formule de politesse.'],
      ['Gern. Sonst noch etwas?', 'Volontiers. Autre chose ?', 'Ja, ein Stück Kuchen, bitte.', 'Oui, une part de gâteau, s’il vous plaît.', 'Ja, ein Stück von Küche, bitte.', 'Ja, ein stück kuchen bitte.', '« Kuchen » : gâteau ; « Küche » : cuisine. Les noms prennent une majuscule.'],
      ['Das macht vier Euro zwanzig.', 'Ça fait quatre euros vingt.', 'Bitte schön.', 'Voilà, je vous en prie.', 'Hier sind.', 'Gute Nacht.', '« Bitte schön » accompagne ce que l’on donne.'],
      ['Danke! Schönen Tag noch!', 'Merci ! Bonne journée !', 'Danke, gleichfalls!', 'Merci, à vous aussi !', 'Danke, ich auch!', 'Danke, guten Morgen!', '« Gleichfalls » renvoie le souhait.']]],
    'Se présenter': ['👋', 'rouge', [
      ['Hallo! Wie heißt du?', 'Salut ! Comment t’appelles-tu ?', 'Ich heiße Sam, und du?', 'Je m’appelle Sam, et toi ?', 'Ich heißt Sam, und du?', 'Mein Name heiße Sam.', 'À la première personne : ich heiße.'],
      ['Ich bin Jonas. Woher kommst du?', 'Je suis Jonas. D’où viens-tu ?', 'Ich komme aus Frankreich.', 'Je viens de France.', 'Ich komme von Frankreich.', 'Ich kommst aus Frankreich.', 'L’origine d’un pays : « aus ».'],
      ['Was studierst du?', 'Qu’étudies-tu ?', 'Ich studiere Informatik in Lyon.', 'J’étudie l’informatique à Lyon.', 'Ich studiere Informatik zu Lyon.', 'Ich studieren Informatik in Lyon.', 'Pour une ville où l’on est : « in ».'],
      ['Seit wann lernst du Deutsch?', 'Depuis quand apprends-tu l’allemand ?', 'Seit fünf Jahren.', 'Depuis cinq ans.', 'Für fünf Jahren.', 'Seit fünf Jahre.', '« Seit » est suivi du datif : Jahren.']]],
    'À la gare': ['🚆', 'cyan', [
      ['Guten Tag, wohin möchten Sie fahren?', 'Bonjour, où voulez-vous aller ?', 'Nach Berlin, bitte.', 'À Berlin, s’il vous plaît.', 'Zu Berlin, bitte.', 'In Berlin, bitte.', 'Vers une ville : « nach ».'],
      ['Einfach oder hin und zurück?', 'Aller simple ou aller-retour ?', 'Hin und zurück, bitte.', 'Aller-retour, s’il vous plaît.', 'Hin und zu, bitte.', 'Ja, bitte.', '« Hin und zurück » veut dire aller-retour.'],
      ['Der Zug fährt um 9 Uhr ab.', 'Le train part à 9 heures.', 'Von welchem Gleis?', 'De quel quai ?', 'Von welcher Gleis?', 'Wo ist welches Zug?', '« Das Gleis » est neutre : datif « welchem ».']]] }],
};
export default function scenes(zone, ctx) {
  const l = S[ctx.m.id] ? ctx.m.id : 'anglais';
  const [voix, liste] = S[l];
  let sit = Object.keys(liste)[0];
  let i = 0;
  let justes = 0;
  let trad = true;
  const fil = h('div', { class: 'st-fil', role: 'log', 'aria-live': 'polite' });
  const reps = h('div', { class: 'st-repliques' });
  const scene = h('div', { class: 'st-dialogue' });
  const corps = h('div', { class: 'pile-v' });
  const bulle = (t, tr, moi) => h('div', { class: `st-bulle${moi ? ' a-moi' : ''}` }, h('div', {}, h('p', { lang: l.slice(0, 2) === 'an' ? 'en' : l.slice(0, 2) === 'es' ? 'es' : 'de' }, t), trad ? h('small', {}, tr) : null), ecoute(t, voix));
  function poser() {
    const d = liste[sit][2];
    if (i >= d.length) {
      fill(reps, h('div', { class: 'st-fin' }, h('strong', {}, justes === d.length ? 'Sans faute, bravo !' : `${justes} bonne${justes > 1 ? 's' : ''} réponse${justes > 1 ? 's' : ''} sur ${d.length}`), btn('Recommencer', ouvrir, 'reset', 'plein')));
      defiler();
      return;
    }
    const [q, tq, bon, tb, f1, f2, pq] = d[i];
    fil.append(bulle(q, tq));
    let rate = false;
    fill(reps, melanger([bon, f1, f2]).map((r) => h('button', { type: 'button', onclick: (e) => {
      if (r !== bon) { rate = true; e.currentTarget.disabled = true; e.currentTarget.classList.add('faux'); if (!reps.querySelector('.st-pq')) reps.append(h('p', { class: 'st-pq' }, pq)); return; }
      if (!rate) justes += 1;
      fil.append(bulle(bon, tb, true));
      parler(bon, voix, 0.95);
      i += 1;
      fill(reps);
      dire();
      setTimeout(poser, 900);
    } }, r)));
    defiler();
  }
  const defiler = () => requestAnimationFrame(() => { scene.scrollTop = scene.scrollHeight; });
  const dire = () => fill(corps, bloc('Situation', h('div', { class: 'st-liste' }, Object.entries(liste).map(([n]) => h('button', { type: 'button', 'aria-pressed': String(n === sit), onclick: () => { sit = n; ouvrir(); } }, n)))), h('div', { class: 'st-chiffres' }, chiffre(`${Math.min(i, liste[sit][2].length)}/${liste[sit][2].length}`, 'répliques'), chiffre(justes, 'du premier coup')),
    h('div', { class: 'rang' }, btn(trad ? 'Cacher la traduction' : 'Montrer la traduction', () => { trad = !trad; ouvrir(); }, 'eye', 'sm'), btn('En fiches', () => versFiches(ctx.user, `${ctx.m.nom} : ${sit}`, l, liste[sit][2].flatMap((d) => [[d[0], d[1]], [d[2], d[3]]])), 'layers', 'sm')), h('p', { class: 'discret' }, 'Choisis la bonne réplique, puis répète-la à voix haute. Le haut-parleur te la redit.'));
  function ouvrir() { i = 0; justes = 0; fill(fil); fill(reps); scene.className = `st-dialogue t-${liste[sit][1]}`; fill(tete, h('span', {}, liste[sit][0]), h('strong', {}, sit)); dire(); poser(); }
  const tete = h('div', { class: 'st-dial-tete' });
  scene.append(h('div', { class: 'st-dial-in' }, tete, fil, reps));
  studio(zone, { scene, panneau: [corps] });
  ouvrir();
}
