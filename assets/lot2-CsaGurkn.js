var e=`@proportion
* Proportionnalité : deux grandeurs sont proportionnelles si on passe de l’une à l’autre en multipliant toujours par le même nombre, le coefficient
* Produit en croix : si $\\dfrac{a}{b} = \\dfrac{c}{d}$ alors $a \\times d = b \\times c$
* Coefficient multiplicateur : augmenter de $t\\,\\%$, c’est multiplier par $1 + \\dfrac{t}{100}$
* Évolutions successives : on multiplie les coefficients, on n’additionne pas les taux
+ Repère les deux grandeurs et range-les dans un tableau.
+ Vérifie que c’est bien proportionnel (même coefficient partout).
+ Calcule la case manquante par produit en croix.
+ Pour un pourcentage, passe toujours par le coefficient multiplicateur.
= Un prix de 80 € augmente de 20 % : $80 \\times 1{,}2 = 96$ €.
! +10 % puis −10 %, ce n’est pas 0 % : $1{,}1 \\times 0{,}9 = 0{,}99$, soit −1 %.
! Pour annuler une hausse de 25 %, il faut une baisse de 20 %, pas de 25 %.
? Baisser de 30 %, c’est multiplier par… | 0,7 | 0,3 | 1,3 >> $1 - 30/100 = 0{,}7$.
? Deux hausses de 10 % font une hausse de… | 21 % | 20 % | 11 % >> $1{,}1 \\times 1{,}1 = 1{,}21$.
? 4 cahiers coûtent 6 €. Combien coûtent 10 cahiers ? | 15 € | 12 € | 24 € >> $6 \\times 10 / 4 = 15$.

@pythagore
* Théorème de Pythagore : dans un triangle rectangle, le carré de l’hypoténuse est égal à la somme des carrés des deux autres côtés : $BC^2 = AB^2 + AC^2$
* Hypoténuse : le plus grand côté, celui qui est en face de l’angle droit
* Réciproque : si $BC^2 = AB^2 + AC^2$, alors le triangle est rectangle en A
* Théorème de Thalès : si $(MN) \\parallel (BC)$, alors $\\dfrac{AM}{AB} = \\dfrac{AN}{AC} = \\dfrac{MN}{BC}$
+ Repère l’angle droit et l’hypoténuse.
+ Écris l’égalité de Pythagore avec les bonnes lettres.
+ Remplace par les longueurs connues et calcule.
+ Pour une longueur, prends la racine carrée à la fin.
= Côtés de 3 et 4 : $BC^2 = 9 + 16 = 25$, donc $BC = 5$.
! On ne peut utiliser Pythagore que dans un triangle rectangle.
! Pour la réciproque, on compare le carré du plus grand côté à la somme des deux autres.
? Un triangle a des côtés 6, 8 et 10. Est-il rectangle ? | Oui | Non | On ne peut pas savoir >> $10^2 = 100 = 36 + 64$.
? L’hypoténuse mesure 13 et un côté 5. L’autre côté mesure… | 12 | 8 | 18 >> $\\sqrt{169 - 25} = \\sqrt{144} = 12$.
? Pour utiliser Thalès, il faut… | deux droites parallèles | un angle droit | un triangle isocèle >> Les rapports sont égaux seulement si (MN) est parallèle à (BC).

@litteral
* Développer : transformer un produit en somme
* Factoriser : transformer une somme en produit
* Double distributivité : $(a + b)(c + d) = ac + ad + bc + bd$
* Identités remarquables : $(a + b)^2 = a^2 + 2ab + b^2$, $(a - b)^2 = a^2 - 2ab + b^2$, $(a - b)(a + b) = a^2 - b^2$
+ Multiplie chaque terme de la première parenthèse par chaque terme de la seconde.
+ Fais attention aux signes : moins par moins donne plus.
+ Regroupe les termes de même degré.
+ Pour factoriser, cherche d’abord un facteur commun, puis une identité remarquable.
= $(2x + 3)(x - 5) = 2x^2 - 10x + 3x - 15 = 2x^2 - 7x - 15$
! $(a + b)^2$ n’est pas égal à $a^2 + b^2$ : il manque le double produit $2ab$.
! Un moins devant une parenthèse change tous les signes à l’intérieur.
? Développe $(x + 3)^2$ | $x^2 + 6x + 9$ | $x^2 + 9$ | $x^2 + 3x + 9$ >> $a^2 + 2ab + b^2$ avec $a = x$ et $b = 3$.
? Factorise $x^2 - 25$ | $(x - 5)(x + 5)$ | $(x - 5)^2$ | $(x - 25)(x + 1)$ >> C’est $a^2 - b^2$ avec $b = 5$.
? Factorise $3x^2 + 6x$ | $3x(x + 2)$ | $3(x^2 + 6x)$ | $x(3 + 6x)$ >> Le facteur commun est $3x$.

@titrage
* Titrage : on fait réagir l’espèce à doser avec une solution de concentration connue, versée à la burette
* Équivalence : les réactifs ont été introduits dans les proportions de l’équation ; pour un acide et une base 1 pour 1, $C_a V_a = C_b V_E$
* Saut de pH : la brusque variation de pH autour de l’équivalence
* Indicateur coloré : il change de couleur dans sa zone de virage, qui doit contenir le pH à l’équivalence
* Demi-équivalence : pour un acide faible, $pH = pK_a$ quand $V = V_E / 2$
+ Trace la courbe pH = f(V).
+ Repère le saut de pH et l’équivalence (méthode des tangentes ou de la dérivée).
+ Lis $V_E$ et calcule $C_a = \\dfrac{C_b V_E}{V_a}$.
+ Choisis un indicateur dont la zone de virage contient le pH à l’équivalence.
= 20 mL d’acide dosés par de la soude à 0,1 mol/L, $V_E = 15$ mL : $C_a = 0{,}1 \\times 15 / 20 = 0{,}075$ mol/L.
! Pour un acide faible, le pH à l’équivalence est supérieur à 7 (la base conjuguée est présente).
! Le volume équivalent ne dépend pas du pKa, seulement des quantités.
? À l’équivalence d’un acide fort par une base forte, le pH vaut… | 7 | 3 | 10 >> Il ne reste que de l’eau et des ions spectateurs.
? À la demi-équivalence d’un acide faible… | pH = pKa | pH = 7 | pH = 14 >> [AH] = [A⁻], donc pH = pKa.
? Quel indicateur pour un acide éthanoïque dosé par la soude (pH équivalence ≈ 8,7) ? | Phénolphtaléine | Hélianthine | Aucun >> Sa zone de virage (8,2 à 10) contient 8,7.

@avancement
* Avancement $x$ : la quantité (en mol) qui a réagi, à un coefficient près
* Tableau d’avancement : il donne la quantité de chaque espèce en fonction de $x$
* Avancement maximal : la plus petite valeur de $n_0 / a$ parmi les réactifs
* Réactif limitant : celui qui disparaît le premier
* Mélange stœchiométrique : tous les réactifs disparaissent en même temps
+ Écris l’équation équilibrée.
+ Remplis la ligne de l’état initial.
+ Écris la ligne en cours : réactifs $n_0 - a\\,x$, produits $b\\,x$.
+ Cherche $x_{max}$ en annulant chaque réactif, et garde la plus petite valeur.
= $CH_4 + 2O_2 \\to CO_2 + 2H_2O$ avec 2 mol et 3 mol : $x_{max} = \\min(2/1 ; 3/2) = 1{,}5$ mol, le dioxygène est limitant.
! N’oublie pas les coefficients : il faut diviser $n_0$ par le coefficient.
! Une quantité de matière ne peut jamais être négative.
? Avec 3 mol de $H_2$ et 1 mol de $O_2$ ($2H_2 + O_2 \\to 2H_2O$), le réactif limitant est… | $O_2$ | $H_2$ | aucun >> $3/2 = 1{,}5$ et $1/1 = 1$ : c’est $O_2$.
? Dans un mélange stœchiométrique… | tous les réactifs sont consommés | il reste du réactif | il n’y a pas de produit >> Les deux réactifs s’épuisent ensemble.
? Si $x_{max} = 2$ mol pour $N_2 + 3H_2 \\to 2NH_3$, on obtient… | 4 mol de $NH_3$ | 2 mol de $NH_3$ | 6 mol de $NH_3$ >> $2\\,x_{max} = 4$ mol.

@condensateur
* Condensateur : deux armatures séparées par un isolant ; il stocke des charges, $q = C\\,u_C$
* Constante de temps : $\\tau = RC$, en secondes
* Charge : $u_C(t) = E\\,(1 - e^{-t/\\tau})$
* Décharge : $u_C(t) = E\\,e^{-t/\\tau}$
* Énergie stockée : $\\mathcal{E} = \\dfrac{1}{2} C\\,u_C^2$
+ Écris la loi des mailles : $E = u_R + u_C$ avec $u_R = R\\,i = RC\\,\\dfrac{du_C}{dt}$.
+ Obtiens l’équation différentielle $RC\\,\\dfrac{du_C}{dt} + u_C = E$.
+ Résous-la avec la condition initiale.
+ Lis $\\tau$ sur le graphe : 63 % de $E$, ou la tangente à l’origine.
= $R = 10$ kΩ et $C = 100$ µF : $\\tau = 10^4 \\times 10^{-4} = 1$ s ; la charge est quasi complète après 5 s.
! Les unités : kΩ en Ω et µF en F, sinon τ est faux d’un facteur 1000.
! La tension aux bornes d’un condensateur ne peut pas changer brusquement.
? Au bout d’un temps τ, un condensateur en charge atteint… | 63 % de E | 50 % de E | 100 % de E >> $1 - e^{-1} \\approx 0{,}63$.
? Si on double R, la charge est… | deux fois plus lente | deux fois plus rapide | aussi rapide >> $\\tau = RC$ double.
? Après combien de τ considère-t-on la charge terminée ? | 5 τ | 1 τ | 2 τ >> À 5τ, on est à plus de 99 %.

@complexes
* Forme algébrique : $z = a + ib$ avec $i^2 = -1$
* Module : $|z| = \\sqrt{a^2 + b^2}$, la distance à l’origine
* Argument : l’angle entre l’axe des réels et le vecteur, défini à $2\\pi$ près
* Forme exponentielle : $z = r\\,e^{i\\theta}$
* Conjugué : $\\bar z = a - ib$, et $z\\,\\bar z = |z|^2$
+ Pour multiplier, développe en utilisant $i^2 = -1$, ou multiplie les modules et ajoute les arguments.
+ Pour diviser, multiplie en haut et en bas par le conjugué du dénominateur.
+ Pour le module et l’argument, place le point dans le plan.
= $(1 + i)(1 - i) = 1 - i^2 = 2$
! $i^2 = -1$, pas $+1$.
! L’argument dépend du quadrant : vérifie les signes de $a$ et $b$.
? Que vaut $i^2$ ? | $-1$ | $1$ | $i$ >> C’est la définition de $i$.
? Le module de $3 + 4i$ est… | 5 | 7 | 25 >> $\\sqrt{9 + 16} = 5$.
? Quand on multiplie deux complexes, les arguments… | s’additionnent | se multiplient | se soustraient >> $r e^{i\\alpha} \\times r' e^{i\\beta} = rr' e^{i(\\alpha + \\beta)}$.

@espace
* Repère de l’espace : un point et trois vecteurs non coplanaires ; un point a trois coordonnées $(x ; y ; z)$
* Distance : $AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2 + (z_B - z_A)^2}$
* Milieu : la moyenne des coordonnées
* Produit scalaire : $\\vec u \\cdot \\vec v = xx' + yy' + zz'$
* Orthogonalité : deux vecteurs non nuls sont orthogonaux si leur produit scalaire est nul
+ Place le repère (souvent A, AB, AD, AE dans un cube).
+ Lis les coordonnées des points utiles.
+ Calcule les vecteurs (arrivée moins départ).
+ Applique la formule voulue.
= Dans un cube de côté 1, $AG = \\sqrt{1 + 1 + 1} = \\sqrt 3$.
! Les arêtes cachées se dessinent en pointillés.
! Deux droites orthogonales dans l’espace ne se coupent pas forcément.
? La diagonale d’un cube de côté 2 mesure… | $2\\sqrt 3$ | $2\\sqrt 2$ | 6 >> $\\sqrt{4 + 4 + 4}$.
? $\\vec u (1 ; 2 ; 0) \\cdot \\vec v (2 ; -1 ; 5)$ vaut… | 0 | 5 | 3 >> $2 - 2 + 0 = 0$ : ils sont orthogonaux.
? Le milieu de $A(0 ; 0 ; 0)$ et $G(2 ; 4 ; 6)$ est… | $(1 ; 2 ; 3)$ | $(2 ; 4 ; 6)$ | $(1 ; 1 ; 1)$ >> On fait la moyenne de chaque coordonnée.

@datation
* Radioactivité : un noyau père instable se désintègre spontanément en noyau fils
* Demi-vie $t_{1/2}$ : la durée au bout de laquelle la moitié des noyaux pères s’est désintégrée
* Décroissance : $N(t) = N_0\\,e^{-\\lambda t}$ avec $\\lambda = \\dfrac{\\ln 2}{t_{1/2}}$
* Carbone 14 : demi-vie 5 730 ans, pour les restes d’êtres vivants de moins de 50 000 ans
* Potassium-argon, rubidium-strontium, uranium-plomb : pour dater les roches, sur des millions ou des milliards d’années
+ Choisis un couple père-fils dont la demi-vie est adaptée à l’âge cherché.
+ Mesure la proportion de père restant ou le rapport fils / père.
+ Calcule l’âge : $t = \\dfrac{t_{1/2}}{\\ln 2}\\,\\ln\\dfrac{N_0}{N}$.
= Il reste 25 % de carbone 14 : deux demi-vies, soit $2 \\times 5730 = 11\\,460$ ans.
! La demi-vie ne dépend ni de la température ni de la quantité de départ.
! Le chronomètre démarre à la mort de l’être vivant, ou à la fermeture du minéral.
? Après 3 demi-vies, il reste… | 12,5 % | 33 % | 25 % >> $1/2^3 = 1/8$.
? Pour dater une roche de 2 milliards d’années, on utilise… | l’uranium-plomb | le carbone 14 | aucun >> Le carbone 14 a disparu depuis longtemps.
? La demi-vie du carbone 14 est d’environ… | 5 730 ans | 57 ans | 5,7 millions d’années >> C’est pour ça qu’il sert jusqu’à 50 000 ans environ.

@enzymes
* Enzyme : une protéine qui catalyse une réaction biologique, sans être consommée
* Site actif : la poche où se fixe le substrat, comme une clé dans sa serrure
* Spécificité : une enzyme reconnaît un substrat et catalyse une réaction précise
* Conditions optimales : chaque enzyme a un pH et une température où elle est la plus active
* Dénaturation : au-delà d’une certaine température, la protéine se déforme de façon irréversible
* Inhibiteur compétitif : une molécule qui prend la place du substrat dans le site actif
+ Repère l’enzyme, son substrat et son produit.
+ Lis sur la courbe l’optimum de pH et de température.
+ Explique la baisse d’activité : forme du site actif modifiée.
+ Distingue le froid (réversible) et la chaleur forte (irréversible).
= L’amylase salivaire digère l’amidon à pH 7 et 37 °C, mais devient inactive dans l’estomac (pH 2).
! Le froid ralentit une enzyme sans la détruire ; la forte chaleur la dénature.
! Plus de substrat accélère la réaction seulement jusqu’à la saturation des enzymes.
? Une enzyme dénaturée par la chaleur… | ne fonctionne plus, même refroidie | refonctionne une fois refroidie | va plus vite >> La dénaturation est irréversible.
? La pepsine travaille dans l’estomac, donc son pH optimal est… | acide (vers 2) | neutre (7) | basique (10) >> Elle est adaptée à son milieu.
? Le site actif d’une enzyme… | reconnaît un substrat précis | change à chaque réaction | est consommé >> C’est la spécificité enzymatique.

@regression
* Nuage de points : chaque individu est un point $(x ; y)$
* Point moyen : $G(\\bar x ; \\bar y)$, toujours sur la droite de régression
* Droite des moindres carrés : $y = ax + b$ avec $a = \\dfrac{\\text{cov}(x, y)}{V(x)}$ et $b = \\bar y - a\\bar x$
* Coefficient de corrélation : $r$ entre −1 et 1 ; plus $|r|$ est proche de 1, plus l’ajustement est bon
* Interpolation et extrapolation : prévoir à l’intérieur ou en dehors des données
+ Représente le nuage et vérifie qu’il a une forme allongée.
+ Calcule le point moyen.
+ Calcule $a$, puis $b$ (ou utilise la calculatrice).
+ Utilise l’équation pour faire une prévision, avec prudence en dehors des données.
= Points (0 ; 1), (1 ; 3), (2 ; 5) : la droite est $y = 2x + 1$ et $r = 1$.
! Corrélation n’est pas causalité.
! Extrapoler loin des données peut donner des résultats absurdes.
? Si $r = -0{,}98$… | forte corrélation négative | pas de corrélation | corrélation faible >> |r| proche de 1, et le signe moins : quand x monte, y descend.
? La droite de régression passe toujours par… | le point moyen | l’origine | le premier point >> $b = \\bar y - a\\bar x$.
? Prévoir une valeur en dehors des données s’appelle… | extrapoler | interpoler | régresser >> À faire avec prudence.

@gantt
* Diagramme de Gantt : chaque tâche est une barre sur une ligne du temps
* Antériorité : une tâche ne peut commencer qu’après la fin de celles dont elle dépend
* Chemin critique : la suite de tâches sans marge ; un retard sur l’une d’elles retarde tout le projet
* Marge : le retard qu’une tâche peut prendre sans décaler la fin du projet
+ Liste toutes les tâches du projet.
+ Estime la durée de chacune.
+ Note de quelles tâches chacune dépend.
+ Place les barres au plus tôt et repère le chemin critique.
= Exposé : sujet (2 j), recherches (5 j), plan (2 j), rédaction (6 j)… La rédaction ne commence qu’après le plan et les expériences.
! Sous-estimer les durées est l’erreur la plus fréquente : ajoute une marge de sécurité.
! Deux tâches indépendantes peuvent se faire en même temps.
? Une tâche du chemin critique prend un jour de retard. Le projet… | prend un jour de retard | ne change pas | prend deux jours de retard >> Elle n’a aucune marge.
? Les tâches hors du chemin critique ont… | une marge | aucune marge | une durée nulle >> Elles peuvent glisser un peu sans tout retarder.
? Dans un Gantt, la longueur d’une barre représente… | la durée de la tâche | son importance | le nombre de personnes >> L’axe horizontal est le temps.

@revisions
* Répétition espacée : revoir une notion à intervalles croissants (1, 3, 7, 14 jours…) pour la fixer en mémoire
* Courbe de l’oubli : sans révision, on oublie l’essentiel en quelques jours
* Apprentissage actif : se tester (fiches, exercices, quiz) retient mieux que relire
* Charge réaliste : mieux vaut 3 séances tenues que 6 abandonnées
+ Liste tous les chapitres de l’examen.
+ Marque ceux qui sont difficiles : ils passent en premier.
+ Choisis la date de l’examen, le nombre de séances par jour et les jours de repos.
+ Coche chaque séance faite ; garde les deux derniers jours pour tout survoler.
= 6 chapitres, 30 jours, 3 séances par jour : chaque chapitre est appris, puis revu à J+2, J+6 et J+14.
! Tout réviser la veille ne marche pas : la mémoire a besoin de temps et de sommeil.
! Relire passivement donne l’illusion de savoir ; il faut se tester.
? Quelle méthode retient le mieux ? | Se tester plusieurs fois, espacé dans le temps | Relire le cours la veille | Surligner tout le cours >> C’est la répétition espacée avec rappel actif.
? Après avoir appris un chapitre, on le revoit… | quelques jours plus tard, puis de plus en plus espacé | jamais | tous les jours pendant un mois >> Les intervalles croissants sont les plus efficaces.
? La veille de l’examen, le mieux est de… | survoler ses fiches et bien dormir | apprendre un nouveau chapitre | réviser toute la nuit >> Le sommeil consolide la mémoire.
`;export{e as default};