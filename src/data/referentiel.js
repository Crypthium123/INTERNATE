// Référentiel scolaire, partagé par le serveur et l'interface.
export const MATIERES = [
  { id: 'mathematiques', nom: 'Mathématiques', court: 'Maths', icon: 'sigma', teinte: 'bleu' },
  { id: 'physique-chimie', nom: 'Physique-Chimie', court: 'Physique-Chimie', icon: 'flask', teinte: 'vert' },
  { id: 'svt', cycle: 'lycee', nom: 'SVT', court: 'SVT', icon: 'leaf', teinte: 'menthe' },
  { id: 'nsi', cycle: 'lycee', nom: 'NSI', court: 'NSI', icon: 'code', teinte: 'cyan' },
  { id: 'sciences-ingenieur', cycle: 'lycee', nom: "Sciences de l'ingénieur", court: 'SI', icon: 'cog', teinte: 'ardoise' },
  { id: 'francais', cycle: 'lycee', nom: 'Français', court: 'Français', icon: 'feather', teinte: 'rouge' },
  { id: 'philosophie', nom: 'Philosophie', court: 'Philo', icon: 'bulb', teinte: 'violet' },
  { id: 'histoire-geo', nom: 'Histoire-Géographie', court: 'Histoire-Géo', icon: 'globe', teinte: 'orange' },
  { id: 'ses', cycle: 'lycee', nom: 'SES', court: 'SES', icon: 'trend', teinte: 'rose' },
  { id: 'anglais', nom: 'Anglais', court: 'Anglais', icon: 'languages', teinte: 'bleu' },
  { id: 'espagnol', nom: 'Espagnol', court: 'Espagnol', icon: 'languages', teinte: 'orange' },
  { id: 'allemand', nom: 'Allemand', court: 'Allemand', icon: 'languages', teinte: 'jaune' },
  { id: 'technologie', cycle: 'college', nom: 'Technologie', court: 'Techno', icon: 'cog', teinte: 'ardoise' },
  { id: 'arts', nom: 'Arts', court: 'Arts', icon: 'palette', teinte: 'rose' },
  { id: 'eps', cycle: 'lycee', nom: 'EPS', court: 'EPS', icon: 'dumbbell', teinte: 'menthe' },
  { id: 'langues', nom: 'Autre langue', court: 'Autre langue', icon: 'languages', teinte: 'cyan' },
  { id: 'droit', cycle: 'sup', nom: 'Droit', court: 'Droit', icon: 'scale', teinte: 'violet' },
  { id: 'medecine', cycle: 'sup', nom: 'Médecine et santé', court: 'Santé', icon: 'heart', teinte: 'rouge' },
  { id: 'biologie', cycle: 'sup', nom: 'Biologie', court: 'Biologie', icon: 'dna', teinte: 'menthe' },
  { id: 'informatique', cycle: 'sup', nom: 'Informatique', court: 'Informatique', icon: 'code', teinte: 'cyan' },
  { id: 'genie', cycle: 'sup', nom: 'Génie et technologie', court: 'Génie', icon: 'cog', teinte: 'ardoise' },
  { id: 'economie', cycle: 'sup', nom: 'Économie', court: 'Économie', icon: 'trend', teinte: 'rose' },
  { id: 'gestion', cycle: 'sup', nom: 'Gestion et comptabilité', court: 'Gestion', icon: 'calc', teinte: 'vert' },
  { id: 'marketing', cycle: 'sup', nom: 'Commerce et marketing', court: 'Marketing', icon: 'rocket', teinte: 'orange' },
  { id: 'lettres', cycle: 'sup', nom: 'Lettres et linguistique', court: 'Lettres', icon: 'feather', teinte: 'rouge' },
  { id: 'psychologie', cycle: 'sup', nom: 'Psychologie et éducation', court: 'Psycho', icon: 'network', teinte: 'violet' },
  { id: 'sciences-sociales', cycle: 'sup', nom: 'Sciences sociales et politiques', court: 'Sciences sociales', icon: 'users', teinte: 'bleu' },
  { id: 'communication', cycle: 'sup', nom: 'Communication', court: 'Communication', icon: 'mic', teinte: 'jaune' },
  { id: 'staps', cycle: 'sup', nom: 'Sport et STAPS', court: 'STAPS', icon: 'activity', teinte: 'menthe' },
  { id: 'autre', nom: 'Autre', court: 'Autre', icon: 'folder', teinte: 'ardoise' },
];
export const matiere = (id) => MATIERES.find((m) => m.id === id) || MATIERES.at(-1);

// Trois cycles : le collège, le lycée, et les études supérieures. Le domaine d'études remplace la filière après le bac.
export const FILIERES_LYCEE = { generale: 'Générale', technologique: 'Technologique', pro: 'Professionnelle' };
export const DOMAINES = { droit: 'Droit', sante: 'Médecine et santé', soins: 'Infirmier et paramédical', sciences: 'Sciences', info: 'Informatique', ingenierie: 'Ingénierie et industrie', gestion: 'Économie et gestion', commerce: 'Commerce et marketing', lettres: 'Lettres et langues', humaines: 'Sciences humaines', politique: 'Sciences politiques', arts: 'Arts et architecture', com: 'Communication et médias', sport: 'Sport', education: 'Enseignement et social', autresup: 'Autres études' };
export const FILIERES_COLLEGE = { college: 'Collège' };
export const FILIERES = { ...FILIERES_COLLEGE, ...FILIERES_LYCEE, ...DOMAINES };
export const ANNEES_LYCEE = { '2nde': 'Seconde', '1ere': 'Première', terminale: 'Terminale' };
export const ANNEES_SUP = { bac1: 'Bac +1', bac2: 'Bac +2', bac3: 'Bac +3', bac4: 'Bac +4', bac5: 'Bac +5', doctorat: 'Bac +6 et plus' };
export const ANNEES_COLLEGE = { '6e': 'Sixième', '5e': 'Cinquième', '4e': 'Quatrième', '3e': 'Troisième' };
export const ANNEES = { ...ANNEES_COLLEGE, ...ANNEES_LYCEE, ...ANNEES_SUP };
const DIPLOMES = ['BTS', 'BUT', 'Licence', 'Licence professionnelle', 'Master', 'Classe préparatoire', 'École d’ingénieurs', 'École de commerce', 'PASS ou LAS', 'IFSI', 'Institut d’études politiques', 'École d’art ou d’architecture', 'Bachelor', 'DEUST', 'Doctorat'];
export const cycleDe = (annee) => (annee in ANNEES_SUP ? 'sup' : annee in ANNEES_LYCEE ? 'lycee' : annee in ANNEES_COLLEGE ? 'college' : '');
export const CYCLES = { college: 'Collège', lycee: 'Lycée', sup: 'Études supérieures' };
/** Les filières possibles pour cette année (toutes si l'année n'est pas connue). */
export const filieresDe = (annee) => ({ sup: DOMAINES, lycee: FILIERES_LYCEE, college: FILIERES_COLLEGE })[cycleDe(annee)] || FILIERES;
export const accorde = (annee, filiere) => !annee || !filiere || filiere in filieresDe(annee);
/** « Première générale », « Bac +2, Droit ». */
export function parcours(annee, filiere) {
  const a = ANNEES[annee]; const f = FILIERES[filiere];
  if (!a) return f || '';
  if (!f || filiere === 'college' || (annee === '2nde' && filiere === 'generale')) return a;
  return cycleDe(annee) === 'sup' ? `${a}, ${f}` : `${a} ${f.toLowerCase()}`;
}
const MATS = { droit: 'droit economie sciences-sociales histoire-geo anglais', sante: 'medecine biologie physique-chimie mathematiques psychologie anglais', soins: 'medecine biologie psychologie sciences-sociales droit anglais', sciences: 'mathematiques physique-chimie biologie informatique genie anglais', info: 'informatique mathematiques genie communication gestion anglais', ingenierie: 'genie mathematiques physique-chimie informatique gestion anglais', gestion: 'economie gestion marketing mathematiques droit informatique anglais', commerce: 'marketing gestion economie communication droit anglais espagnol', lettres: 'lettres anglais espagnol allemand langues histoire-geo philosophie arts', humaines: 'psychologie sciences-sociales histoire-geo philosophie mathematiques anglais', politique: 'sciences-sociales histoire-geo droit economie philosophie anglais', arts: 'arts histoire-geo communication informatique anglais', com: 'communication marketing sciences-sociales arts informatique anglais', sport: 'staps biologie medecine psychologie sciences-sociales anglais', education: 'psychologie sciences-sociales lettres mathematiques histoire-geo anglais' };
const COLLEGE = ['mathematiques', 'francais', 'histoire-geo', 'svt', 'physique-chimie', 'technologie', 'anglais', 'espagnol', 'allemand', 'arts', 'eps', 'autre'];
/** Les matières de cette personne : celles qu'elle a choisies, sinon celles de ses études. */
export function matieresDe(user, choisies = []) {
  if (choisies.length) { const l = MATIERES.filter((m) => choisies.includes(m.id)); if (l.length) return l; }
  if (cycleDe(user?.annee) === 'sup') { const l = MATS[user.filiere]?.split(' '); return l ? [...l, 'autre'].map((id) => MATIERES.find((m) => m.id === id)) : MATIERES.filter((m) => !['lycee', 'college'].includes(m.cycle)); }
  if (cycleDe(user?.annee) === 'college') return COLLEGE.map((id) => MATIERES.find((m) => m.id === id));
  return MATIERES.filter((m) => !['sup', 'college'].includes(m.cycle) && m.id !== 'langues');
}
/** Toutes les matières, les siennes d'abord (pour les listes déroulantes). */
export const matieresTriees = (user, choisies) => { const l = matieresDe(user, choisies); return [...l, ...MATIERES.filter((m) => !l.includes(m))]; };
const SPE = ['Arts', 'Biologie-Écologie', 'Éducation physique, pratiques et culture sportives', 'Histoire-géo, géopolitique et sciences politiques (HGGSP)', 'Humanités, littérature et philosophie (HLP)',
  'Langues, littératures et cultures étrangères (LLCER)', "Littérature, langues et cultures de l'Antiquité (LLCA)", 'Mathématiques', 'Numérique et sciences informatiques (NSI)', 'Physique-Chimie',
  'Sciences de la vie et de la Terre (SVT)', "Sciences de l'ingénieur (SI)", 'Sciences économiques et sociales (SES)'];
const SERIES = ['STMG', 'ST2S', 'STHR', 'STI2D', 'STL', 'STD2A', 'S2TMD', 'STAV'];
export const specialites = (filiere, annee) => {
  if (cycleDe(annee) === 'sup') return DIPLOMES;
  if (!annee || annee === '2nde') return [];
  if (filiere === 'generale') return SPE;
  return filiere === 'technologique' ? SERIES : [];
};

export const XP_NIVEAU = 500;
export const niveau = (xp) => Math.floor(xp / XP_NIVEAU) + 1;
/** Points gagnés par action, avec un plafond quotidien pour que l'XP reflète un vrai travail. */
export const XP = {
  inscription: { points: 50, max: 1 }, cours: { points: 20, max: 5 }, commentaire: { points: 5, max: 6 }, termine: { points: 10, max: 15 },
  'classe-creee': { points: 30, max: 1 }, 'classe-rejointe': { points: 10, max: 5 },
  pomodoro: { points: 10, max: 12 }, qcm: { points: 10, max: 5 }, fiches: { points: 10, max: 5 }, outil: { points: 2, max: 13 },
};
/** Actions que le navigateur a le droit de déclarer (les autres sont attribuées par le serveur). */
export const XP_CLIENT = ['pomodoro', 'fiches', 'outil'];

export const FICHIERS = {
  pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
  txt: 'text/plain; charset=utf-8', md: 'text/plain; charset=utf-8', csv: 'text/plain; charset=utf-8', py: 'text/plain; charset=utf-8',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', odt: 'application/vnd.oasis.opendocument.text',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', odp: 'application/vnd.oasis.opendocument.presentation',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ods: 'application/vnd.oasis.opendocument.spreadsheet',
  ggb: 'application/octet-stream', mp3: 'audio/mpeg', zip: 'application/zip',
};
export const FICHIER_MAX = 25 * 1024 * 1024;
export const FICHIERS_PAR_COURS = 8;
export const APERCU = ['pdf', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'txt', 'md', 'csv', 'py', 'mp3'];
