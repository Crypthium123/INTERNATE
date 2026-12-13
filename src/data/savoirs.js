// Ce qu'il faut savoir, par matière. Chaque entrée : [terme, définition, catégorie].
const lot = (cat, t) => t.trim().split('\n').map((l) => { const i = l.indexOf(' | '); return [l.slice(0, i).trim(), l.slice(i + 3).trim(), cat]; });

// ═══ Maths ═══
export const DERIVEES = [
  ...lot('Dérivées', `$n x^{n-1}$ | la dérivée de $x^n$
$-\\dfrac{1}{x^2}$ | la dérivée de $\\dfrac{1}{x}$
$\\dfrac{1}{2\\sqrt{x}}$ | la dérivée de $\\sqrt{x}$
$e^x$ | la dérivée de $e^x$
$\\dfrac{1}{x}$ | la dérivée de $\\ln x$
$\\cos x$ | la dérivée de $\\sin x$
$-\\sin x$ | la dérivée de $\\cos x$
$u'v + uv'$ | la dérivée de $uv$
$\\dfrac{u'v - uv'}{v^2}$ | la dérivée de $\\dfrac{u}{v}$
$u' e^u$ | la dérivée de $e^u$
$\\dfrac{u'}{u}$ | la dérivée de $\\ln u$
$n u' u^{n-1}$ | la dérivée de $u^n$`),
  ...lot('Primitives', `$\\dfrac{x^{n+1}}{n+1}$ | une primitive de $x^n$ ($n \\neq -1$)
$\\ln x$ | une primitive de $\\dfrac{1}{x}$ sur $]0\\,;+\\infty[$
$e^u$ | une primitive de $u' e^u$
$\\ln |u|$ | une primitive de $\\dfrac{u'}{u}$
$-\\cos x$ | une primitive de $\\sin x$
$\\sin x$ | une primitive de $\\cos x$`),
  ...lot('Algèbre', `$a^2 + 2ab + b^2$ | $(a + b)^2$
$a^2 - 2ab + b^2$ | $(a - b)^2$
$a^2 - b^2$ | $(a - b)(a + b)$
$b^2 - 4ac$ | le discriminant de $ax^2 + bx + c$
$\\ln a + \\ln b$ | $\\ln(ab)$
$e^a \\times e^b$ | $e^{a+b}$`),
  ...lot('Suites', `$u_0 + nr$ | $u_n$ d'une suite arithmétique de raison $r$
$u_0 \\times q^n$ | $u_n$ d'une suite géométrique de raison $q$
$\\dfrac{n(n+1)}{2}$ | $1 + 2 + \\dots + n$
$\\dfrac{1 - q^{n+1}}{1 - q}$ | $1 + q + \\dots + q^n$ ($q \\neq 1$)`),
  ...lot('Probabilités', `$\\dfrac{P(A \\cap B)}{P(A)}$ | $P_A(B)$
$P(A) + P(B) - P(A \\cap B)$ | $P(A \\cup B)$
$\\binom{n}{k} p^k (1-p)^{n-k}$ | $P(X = k)$ pour une loi binomiale
$np$ | l'espérance d'une loi binomiale
$np(1-p)$ | la variance d'une loi binomiale`),
];

// ═══ Physique-chimie ═══
export const IONS = [
  ...lot('Cations', `Na⁺ | ion sodium
K⁺ | ion potassium
Ca²⁺ | ion calcium
Mg²⁺ | ion magnésium
Fe²⁺ | ion fer II
Fe³⁺ | ion fer III
Cu²⁺ | ion cuivre II
Ag⁺ | ion argent
Zn²⁺ | ion zinc
Al³⁺ | ion aluminium
H₃O⁺ | ion oxonium
NH₄⁺ | ion ammonium`),
  ...lot('Anions', `Cl⁻ | ion chlorure
HO⁻ | ion hydroxyde
NO₃⁻ | ion nitrate
SO₄²⁻ | ion sulfate
CO₃²⁻ | ion carbonate
HCO₃⁻ | ion hydrogénocarbonate
PO₄³⁻ | ion phosphate
MnO₄⁻ | ion permanganate
S₂O₃²⁻ | ion thiosulfate
CH₃COO⁻ | ion éthanoate`),
  ...lot('Molécules', `H₂O | eau
CO₂ | dioxyde de carbone
O₂ | dioxygène
N₂ | diazote
NH₃ | ammoniac
CH₄ | méthane
C₆H₁₂O₆ | glucose
CH₃CH₂OH | éthanol
CH₃COOH | acide éthanoïque
HCl | chlorure d'hydrogène
H₂SO₄ | acide sulfurique
H₂O₂ | peroxyde d'hydrogène (eau oxygénée)`),
  ...lot('Groupes caractéristiques', `−OH | groupe hydroxyle, famille des alcools
−COOH | groupe carboxyle, famille des acides carboxyliques
−CHO | groupe carbonyle en bout de chaîne, famille des aldéhydes
−CO− | groupe carbonyle dans la chaîne, famille des cétones
−NH₂ | groupe amine, famille des amines
−COO− | groupe ester, famille des esters`),
];

// ═══ SVT ═══
export const MOTS_SVT = [
  ...lot('Génétique', `Gène | portion d'ADN qui porte l'information d'un caractère
Allèle | une version possible d'un gène
Génotype | l'ensemble des allèles d'un individu
Phénotype | l'ensemble des caractères observables d'un individu
Homozygote | qui possède deux allèles identiques d'un gène
Hétérozygote | qui possède deux allèles différents d'un gène
Mutation | modification de la séquence de l'ADN
Mitose | division qui donne deux cellules identiques à la cellule mère
Méiose | double division qui donne quatre cellules à un seul jeu de chromosomes
Transcription | fabrication d'un ARN à partir de l'ADN
Traduction | fabrication d'une protéine à partir d'un ARN messager
Codon | groupe de trois nucléotides qui code un acide aminé
Enzyme | protéine qui accélère une réaction chimique`),
  ...lot('Corps humain', `Antigène | molécule reconnue comme étrangère par le système immunitaire
Anticorps | protéine qui se fixe sur un antigène précis pour le neutraliser
Lymphocyte B | globule blanc à l'origine des cellules qui sécrètent les anticorps
Lymphocyte T4 | globule blanc qui coordonne la réponse immunitaire
Phagocytose | ingestion d'un microbe par une cellule immunitaire
Glycémie | taux de glucose dans le sang
Insuline | hormone du pancréas qui fait baisser la glycémie
Glucagon | hormone du pancréas qui fait monter la glycémie
Hormone | molécule transportée par le sang qui agit à distance sur un organe
Synapse | zone de contact entre un neurone et une autre cellule
Neurotransmetteur | molécule qui transmet le message dans une synapse`),
  ...lot('Terre', `Subduction | plongée d'une plaque sous une autre
Dorsale | chaîne volcanique sous-marine où se forme la croûte océanique
Lithosphère | couche rigide formée de la croûte et du sommet du manteau
Asthénosphère | partie du manteau plus déformable, sous la lithosphère
Magma | roche fondue en profondeur
Granite | roche plutonique caractéristique de la croûte continentale
Basalte | roche volcanique caractéristique de la croûte océanique
Séisme | vibrations dues à une rupture brutale en profondeur
Érosion | usure et transport des roches en surface`),
  ...lot('Vivant et évolution', `Biodiversité | diversité des écosystèmes, des espèces et des gènes
Écosystème | un milieu et les êtres vivants qui l'occupent
Sélection naturelle | avantage de reproduction des individus les mieux adaptés à leur milieu
Dérive génétique | variation au hasard de la fréquence des allèles
Photosynthèse | fabrication de matière organique à partir de CO₂, d'eau et de lumière
Respiration cellulaire | dégradation du glucose avec du dioxygène pour produire de l'énergie
Fermentation | dégradation du glucose sans dioxygène
Espèce | ensemble d'individus capables de se reproduire entre eux avec une descendance fertile`),
];
export const ETAPES_SVT = [
  ['La mitose', [['Interphase', 'l’ADN se réplique'], ['Prophase', 'les chromosomes se condensent'], ['Métaphase', 'ils s’alignent à l’équateur'], ['Anaphase', 'les chromatides se séparent'], ['Télophase', 'deux noyaux se reforment, la cellule se divise']]],
  ['De l’ADN à la protéine', [['ADN', 'dans le noyau'], ['Transcription', 'l’ADN est copié en ARN'], ['Épissage', 'l’ARN est raccourci'], ['Passage dans le cytoplasme', 'l’ARN messager sort du noyau'], ['Traduction', 'le ribosome lit les codons'], ['Protéine', 'les acides aminés sont assemblés']]],
  ['La digestion', [['Bouche', 'les dents broient'], ['Œsophage', 'le bol alimentaire descend'], ['Estomac', 'les sucs gastriques attaquent'], ['Intestin grêle', 'les nutriments passent dans le sang'], ['Gros intestin', 'l’eau est absorbée'], ['Rectum', 'les déchets sont stockés']]],
  ['Le trajet du sang', [['Veines caves', 'retour du corps'], ['Oreillette droite', ''], ['Ventricule droit', ''], ['Artère pulmonaire', 'vers les poumons'], ['Veines pulmonaires', 'retour des poumons'], ['Oreillette gauche', ''], ['Ventricule gauche', ''], ['Aorte', 'vers tout le corps']], 'Suis le sang à partir des veines caves.'],
  ['Les temps géologiques', [['Précambrien', 'les premières bactéries'], ['Paléozoïque (ère primaire)', 'la vie sort de l’eau'], ['Mésozoïque (ère secondaire)', 'les dinosaures'], ['Cénozoïque (ère tertiaire et quaternaire)', 'les mammifères, puis l’être humain']], 'Du plus ancien au plus récent.'],
  ['La réponse immunitaire', [['Entrée du microbe', ''], ['Réaction inflammatoire', 'rougeur, chaleur, gonflement, douleur'], ['Présentation de l’antigène', 'dans le ganglion'], ['Sélection des lymphocytes', 'ceux qui reconnaissent l’antigène'], ['Multiplication', 'clonage des lymphocytes'], ['Production d’anticorps', 'élimination du microbe'], ['Cellules mémoire', 'réponse plus rapide la prochaine fois']]],
];

// ═══ NSI ═══
export const MOTS_NSI = [
  ...lot('Structures', `Pile | structure où le dernier arrivé sort le premier (LIFO)
File | structure où le premier arrivé sort le premier (FIFO)
Liste chaînée | suite de maillons qui contiennent chacun une valeur et l'adresse du suivant
Arbre binaire | arbre dont chaque nœud a au plus deux enfants
Arbre binaire de recherche | arbre où tout ce qui est à gauche est plus petit, à droite plus grand
Graphe | ensemble de sommets reliés par des arêtes
Dictionnaire | collection de couples clé et valeur
Tuple | suite d'éléments qu'on ne peut pas modifier`),
  ...lot('Algorithmes', `Recherche dichotomique | chercher en coupant la zone triée en deux à chaque étape
Récursivité | fonction qui s'appelle elle-même
Diviser pour régner | découper en sous-problèmes, les résoudre, assembler
Programmation dynamique | mémoriser les résultats pour ne pas les recalculer
Algorithme glouton | faire à chaque étape le choix qui semble le meilleur
Complexité quadratique | coût en O(n²), comme le tri par sélection
Parcours en largeur | visiter un graphe par niveaux, avec une file
Parcours en profondeur | visiter un graphe en allant au bout de chaque branche, avec une pile`),
  ...lot('Bases de données', `Clé primaire | attribut qui identifie chaque ligne de façon unique
Clé étrangère | attribut qui fait référence à la clé primaire d'une autre table
Jointure | réunion de deux tables sur une valeur commune
SGBD | logiciel qui gère une base de données`),
  ...lot('Réseaux et web', `Protocole | ensemble de règles pour communiquer
TCP | protocole qui garantit que les paquets arrivent, dans l'ordre
IP | protocole qui donne une adresse et fait circuler les paquets
DNS | service qui traduit un nom de site en adresse IP
Routeur | appareil qui oriente les paquets d'un réseau à l'autre
HTTPS | version chiffrée du protocole du web
Chiffrement symétrique | la même clé sert à chiffrer et à déchiffrer
Chiffrement asymétrique | une clé publique pour chiffrer, une clé privée pour déchiffrer`),
  ...lot('Système', `Processus | programme en cours d'exécution
Interblocage | processus qui s'attendent mutuellement sans fin
Processeur | composant qui exécute les instructions
Mémoire vive | mémoire rapide, effacée quand on éteint
Test unitaire | petit programme qui vérifie qu'une fonction marche
API | ensemble de fonctions qu'un programme offre aux autres`),
];

// ═══ Français ═══
export const FIGURES = [
  ...lot('Ressemblance', `Comparaison | rapproche deux éléments avec un mot-outil : « fort comme un lion »
Métaphore | rapproche deux éléments sans mot-outil : « cette fille est un soleil »
Personnification | prête des traits humains à une chose : « le vent murmure »
Allégorie | représente une idée abstraite par une image concrète : la Mort avec sa faux
Métaphore filée | métaphore prolongée sur plusieurs mots ou phrases`),
  ...lot('Opposition', `Antithèse | oppose deux idées dans une même phrase : « ici c'est le jour, là-bas la nuit »
Oxymore | réunit deux mots de sens contraire : « une obscure clarté »
Chiasme | disposition croisée ABBA : « il faut manger pour vivre et non vivre pour manger »
Paradoxe | énonce une idée contraire à l'opinion commune
Antiphrase | dit le contraire de ce qu'on pense, par ironie : « c'est malin ! »`),
  ...lot('Insistance', `Anaphore | répète un mot en début de phrase ou de vers : « Paris outragé ! Paris brisé ! »
Hyperbole | exagère : « je meurs de faim »
Gradation | énumère par ordre croissant ou décroissant : « je me meurs, je suis mort, je suis enterré »
Accumulation | énumère une longue suite de termes
Pléonasme | répète la même idée : « monter en haut »
Parallélisme | reprend la même construction de phrase`),
  ...lot('Atténuation', `Litote | dit moins pour faire entendre plus : « va, je ne te hais point »
Euphémisme | adoucit une réalité pénible : « il nous a quittés »
Prétérition | prétend ne pas dire ce qu'on dit : « je ne vous dirai pas que… »`),
  ...lot('Remplacement', `Métonymie | remplace par un mot lié : « boire un verre »
Synecdoque | désigne le tout par la partie : « une voile à l'horizon » pour un bateau
Périphrase | remplace un mot par une expression : « la capitale de la France »`),
  ...lot('Sons et construction', `Allitération | répète un son consonne : « pour qui sont ces serpents qui sifflent »
Assonance | répète un son voyelle
Enjambement | la phrase déborde sur le vers suivant
Rejet | un mot court de la phrase est repoussé au vers suivant
Zeugme | relie à un même mot deux éléments disparates : « vêtu de probité candide et de lin blanc »
Anacoluthe | rupture dans la construction de la phrase
Ellipse | omet des mots que le lecteur devine
Question rhétorique | question qui n'attend pas de réponse`),
];
export const MOUVEMENTS = [
  ...lot('Mouvements', `Humanisme | XVIe siècle, retour aux textes antiques et confiance en l'homme : Rabelais, Montaigne
La Pléiade | XVIe siècle, poètes qui veulent enrichir la langue française : Ronsard, Du Bellay
Baroque | fin XVIe et début XVIIe, instabilité, illusion, excès : Agrippa d'Aubigné, Corneille à ses débuts
Classicisme | XVIIe siècle, ordre, raison, règles : Molière, Racine, La Fontaine
Les Lumières | XVIIIe siècle, raison et critique des abus : Voltaire, Rousseau, Diderot, Montesquieu
Romantisme | première moitié du XIXe, sentiments, nature, moi : Hugo, Lamartine, Musset
Réalisme | XIXe siècle, peindre la société telle qu'elle est : Balzac, Stendhal, Flaubert
Naturalisme | fin XIXe, le roman comme expérience scientifique : Zola, Maupassant
Parnasse | XIXe siècle, l'art pour l'art, la beauté de la forme : Gautier, Leconte de Lisle
Symbolisme | fin XIXe, suggérer plutôt que dire, musicalité : Verlaine, Rimbaud, Mallarmé
Surréalisme | années 1920, rêve, inconscient, écriture automatique : Breton, Éluard, Aragon, Desnos
Existentialisme | années 1940, l'homme libre et responsable : Sartre, Simone de Beauvoir
Théâtre de l'absurde | années 1950, l'existence n'a pas de sens : Ionesco, Beckett
Nouveau Roman | années 1950, refus du personnage et de l'intrigue classiques : Robbe-Grillet, Sarraute, Butor
OuLiPo | à partir de 1960, créer avec des contraintes : Queneau, Perec`),
];
export const ANALYSE = [
  ...lot('Introduire une idée', `D'emblée | dès le début du texte
Dans un premier temps | pour annoncer la première partie
Qui plus est | pour ajouter un argument plus fort
De surcroît | en plus`),
  ...lot('Opposer', `En revanche | pour opposer deux idées
Toutefois | pour nuancer ce qui précède
À l'inverse | pour montrer le contraire
Certes, mais | pour concéder puis répondre
Quoique | bien que, suivi du subjonctif`),
  ...lot('Conclure', `Ainsi | pour tirer une conséquence
Dès lors | à partir de là, donc
En somme | pour résumer
En définitive | pour donner la réponse finale`),
  ...lot('Verbes d’analyse', `Souligner | mettre en valeur une idée
Dénoncer | montrer ce qui est mauvais pour le faire condamner
Suggérer | faire comprendre sans le dire
Mettre en scène | présenter comme au théâtre
Traduire | exprimer un sentiment par un procédé
Connoter | évoquer une idée en plus du sens premier
Insister sur | répéter pour donner de l'importance
Faire écho à | rappeler un autre passage
Brosser un portrait | décrire quelqu'un en quelques traits
Susciter | faire naître une émotion chez le lecteur`),
  ...lot('Registres', `Lyrique | exprime les sentiments personnels
Tragique | montre un personnage écrasé par un destin inévitable
Pathétique | cherche à émouvoir, à faire pleurer
Comique | cherche à faire rire
Satirique | se moque pour critiquer
Polémique | attaque avec violence une idée ou une personne
Épique | raconte des exploits hors du commun
Fantastique | fait douter entre le réel et le surnaturel
Ironique | dit le contraire de ce qu'il pense`),
  ...lot('Narration', `Point de vue interne | on voit par les yeux d'un personnage
Point de vue externe | on voit comme une caméra, sans connaître les pensées
Point de vue omniscient | le narrateur sait tout de tous
In medias res | le récit commence en pleine action
Analepse | retour en arrière
Prolepse | anticipation de la suite
Incipit | le début d'un roman
Excipit | la fin d'un roman
Didascalie | indication de jeu dans une pièce de théâtre
Stichomythie | échange de répliques très courtes
Tirade | longue réplique d'un personnage
Monologue | personnage seul qui parle à voix haute
Aparté | parole que seul le public est censé entendre`),
];
/** [phrase avec ___, bonne réponse, autres, règle] */
export const FAUTES = `Elle ___ oublié son sac.|a|à|as|« a » si on peut dire « avait »
Je vais ___ la piscine.|à|a|as|« à » si on ne peut pas dire « avait »
Ils ___ gagné le match.|ont|on||« ont » si on peut dire « avaient »
___ dirait qu'il va pleuvoir.|On|Ont||« on » si on peut dire « il »
Il fait froid ___ il neige.|et|est|ai|« et » si on peut dire « et puis »
Le film ___ terminé.|est|et|ait|« est » si on peut dire « était »
Il range ___ affaires.|ses|ces|c'est|« ses » = les siennes
Regarde ___ oiseaux, là-bas !|ces|ses|s'est|« ces » pour montrer
___ une bonne idée.|C'est|S'est|Ces|« c'est » = cela est
Elle ___ levée tôt.|s'est|c'est|ses|« s'est » devant un verbe : elle s'est levée, je me suis levé
___ vas-tu ?|Où|Ou||« où » pour un lieu ou un temps
Fromage ___ dessert ?|ou|où||« ou » si on peut dire « ou bien »
Il est ___ le quai.|sur|sûr||« sur » = dessus
Je suis ___ de moi.|sûr|sur||« sûr » = certain
Ils ont oublié ___ clés.|leurs|leur||« leurs » devant un nom au pluriel
Je ___ ai dit la vérité.|leur|leurs||« leur » devant un verbe ne prend jamais de s
Il n'y a pas de place ici, va ___.|là-bas|la bas|las-bas|« là » indique un lieu
Prends ___ chaise.|la|là|l'a|« la » devant un nom
Il ___ vu hier.|l'a|la|là|« l'a » si on peut dire « l'avait »
___ tu viennes ou non, j'irai.|Que|Quel||« que » introduit la phrase
___ belle journée !|Quelle|Qu'elle|Quel|« quelle » devant un nom féminin
Je crois ___ est malade.|qu'elle|quelle|quel|« qu'elle » si on peut dire « qu'il »
Il travaille beaucoup ; il est ___ fatigué.|peut-être|peut être||« peut-être » = sans doute
Cela ___ dangereux.|peut être|peut-être||« peut être » si on peut dire « pourrait être »
J'ai ___ compris.|tout|tous|toute|« tout » invariable = totalité
Ils sont ___ venus.|tous|tout|toux|« tous » au pluriel
Il mange ___ pain.|du|dû||« du » = de le
Il a ___ partir.|dû|du||« dû » : participe passé de devoir
___ je suis arrivé, il dormait.|Quand|Quant|Qu'en|« quand » = lorsque
___ à moi, je reste.|Quant|Quand|Qu'en|« quant à » = en ce qui concerne
___ penses-tu ?|Qu'en|Quand|Quant|« qu'en » = que… de cela
Je n'en peux ___.|plus|plu|plût|« plus » : négation
Il a ___ toute la nuit.|plu|plus|plut|participe passé de pleuvoir
Il est parti ___ manger.|sans|s'en|sang|« sans » marque l'absence
Il ___ souvient.|s'en|sans|c'en|« s'en » devant un verbe
Elle est ___ grande que lui.|aussi|aussie|ossi|« aussi » est invariable
J'irais si je ___.|pouvais|pourrais|pouvait|Pas de conditionnel après « si »
Hier, je ___ au cinéma.|suis allé|suis aller|ai allé|participe passé en -é
Il faut ___ tes devoirs.|finir|fini|finie|après « il faut » : l'infinitif
Je vais ___ une pomme.|manger|mangé|mangez|on peut dire « vendre » : c'est l'infinitif en -er
J'ai ___ une pomme.|mangé|manger|mangez|on peut dire « vendu » : c'est le participe en -é
Vous ___ trop vite.|parlez|parler|parlé|avec « vous » : -ez
Les fleurs que j'ai ___.|cueillies|cueilli|cueillis|le COD « que » (les fleurs) est avant : on accorde
J'ai ___ des fleurs.|cueilli|cueillies|cueillis|le COD est après : pas d'accord
Elles sont ___.|parties|partis|parti|avec « être », on accorde avec le sujet
Elle s'est ___ les mains.|lavé|lavée|lavées|le COD « les mains » est après : pas d'accord
Elle s'est ___.|lavée|lavé|laver|elle a lavé elle-même : on accorde
Les histoires qu'il a ___.|racontées|raconté|racontés|COD placé avant : accord
Deux ___ euros.|cents|cent||« cent » prend un s s'il est multiplié et termine le nombre
Deux ___ dix euros.|cent|cents||suivi d'un nombre : pas de s
Quatre-___ ans.|vingts|vingt||« vingts » prend un s s'il termine le nombre
Des ___ bleu clair.|yeux|yeus|œils|pluriel d'œil
Une voix ___.|publique|public|publics|féminin de public
Ce travail est ___ fait.|bientôt|bien tôt||« bientôt » = dans peu de temps
Il se lève ___.|bien tôt|bientôt||« bien tôt » = très tôt
___ qu'il arrive, je reste.|Quoi|Coi||« quoi que » en deux mots = quelle que soit la chose que
___ il soit tard, je reste.|Quoiqu'|Quoi qu'||« quoique » en un mot = bien que
Ne ___ pas !|crie|cries|criez|impératif des verbes en -er : pas de s
___-y vite.|Vas|Va||« vas-y » : on ajoute un s devant y
Tu ___ raison.|as|a|à|avec « tu » : as
Je te ___ demain.|verrai|verrais|verrez|demain : c'est le futur, -rai
Si j'avais le temps, je ___.|viendrais|viendrai|viendrait|avec « si » + imparfait : conditionnel, -rais
Malgré ___ pluie.|la|qu'il|là|« malgré » est suivi d'un nom
Il a ___ mal à marcher.|du|dû|de|« du mal »
C'est la fille ___ je t'ai parlé.|dont|que|où|parler de : dont
Le livre ___ j'ai besoin.|dont|que|auquel|avoir besoin de : dont
Au ___ de temps pour moi.|temps|tant||« au temps pour moi » est la forme recommandée par l'Académie`.split('\n').map((l) => { const [q, bon, a, b, r] = l.split('|'); return { q, bon, faux: [a, b].filter(Boolean), r }; }).filter((x) => !x.q.startsWith('Au ___'));
export const DICTEES_FR = [
  ['Facile', 'Hier, les enfants sont allés à la plage avec leurs cousins.'],
  ['Facile', 'Quand il fait beau, nous mangeons souvent dans le jardin.'],
  ['Facile', 'Elle a oublié ses clés sur la table de la cuisine.'],
  ['Moyen', 'Les lettres que tu m’as envoyées sont rangées dans ce tiroir.'],
  ['Moyen', 'Quelles que soient tes raisons, tu aurais dû nous prévenir.'],
  ['Moyen', 'Nous nous sommes aperçus trop tard que le train était déjà parti.'],
  ['Difficile', 'Quoique fatigués, les randonneurs se sont succédé sur le sentier escarpé.'],
  ['Difficile', 'Les efforts qu’il a fallu fournir ne se sont jamais révélés inutiles.'],
  ['Difficile', 'Elle s’est rendu compte que les quatre-vingts pages avaient été lues.'],
];
export const QUESTIONS_ORAL = ['Relevez une proposition subordonnée et donnez sa fonction.', 'Analysez la négation dans la première phrase.', 'Analysez l’interrogation dans le passage : sa forme et sa valeur.', 'Relevez une proposition subordonnée relative et son antécédent.', 'Analysez l’expression de la cause ou de la conséquence dans une phrase.', 'Analysez l’expression de l’opposition ou de la concession.', 'Relevez une proposition subordonnée circonstancielle et sa nature.', 'Relevez une proposition subordonnée conjonctive complétive.', 'Analysez les rapports entre les propositions d’une phrase : juxtaposition, coordination, subordination.', 'Analysez l’expression de la condition ou de l’hypothèse.'];

// ═══ Philosophie ═══
export const PHILO = [
  ['L’art', 'Platon : l’art imite les apparences et nous éloigne de la vérité (La République)', 'Kant : le beau plaît universellement sans concept (Critique de la faculté de juger)', 'Hegel : l’art rend visible l’esprit et ses idées (Esthétique)'],
  ['Le bonheur', 'Épicure : le bonheur est l’absence de trouble, en se limitant aux désirs naturels et nécessaires (Lettre à Ménécée)', 'Aristote : le bonheur est une activité conforme à la vertu, tout au long d’une vie (Éthique à Nicomaque)', 'Schopenhauer : la vie oscille entre la souffrance et l’ennui (Le Monde comme volonté et comme représentation)'],
  ['La conscience', 'Descartes : je pense, donc je suis ; la conscience est la première certitude (Méditations métaphysiques)', 'Locke : l’identité personnelle tient à la conscience et à la mémoire (Essai sur l’entendement humain)', 'Sartre : la conscience est toujours conscience de quelque chose et nous rend libres (L’Être et le Néant)'],
  ['Le devoir', 'Kant : agis seulement d’après une maxime que tu puisses vouloir universelle (Fondements de la métaphysique des mœurs)', 'Mill : une action est bonne si elle produit le plus de bonheur pour le plus grand nombre (L’Utilitarisme)', 'Nietzsche : la morale a une histoire, elle sert certains intérêts (La Généalogie de la morale)'],
  ['L’État', 'Hobbes : on échange sa liberté contre la sécurité, car sans État c’est la guerre de tous contre tous (Léviathan)', 'Rousseau : le peuple est souverain et obéit à la volonté générale (Du contrat social)', 'Weber : l’État détient le monopole de la violence légitime (Le Savant et le Politique)'],
  ['L’inconscient', 'Freud : le moi n’est pas maître dans sa propre maison (Introduction à la psychanalyse)', 'Sartre : invoquer l’inconscient, c’est de la mauvaise foi (L’Être et le Néant)', 'Alain : l’inconscient n’est pas un autre moi, c’est le corps (Éléments de philosophie)'],
  ['La justice', 'Aristote : l’équité corrige la loi quand elle est trop générale (Éthique à Nicomaque)', 'Rawls : une société juste est celle qu’on choisirait sans connaître sa propre place (Théorie de la justice)', 'Pascal : ne pouvant faire que le juste soit fort, on a fait que le fort soit juste (Pensées)'],
  ['Le langage', 'Aristote : l’homme est un animal politique parce qu’il a la parole (La Politique)', 'Descartes : seul l’homme compose ses paroles, signe qu’il pense (Discours de la méthode)', 'Bergson : les mots ne retiennent que l’aspect banal des choses (Le Rire)'],
  ['La liberté', 'Épictète : distingue ce qui dépend de toi et ce qui n’en dépend pas (Manuel)', 'Spinoza : nous nous croyons libres parce que nous ignorons les causes qui nous déterminent (Éthique)', 'Sartre : l’homme est condamné à être libre (L’existentialisme est un humanisme)'],
  ['La nature', 'Descartes : la technique peut nous rendre comme maîtres et possesseurs de la nature (Discours de la méthode)', 'Rousseau : l’homme naturel n’est ni bon ni méchant, c’est la société qui le corrompt (Second Discours)', 'Jonas : agis de façon que la vie reste possible sur Terre (Le Principe responsabilité)'],
  ['La raison', 'Platon : la raison doit commander aux désirs (La République)', 'Kant : la raison connaît les phénomènes, pas les choses en soi (Critique de la raison pure)', 'Pascal : le cœur a ses raisons que la raison ne connaît point (Pensées)'],
  ['La religion', 'Marx : la religion est l’opium du peuple (Critique de la philosophie du droit de Hegel)', 'Pascal : il faut parier que Dieu existe, car on a tout à y gagner (Pensées)', 'Freud : la religion est une illusion née de nos désirs (L’Avenir d’une illusion)'],
  ['La science', 'Bachelard : l’opinion pense mal, la science se construit contre elle (La Formation de l’esprit scientifique)', 'Popper : une théorie est scientifique si on peut la réfuter (La Logique de la découverte scientifique)', 'Hume : aucune expérience ne prouve que l’avenir ressemblera au passé (Enquête sur l’entendement humain)'],
  ['La technique', 'Platon : Prométhée vole le feu pour compenser la faiblesse humaine (Protagoras)', 'Heidegger : la technique moderne réduit la nature à un stock à exploiter (La Question de la technique)', 'Bergson : l’homme est d’abord homo faber, fabricant d’outils (L’Évolution créatrice)'],
  ['Le temps', 'Saint Augustin : si personne ne me le demande, je sais ce qu’est le temps ; si je veux l’expliquer, je ne sais plus (Confessions)', 'Bergson : la durée vécue n’est pas le temps des horloges (Essai sur les données immédiates de la conscience)', 'Sénèque : nous n’avons pas trop peu de temps, nous en perdons beaucoup (De la brièveté de la vie)'],
  ['Le travail', 'Hegel : par le travail, l’esclave se libère et prend conscience de lui-même (Phénoménologie de l’esprit)', 'Marx : le travail salarié aliène l’ouvrier (Manuscrits de 1844)', 'Arendt : il faut distinguer le travail, l’œuvre et l’action (Condition de l’homme moderne)'],
  ['La vérité', 'Platon : la vérité se trouve dans les Idées, pas dans les apparences (La République)', 'Descartes : est vrai ce que je conçois clairement et distinctement (Discours de la méthode)', 'Nietzsche : les vérités sont des illusions dont on a oublié qu’elles le sont (Vérité et mensonge)'],
];
export const REPERES = lot('', `Absolu et relatif | ce qui ne dépend de rien, et ce qui dépend d'autre chose
Abstrait et concret | ce qui est séparé par la pensée, et ce qui se donne dans l'expérience
En acte et en puissance | ce qui est réalisé, et ce qui peut le devenir
Analyse et synthèse | décomposer, et recomposer
Cause et fin | ce qui produit, et ce en vue de quoi on agit
Contingent et nécessaire | ce qui pourrait ne pas être, et ce qui ne peut pas être autrement
Croire et savoir | tenir pour vrai sans preuve suffisante, et tenir pour vrai avec preuve
Essentiel et accidentel | ce sans quoi la chose n'est plus elle-même, et ce qui peut changer
Expliquer et comprendre | donner les causes, et saisir le sens
En fait et en droit | ce qui est, et ce qui doit être
Formel et matériel | ce qui tient à la forme, et ce qui tient au contenu
Genre, espèce et individu | trois niveaux, du plus général au plus particulier
Hypothèse, conséquence et conclusion | ce qu'on suppose, ce qui en découle, ce qu'on retient
Idéal et réel | ce qui n'existe qu'en pensée, et ce qui existe
Identité, égalité et différence | être le même, avoir la même valeur, ne pas être le même
Impossible et possible | ce qui ne peut pas être, et ce qui peut être
Intuitif et discursif | saisi d'un coup, et saisi par étapes
Légal et légitime | conforme à la loi, et conforme à la justice
Médiat et immédiat | qui passe par un intermédiaire, et qui est direct
Objectif, subjectif et intersubjectif | qui vaut pour l'objet, pour un sujet, entre plusieurs sujets
Obligation et contrainte | devoir auquel on consent, et force qu'on subit
Origine et fondement | ce d'où vient une chose, et ce qui la justifie
Persuader et convaincre | toucher les émotions, et toucher la raison
Principe, cause et fin | ce dont on part, ce qui produit, ce qu'on vise
Public et privé | ce qui concerne tous, et ce qui ne concerne que soi
Ressemblance et analogie | traits communs, et rapport identique entre des choses différentes
Théorie et pratique | ce qui vise à connaître, et ce qui vise à agir
Transcendant et immanent | ce qui dépasse le monde, et ce qui est en lui
Universel, général, particulier et singulier | ce qui vaut pour tous, la plupart, quelques-uns, un seul
Vrai, probable et certain | conforme au réel, qui a des chances d'être vrai, dont on ne doute pas`).map(([a, b]) => [a, b]);
export const SUJETS = { 'La liberté': ['Être libre, est-ce faire ce que l’on veut ?', 'La loi s’oppose-t-elle à la liberté ?', 'Peut-on être libre sans le savoir ?'], 'Le bonheur': ['Le bonheur est-il une affaire privée ?', 'Faut-il chercher à être heureux ?', 'Peut-on être heureux seul ?'], 'La vérité': ['Toute vérité est-elle bonne à dire ?', 'La vérité dépend-elle de nous ?', 'Peut-on renoncer à la vérité ?'], 'Le travail': ['Le travail nous rend-il plus humains ?', 'Peut-on vivre sans travailler ?', 'Le travail n’est-il qu’une contrainte ?'], 'L’État': ['L’État est-il l’ennemi de la liberté ?', 'Une société sans État est-elle possible ?', 'Que doit-on à l’État ?'], 'La justice': ['Est-il toujours juste d’obéir aux lois ?', 'La justice est-elle une affaire de calcul ?', 'Peut-il être juste de désobéir ?'], 'L’art': ['L’art nous détourne-t-il de la réalité ?', 'Une œuvre d’art doit-elle être belle ?', 'À quoi sert l’art ?'], 'La conscience': ['Se connaît-on mieux que les autres ?', 'La conscience est-elle source d’illusions ?', 'Suis-je le même en des temps différents ?'], 'L’inconscient': ['L’inconscient nous rend-il irresponsables ?', 'Peut-on se connaître soi-même ?'], 'Le devoir': ['Agir moralement, est-ce obéir ?', 'Suffit-il de faire son devoir ?', 'Le devoir s’oppose-t-il au bonheur ?'], 'La science': ['La science peut-elle tout expliquer ?', 'La science a-t-elle le monopole de la vérité ?'], 'La technique': ['La technique nous rend-elle plus libres ?', 'Faut-il avoir peur du progrès technique ?'], 'Le langage': ['Peut-on tout dire ?', 'Le langage trahit-il la pensée ?'], 'La nature': ['L’homme est-il un être contre nature ?', 'Avons-nous des devoirs envers la nature ?'], 'La religion': ['La religion s’oppose-t-elle à la raison ?', 'Peut-on vivre sans croire ?'], 'La raison': ['Faut-il toujours être raisonnable ?', 'La raison a-t-elle des limites ?'], 'Le temps': ['Peut-on échapper au temps ?', 'Le passé a-t-il plus de réalité que l’avenir ?'] };

// ═══ Histoire-géographie ═══
/** [année, événement, thème] */
export const DATES = `-776|Premiers Jeux olympiques|Antiquité
-509|Début de la République romaine|Antiquité
-490|Bataille de Marathon|Antiquité
-52|Alésia, Vercingétorix est vaincu|Antiquité
-27|Auguste devient empereur, début de l'Empire romain|Antiquité
313|Édit de Milan, les chrétiens peuvent pratiquer leur culte|Antiquité
476|Fin de l'Empire romain d'Occident|Antiquité
622|L'Hégire, début du calendrier musulman|Moyen Âge
800|Charlemagne est couronné empereur|Moyen Âge
987|Hugues Capet devient roi|Moyen Âge
1054|Séparation des Églises d'Orient et d'Occident|Moyen Âge
1095|Appel à la première croisade|Moyen Âge
1214|Bataille de Bouvines|Moyen Âge
1337|Début de la guerre de Cent Ans|Moyen Âge
1348|La peste noire arrive en France|Moyen Âge
1431|Mort de Jeanne d'Arc|Moyen Âge
1453|Chute de Constantinople|Moyen Âge
1492|Christophe Colomb atteint l'Amérique|Temps modernes
1515|Bataille de Marignan|Temps modernes
1517|Luther affiche ses 95 thèses|Temps modernes
1539|Ordonnance de Villers-Cotterêts|Temps modernes
1572|Massacre de la Saint-Barthélemy|Temps modernes
1598|Édit de Nantes|Temps modernes
1661|Louis XIV gouverne seul|Temps modernes
1685|Révocation de l'édit de Nantes|Temps modernes
1689|Déclaration des droits en Angleterre|Temps modernes
1751|Premier volume de l'Encyclopédie|Temps modernes
1776|Indépendance des États-Unis|Révolution et XIXe siècle
1789|Prise de la Bastille et Déclaration des droits de l'homme|Révolution et XIXe siècle
1792|Proclamation de la République en France|Révolution et XIXe siècle
1793|Exécution de Louis XVI|Révolution et XIXe siècle
1799|Coup d'État de Bonaparte|Révolution et XIXe siècle
1804|Napoléon devient empereur|Révolution et XIXe siècle
1815|Défaite de Waterloo et congrès de Vienne|Révolution et XIXe siècle
1830|Les Trois Glorieuses, monarchie de Juillet|Révolution et XIXe siècle
1848|Deuxième République et abolition de l'esclavage|Révolution et XIXe siècle
1852|Début du Second Empire|Révolution et XIXe siècle
1870|Défaite de Sedan et proclamation de la Troisième République|Révolution et XIXe siècle
1871|Commune de Paris et unité allemande|Révolution et XIXe siècle
1882|École laïque et obligatoire|Révolution et XIXe siècle
1884|Liberté des syndicats|Révolution et XIXe siècle
1898|Zola publie « J'accuse »|Révolution et XIXe siècle
1905|Séparation des Églises et de l'État|XXe siècle
1914|Début de la Première Guerre mondiale|XXe siècle
1916|Bataille de Verdun|XXe siècle
1917|Révolutions russes|XXe siècle
1918|Armistice du 11 novembre|XXe siècle
1919|Traité de Versailles|XXe siècle
1922|Mussolini arrive au pouvoir, création de l'URSS|XXe siècle
1929|Krach de Wall Street|XXe siècle
1933|Hitler devient chancelier|XXe siècle
1936|Front populaire|XXe siècle
1938|Accords de Munich|XXe siècle
1939|Début de la Seconde Guerre mondiale|XXe siècle
1940|Défaite de la France, appel du 18 juin|XXe siècle
1942|Rafle du Vél' d'Hiv et conférence de Wannsee|XXe siècle
1944|Débarquement en Normandie, vote des Françaises|XXe siècle
1945|Capitulation allemande, Hiroshima, création de l'ONU|XXe siècle
1947|Début de la guerre froide, indépendance de l'Inde|XXe siècle
1949|Chine communiste, création de l'OTAN|XXe siècle
1954|Diên Biên Phu, début de la guerre d'Algérie|XXe siècle
1957|Traité de Rome|XXe siècle
1958|Cinquième République|XXe siècle
1961|Construction du mur de Berlin|XXe siècle
1962|Indépendance de l'Algérie, crise de Cuba|XXe siècle
1968|Mai 68|XXe siècle
1969|Premiers pas sur la Lune|XXe siècle
1973|Premier choc pétrolier|XXe siècle
1975|Loi Veil sur l'IVG|XXe siècle
1981|Abolition de la peine de mort, Mitterrand président|XXe siècle
1986|Catastrophe de Tchernobyl|XXe siècle
1989|Chute du mur de Berlin|XXe siècle
1991|Fin de l'URSS|XXe siècle
1992|Traité de Maastricht|XXe siècle
1994|Fin de l'apartheid, génocide des Tutsi au Rwanda|XXe siècle
2001|Attentats du 11 septembre|XXIe siècle
2002|Pièces et billets en euro|XXIe siècle
2005|Protocole de Kyoto en vigueur|XXIe siècle
2008|Crise financière mondiale|XXIe siècle
2011|Printemps arabes, accident de Fukushima|XXIe siècle
2015|Attentats de Paris et accord sur le climat|XXIe siècle
2016|Le Royaume-Uni vote le Brexit|XXIe siècle
2020|Pandémie de Covid-19|XXIe siècle
2022|Invasion de l'Ukraine par la Russie|XXIe siècle`.split('\n').map((l) => { const [a, e, t] = l.split('|'); return [Number(a), e, t]; });
export const MOTS_HG = [
  ...lot('Géographie', `Métropole | grande ville qui concentre les pouvoirs et attire la population
Métropolisation | concentration des hommes et des activités dans les grandes villes
Mondialisation | mise en relation des territoires du monde par des flux
Littoralisation | concentration des hommes et des activités sur les côtes
Transition démographique | passage de fortes à faibles natalité et mortalité
Hub | grand nœud de transport qui redistribue les flux
Façade maritime | ensemble de ports tournés vers la mer
FTN | firme transnationale, présente dans plusieurs pays
IDH | indice qui mesure le développement humain, de 0 à 1
Développement durable | répondre aux besoins d'aujourd'hui sans nuire aux générations futures
Interface | zone de contact et d'échange entre deux espaces
Étalement urbain | extension de la ville sur la campagne
Périurbain | espace autour de la ville dont beaucoup d'habitants y travaillent
Aléa | phénomène dangereux possible
Vulnérabilité | fragilité d'une société face à un danger
ZEE | zone maritime de 200 milles où un État exploite les ressources`),
  ...lot('Histoire', `Totalitarisme | régime qui veut contrôler toute la vie des individus
Génocide | extermination programmée d'un peuple
Shoah | extermination des Juifs d'Europe par les nazis
Propagande | diffusion organisée d'idées pour influencer
Suffrage universel | droit de vote pour tous
Colonisation | domination d'un territoire étranger
Décolonisation | accès à l'indépendance des colonies
Guerre froide | affrontement indirect entre les États-Unis et l'URSS
Démocratie libérale | régime où le peuple élit et où les libertés sont garanties
Laïcité | neutralité de l'État envers les religions
Guerre totale | guerre qui mobilise toutes les forces d'un pays
Armistice | accord qui arrête les combats
Monarchie absolue | régime où le roi détient tous les pouvoirs
Séparation des pouvoirs | exécutif, législatif et judiciaire sont distincts
Collaboration | coopération avec l'occupant
Résistance | lutte contre l'occupant et le régime de Vichy`),
];

// ═══ SES ═══
export const MOTS_SES = [
  ...lot('Économie', `PIB | valeur de toutes les richesses produites dans un pays en un an
Valeur ajoutée | production moins consommations intermédiaires
Inflation | hausse générale et durable des prix
Croissance | hausse durable de la production d'un pays
Productivité | production rapportée aux moyens utilisés
Externalité | effet d'une activité sur d'autres, sans compensation
Bien collectif | bien que tous peuvent utiliser sans en priver les autres
Monopole | un seul offreur sur le marché
Oligopole | quelques offreurs sur le marché
Asymétrie d'information | un participant en sait plus que l'autre
Coût marginal | coût de la dernière unité produite
Politique monétaire | action de la banque centrale sur les taux et la monnaie
Politique budgétaire | action de l'État par les dépenses et les impôts
Avantage comparatif | se spécialiser là où l'on est relativement le meilleur (Ricardo)
Destruction créatrice | l'innovation fait naître et disparaître des activités (Schumpeter)
Chômage structurel | chômage durable lié à l'organisation de l'économie`),
  ...lot('Sociologie', `Socialisation | apprentissage des normes et des valeurs
Norme | règle de conduite attendue dans un groupe
Valeur | idéal partagé par un groupe
Mobilité sociale | changement de position sociale
Reproduction sociale | maintien des positions d'une génération à l'autre (Bourdieu)
Capital culturel | savoirs, diplômes et goûts transmis par la famille (Bourdieu)
Déviance | non-respect des normes d'un groupe
Déclassement | position sociale inférieure à celle de ses parents
Solidarité organique | lien social fondé sur la complémentarité (Durkheim)
Groupe de référence | groupe auquel on se compare et dont on adopte les valeurs
PCS | classement des métiers fait par l'Insee`),
  ...lot('Science politique', `Socialisation politique | formation des opinions politiques
Abstention | ne pas aller voter
Opinion publique | ensemble des avis d'une population, mesuré par sondages
Corps intermédiaires | partis, syndicats, associations entre citoyens et État
Scrutin majoritaire | celui qui a le plus de voix l'emporte
Scrutin proportionnel | les sièges sont répartis selon les voix
Action publique | décisions prises par l'État ou les collectivités`),
];

// ═══ Arts ═══
export const TABLEAUX = `La Joconde|Léonard de Vinci|Renaissance|vers 1503
La Cène|Léonard de Vinci|Renaissance|vers 1495
La Création d'Adam|Michel-Ange|Renaissance|vers 1511
L'École d'Athènes|Raphaël|Renaissance|1511
La Naissance de Vénus|Botticelli|Renaissance|vers 1485
Les Ambassadeurs|Holbein le Jeune|Renaissance|1533
La Tour de Babel|Bruegel l'Ancien|Renaissance|1563
La Vocation de saint Matthieu|Le Caravage|Baroque|1600
La Ronde de nuit|Rembrandt|Baroque|1642
Les Ménines|Vélasquez|Baroque|1656
La Jeune Fille à la perle|Vermeer|Baroque|vers 1665
Les Hasards heureux de l'escarpolette|Fragonard|Rococo|1767
Le Serment des Horaces|David|Néoclassicisme|1784
Le Radeau de la Méduse|Géricault|Romantisme|1819
La Liberté guidant le peuple|Delacroix|Romantisme|1830
Tres de Mayo|Goya|Romantisme|1814
Le Voyageur contemplant une mer de nuages|Friedrich|Romantisme|1818
Un enterrement à Ornans|Courbet|Réalisme|1850
Des glaneuses|Millet|Réalisme|1857
Olympia|Manet|Réalisme|1863
Impression, soleil levant|Monet|Impressionnisme|1872
Bal du moulin de la Galette|Renoir|Impressionnisme|1876
La Classe de danse|Degas|Impressionnisme|1874
La Nuit étoilée|Van Gogh|Postimpressionnisme|1889
Un dimanche après-midi à l'île de la Grande Jatte|Seurat|Postimpressionnisme|1886
D'où venons-nous ? Que sommes-nous ? Où allons-nous ?|Gauguin|Postimpressionnisme|1897
Les Joueurs de cartes|Cézanne|Postimpressionnisme|vers 1895
Le Cri|Munch|Expressionnisme|1893
Le Baiser|Klimt|Art nouveau|1908
La Danse|Matisse|Fauvisme|1910
Les Demoiselles d'Avignon|Picasso|Cubisme|1907
Guernica|Picasso|Cubisme|1937
Fontaine|Duchamp|Dadaïsme|1917
Carré noir sur fond blanc|Malevitch|Abstraction|1915
Composition en rouge, bleu et jaune|Mondrian|Abstraction|1930
La Persistance de la mémoire|Dalí|Surréalisme|1931
La Trahison des images|Magritte|Surréalisme|1929
Autoportrait au collier d'épines|Frida Kahlo|Surréalisme|1940
Nighthawks|Hopper|Réalisme américain|1942
Numéro 1 (Lavender Mist)|Pollock|Expressionnisme abstrait|1950
Boîtes de soupe Campbell|Warhol|Pop art|1962
Whaam !|Lichtenstein|Pop art|1963`.split('\n').map((l) => l.split('|'));
export const MOTS_ARTS = [
  ...lot('Peinture', `Clair-obscur | fort contraste entre l'ombre et la lumière
Nature morte | représentation d'objets inanimés
Perspective | technique qui donne l'illusion de la profondeur
Point de fuite | point où se rejoignent les lignes parallèles
Aplat | surface de couleur uniforme
Couleurs complémentaires | couleurs opposées sur le cercle chromatique
Triptyque | œuvre en trois panneaux
Trompe-l'œil | peinture qui donne l'illusion du réel
Sfumato | contours estompés, comme dans la brume
Fresque | peinture sur un enduit encore frais
Vanité | œuvre qui rappelle que la vie est courte
Ready-made | objet ordinaire présenté comme une œuvre`),
  ...lot('Cinéma et photo', `Plongée | vue prise d'en haut
Contre-plongée | vue prise d'en bas
Gros plan | cadre serré sur un visage ou un objet
Travelling | déplacement de la caméra
Champ-contrechamp | alternance de deux points de vue opposés
Hors-champ | ce qui n'est pas visible à l'image
Plan-séquence | longue scène filmée sans coupure
Ellipse | saut dans le temps`),
  ...lot('Musique', `Tempo | vitesse du morceau
Nuance | intensité du son
Crescendo | de plus en plus fort
Timbre | couleur sonore propre à un instrument
Ostinato | motif répété sans arrêt
Polyphonie | plusieurs voix en même temps
A cappella | chanter sans instrument
Syncope | accent placé sur un temps faible
Mode mineur | gamme souvent ressentie comme triste`),
];

// ═══ Grand oral ═══
export const JURY = { 'Sur ta question': ['Pourquoi avoir choisi cette question ?', 'Peux-tu résumer ta réponse en une phrase ?', 'Quelle a été la plus grande difficulté dans ta préparation ?', 'Quelles sources as-tu utilisées ? Comment sais-tu qu’elles sont fiables ?', 'Qu’est-ce qui t’a surpris pendant tes recherches ?', 'Quelles sont les limites de ta réponse ?', 'Quelqu’un d’un avis contraire dirait quoi ?', 'Ta réponse serait-elle la même dans cinquante ans ?'], 'Sur le programme': ['Peux-tu définir le mot le plus important de ton exposé ?', 'À quel chapitre du programme cela se rattache-t-il ?', 'Peux-tu donner un autre exemple ?', 'Quel lien fais-tu avec ton autre spécialité ?', 'Peux-tu expliquer ce point à un élève de seconde ?', 'Y a-t-il une démonstration ou une preuve de ce que tu avances ?'], 'Sur ton projet': ['Quel est ton projet après le bac ?', 'En quoi ce sujet est-il lié à ton orientation ?', 'Qu’as-tu fait cette année pour préparer ton projet ?', 'Quelles qualités faut-il pour ce métier ?', 'Et si tu n’obtiens pas la formation que tu veux ?', 'Qui t’a inspiré ?', 'Où te vois-tu dans dix ans ?'] };
