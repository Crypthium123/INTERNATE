var e=`@arbreproba
* Probabilité conditionnelle : $P_A(B) = \\dfrac{P(A \\cap B)}{P(A)}$, la probabilité de B sachant que A est réalisé
* Arbre pondéré : la somme des probabilités issues d’un même nœud vaut 1
* Probabilité d’un chemin : on multiplie les probabilités le long des branches
* Probabilités totales : $P(B) = P(A \\cap B) + P(\\bar A \\cap B)$
* Formule de Bayes : $P_B(A) = \\dfrac{P(A)\\,P_A(B)}{P(B)}$
+ Repère les événements et construis l’arbre (premier niveau : A ou non A).
+ Place les probabilités sur chaque branche ; vérifie que chaque nœud fait 1.
+ Multiplie le long d’un chemin pour une intersection.
+ Additionne les chemins qui mènent au même événement.
= Maladie touchant 1 % des gens, test fiable à 99 %, 5 % de faux positifs : $P(\\text{malade sachant positif}) \\approx 0{,}17$ seulement.
! $P_A(B)$ et $P_B(A)$ sont deux choses différentes.
! Si A et B sont indépendants, $P_A(B) = P(B)$.
? Le long d’un chemin, on… | multiplie les probabilités | additionne les probabilités | soustrait les probabilités >> Une intersection est un produit.
? La somme des branches partant d’un même nœud vaut… | 1 | 0 | 0,5 >> Ce sont toutes les possibilités.
? P(A) = 0,3 et P_A(B) = 0,5. P(A ∩ B) = … | 0,15 | 0,8 | 0,6 >> $0{,}3 \\times 0{,}5$.

@complexite
* Complexité : le nombre d’opérations d’un algorithme en fonction de la taille $n$ des données
* Notation O : on garde seulement le terme qui grandit le plus vite, sans les constantes
* Classes usuelles : $O(1) < O(\\log n) < O(n) < O(n \\log n) < O(n^2) < O(2^n)$
* Recherche dichotomique : $O(\\log n)$ ; tri fusion : $O(n \\log n)$ ; tri par sélection : $O(n^2)$
+ Repère les boucles de l’algorithme.
+ Une boucle sur n éléments donne du $O(n)$.
+ Deux boucles imbriquées donnent du $O(n^2)$.
+ Diviser le problème par deux à chaque étape donne du $\\log n$.
= Doubler n : un algorithme en $O(n)$ prend 2 fois plus de temps, un algorithme en $O(n^2)$ prend 4 fois plus de temps.
! $3n + 100$ est en $O(n)$ : les constantes ne comptent pas.
! Un algorithme exponentiel devient impossible dès quelques dizaines de données.
? Deux boucles imbriquées sur n éléments donnent… | O(n²) | O(n) | O(2n) >> n fois n tours.
? La recherche dichotomique est en… | O(log n) | O(n) | O(n²) >> On coupe en deux à chaque étape.
? Si n double, un algorithme en O(n²) prend… | 4 fois plus de temps | 2 fois plus de temps | autant de temps >> $(2n)^2 = 4n^2$.

@regex
* Expression régulière : un motif qui décrit une famille de textes
* Classes : \\d un chiffre, \\w une lettre ou un chiffre, \\s un espace, . n’importe quel caractère
* Quantificateurs : + une fois ou plus, * zéro fois ou plus, ? zéro ou une fois, {n,m} entre n et m fois
* Ensembles et groupes : [abc] un des caractères, ( ) un groupe qu’on peut récupérer
* Ancres : ^ début, $ fin, \\b frontière de mot
+ Commence par un motif simple qui marche sur un exemple.
+ Ajoute les quantificateurs et les groupes petit à petit.
+ Teste sur des exemples qui doivent marcher et sur des exemples qui ne doivent pas marcher.
+ En Python, utilise le module re : re.findall, re.search, re.sub.
= Une date jj/mm/aaaa : (\\d{2})/(\\d{2})/(\\d{4}), avec trois groupes pour le jour, le mois et l’année.
! Le point . veut dire « n’importe quel caractère » : pour un vrai point, écris \\.
! .* est gourmand : il prend le plus de texte possible.
? Que trouve \\d+ dans « a12b3 » ? | 12 et 3 | 1, 2 et 3 | a12b3 >> + regroupe les chiffres qui se suivent.
? Pour un vrai point dans un motif, on écrit… | \\. | . | [.]* >> Le point seul veut dire n’importe quel caractère.
? Le quantificateur ? signifie… | zéro ou une fois | une fois ou plus | n’importe quel caractère >> C’est ce qui rend un élément optionnel.

@scrutins
* Scrutin majoritaire : le candidat ou la liste arrivée en tête l’emporte ; il favorise les majorités stables
* Scrutin proportionnel : les sièges sont répartis selon les voix ; il représente mieux la diversité des opinions
* Plus fort reste : on attribue les sièges avec un quotient, puis les sièges restants aux plus grands restes
* Plus forte moyenne (D’Hondt) : légèrement favorable aux grandes listes
* Seuil : une liste sous un certain pourcentage n’a aucun siège
+ Calcule le pourcentage de voix de chaque liste.
+ Retire les listes sous le seuil, s’il y en a un.
+ Applique la règle choisie.
+ Compare le nombre de sièges à la majorité absolue (la moitié plus un).
= En France, les députés sont élus au scrutin majoritaire à deux tours, les conseils municipaux des communes de 1000 habitants et plus au scrutin de liste avec prime majoritaire.
! Une liste peut avoir la majorité des sièges sans avoir la majorité des voix.
! Aucun mode de scrutin n’est parfait : chacun fait un choix entre représentation et efficacité.
? Quel mode représente le mieux la diversité des opinions ? | La proportionnelle | Le majoritaire | Le tirage au sort >> Les sièges suivent les voix.
? La majorité absolue sur 30 sièges, c’est… | 16 sièges | 15 sièges | 20 sièges >> La moitié plus un.
? Comment sont élus les députés en France ? | Scrutin majoritaire à deux tours | Proportionnelle intégrale | Tirage au sort >> Dans chaque circonscription.

@pyramide
* Pyramide des âges : la répartition d’une population par âge et par sexe
* Taux de natalité, de mortalité : nombre de naissances ou de décès pour 1000 habitants par an
* Indice de fécondité : nombre moyen d’enfants par femme ; environ 2,1 assure le renouvellement des générations
* Transition démographique : passage d’une natalité et d’une mortalité fortes à une natalité et une mortalité faibles
* Vieillissement : hausse de la part des personnes âgées
+ Regarde la base : large, la population est jeune ; étroite, la natalité est faible.
+ Regarde le sommet : large, l’espérance de vie est élevée.
+ Repère les creux et les bosses (guerres, baby-boom).
+ Relie la forme au stade de la transition démographique.
= Une pyramide en « triangle » (base large) correspond à un pays au début de sa transition ; une forme en « urne » correspond à un pays vieillissant.
! Une base qui rétrécit ne veut pas dire que la population baisse tout de suite.
! Au sommet, il y a plus de femmes que d’hommes : elles vivent plus longtemps en moyenne.
? Une pyramide à base très large indique… | une forte natalité | un vieillissement | une faible mortalité infantile >> Beaucoup d’enfants naissent.
? Le seuil de renouvellement des générations est d’environ… | 2,1 enfants par femme | 1 enfant par femme | 4 enfants par femme >> Il compense les décès avant l’âge adulte.
? Pendant la transition démographique, c’est d’abord… | la mortalité qui baisse | la natalité qui baisse | l’espérance de vie qui baisse >> La natalité baisse plus tard : la population augmente fortement.

@heure
* Anglais : « It’s … past » avant la demie, « It’s … to » après ; « a quarter » pour 15 minutes, « half » pour 30
* Anglais (forme digitale) : on lit l’heure puis les minutes, « It’s three fifteen »
* Espagnol : « Es la una » pour 1 h, « Son las … » sinon ; « y » avant la demie, « menos » après ; « cuarto » et « media »
* Allemand : « nach » et « vor » ; « Viertel » pour 15 minutes ; « halb vier » veut dire 3 h 30 (la moitié avant 4 h)
+ Repère si on est avant ou après la demie.
+ Avant la demie : on ajoute les minutes à l’heure.
+ Après la demie : on enlève les minutes à l’heure suivante.
+ En allemand, « halb » regarde toujours l’heure suivante.
= 3 h 45 : « It’s a quarter to four », « Son las cuatro menos cuarto », « Es ist Viertel vor vier ».
! En allemand, « halb drei » veut dire 2 h 30, pas 3 h 30.
! En espagnol, on dit « es la una » mais « son las dos ».
? « It’s half past seven » veut dire… | 7 h 30 | 6 h 30 | 7 h 15 >> Half past = et demie.
? « Es ist halb neun » veut dire… | 8 h 30 | 9 h 30 | 9 h 15 >> La moitié avant 9 h.
? 1 h 15 en espagnol : | Es la una y cuarto | Son las una y cuarto | Es la uno y cuarto >> « La una » au singulier.

@perspective
* Ligne d’horizon : une ligne horizontale à la hauteur des yeux de l’observateur
* Point de fuite : le point de l’horizon où se rejoignent les lignes parallèles qui s’éloignent
* Perspective à un point de fuite : l’objet est vu de face ; les lignes de profondeur vont vers un seul point
* Perspective à deux points de fuite : l’objet est vu par un angle ; chaque série de parallèles a son point de fuite
+ Trace la ligne d’horizon.
+ Place le ou les points de fuite sur l’horizon.
+ Dessine l’arête la plus proche (verticale) ou la face avant.
+ Relie chaque coin aux points de fuite, puis ferme la forme avec des verticales.
= Une rue vue de face : les bords des trottoirs et les toits filent tous vers un même point au milieu de l’horizon.
! Les lignes verticales restent verticales, même en perspective (à 1 ou 2 points).
! Un objet au-dessus de l’horizon se voit par en dessous.
? Où se trouvent les points de fuite ? | Sur la ligne d’horizon | En bas de la feuille | N’importe où >> Toujours à la hauteur des yeux.
? Un cube vu par un angle se dessine avec… | deux points de fuite | aucun point de fuite | un point de fuite >> Deux séries d’arêtes s’éloignent.
? La ligne d’horizon correspond à… | la hauteur des yeux | le sol | le haut de l’objet >> Elle monte et descend avec le regard.

@cardio
* Fréquence cardiaque (FC) : le nombre de battements du cœur par minute (bpm)
* FC maximale : estimée par $220 - \\text{âge}$ ou mieux $208 - 0{,}7 \\times \\text{âge}$
* FC de réserve : $FC_{max} - FC_{repos}$
* Méthode de Karvonen : $FC_{cible} = FC_{repos} + \\% \\times (FC_{max} - FC_{repos})$
* Zones : récupération, endurance fondamentale, aérobie, seuil, maximale
+ Mesure ta FC au repos le matin, allongé, pendant 1 minute.
+ Estime ta FC maximale.
+ Calcule la FC de réserve.
+ Calcule les bornes de chaque zone avec Karvonen.
= 16 ans, FC repos 60 : FC max ≈ 197 ; à 70 %, FC cible = 60 + 0,7 × 137 ≈ 156 bpm.
! Les formules donnent une moyenne : ta vraie FC max peut être différente.
! Un cœur entraîné bat plus lentement au repos.
? Avec la méthode de Karvonen, on utilise… | la FC de repos et la FC max | seulement la FC max | le poids >> FC repos + % × réserve.
? Pour travailler l’endurance fondamentale, on vise environ… | 60 à 70 % | 95 à 100 % | 20 à 30 % >> Une allure où l’on peut parler.
? Une FC de repos basse est souvent le signe… | d’un cœur entraîné | d’une maladie grave | d’un effort intense >> Chaque battement envoie plus de sang.

@pharmaco
* Pharmacocinétique : ce que l’organisme fait du médicament (absorption, distribution, élimination)
* Demi-vie d’élimination : le temps pour que la concentration dans le sang soit divisée par deux
* Fenêtre thérapeutique : entre la concentration efficace et la concentration toxique
* Prises répétées : les doses s’accumulent jusqu’à un état d’équilibre, atteint après environ 4 à 5 demi-vies
+ Repère la demi-vie du médicament.
+ Choisis l’intervalle entre les prises pour rester dans la fenêtre thérapeutique.
+ Vérifie que le pic ne dépasse pas le seuil toxique.
+ Vérifie que le creux ne descend pas sous le seuil efficace.
= Demi-vie de 6 h : après 30 h (5 demi-vies), il reste environ 3 % du médicament.
! Doubler la dose d’un coup peut faire passer au-dessus du seuil toxique.
! Ne jamais modifier un traitement sans l’avis d’un médecin ou d’un pharmacien.
? Après 2 demi-vies, il reste… | 25 % | 50 % | 0 % >> La moitié de la moitié.
? La fenêtre thérapeutique est la zone… | entre l’efficace et le toxique | sous le seuil efficace | au-dessus du seuil toxique >> C’est là que le médicament soigne sans nuire.
? L’état d’équilibre est atteint après environ… | 4 à 5 demi-vies | 1 demi-vie | 20 demi-vies >> L’accumulation se stabilise.

@sommeil
* Cycle de sommeil : environ 90 minutes, avec sommeil léger, profond et paradoxal
* Une nuit : 4 à 6 cycles qui se suivent
* Sommeil profond : récupération physique ; sommeil paradoxal : rêves et consolidation de la mémoire
* Adolescents : besoin d’environ 8 à 10 heures de sommeil
+ Choisis ton heure de réveil.
+ Compte à rebours des multiples de 90 minutes.
+ Ajoute le temps d’endormissement (environ 15 minutes).
+ Évite les écrans avant de dormir : la lumière bleue retarde l’endormissement.
= Réveil à 7 h : couche-toi vers 21 h 45 (6 cycles) ou 23 h 15 (5 cycles).
! Une nuit blanche avant un contrôle fait perdre une partie de ce qu’on a appris.
! Les durées de cycle varient d’une personne à l’autre : ce sont des repères.
? Un cycle de sommeil dure environ… | 90 minutes | 20 minutes | 4 heures >> On en fait 4 à 6 par nuit.
? Le sommeil aide à mémoriser… | oui, il consolide les apprentissages | non | seulement la sieste >> La mémoire se trie et se renforce la nuit.
? Les écrans le soir… | retardent l’endormissement | aident à dormir | n’ont aucun effet >> La lumière bleue freine la mélatonine.

@oscillateur
* Oscillateur masse-ressort : une masse accrochée à un ressort qui va et vient autour de sa position d’équilibre
* Période propre : $T_0 = 2\\pi\\sqrt{\\dfrac{m}{k}}$
* Énergie : $E_c = \\frac{1}{2} m v^2$, $E_p = \\frac{1}{2} k x^2$, et $E_m = E_c + E_p$
* Sans frottement, l’énergie mécanique se conserve ; avec frottements, les oscillations s’amortissent
+ Mesure plusieurs périodes d’un coup et divise (plus précis).
+ Vérifie l’influence de m : plus lourd, plus lent.
+ Vérifie l’influence de k : plus raide, plus rapide.
+ Trace $E_c$, $E_p$ et $E_m$ au cours du temps.
= m = 0,5 kg et k = 20 N/m : $T_0 = 2\\pi\\sqrt{0{,}025} \\approx 0{,}99$ s.
! La période ne dépend pas de l’amplitude (pour de petites oscillations).
! Quadrupler la masse double la période.
? Si on quadruple la masse, la période… | double | quadruple | ne change pas >> $\\sqrt 4 = 2$.
? Au passage par l’équilibre, l’énergie cinétique est… | maximale | nulle | négative >> La vitesse y est la plus grande.
? Avec des frottements, l’amplitude… | diminue | augmente | reste constante >> L’énergie se perd en chaleur.

@paragraphe
* Paragraphe argumenté : une idée (argument), son explication, un exemple, et parfois une nuance
* Connecteurs logiques : les mots qui relient les idées (cause, conséquence, opposition, ajout, exemple, conclusion)
* Thèse : la position défendue ; argument : la raison qui la soutient ; exemple : le fait précis qui l’illustre
+ Commence par énoncer clairement ton argument.
+ Explique-le avec une cause ou une conséquence (car, en effet, donc…).
+ Illustre-le avec un exemple précis (par exemple, notamment…).
+ Termine en revenant à la thèse ou en nuançant (cependant, toutefois…).
= « Lire développe l’imagination. En effet, le lecteur doit se représenter les lieux et les personnages. Par exemple, chacun imagine Poudlard à sa façon. Ainsi, la lecture fait travailler l’esprit. »
! Un exemple n’est pas un argument : il illustre l’argument.
! Trop de connecteurs tuent le connecteur : un par lien logique suffit.
? « Car » exprime… | la cause | la conséquence | l’opposition >> Il donne la raison.
? « Cependant » exprime… | l’opposition | l’addition | la cause >> Il introduit une nuance.
? Dans un paragraphe argumenté, l’exemple sert à… | illustrer l’argument | remplacer l’argument | conclure >> Il rend l’argument concret.
`;export{e as default};