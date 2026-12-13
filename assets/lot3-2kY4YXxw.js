var e=`@probas
* Expérience aléatoire : on connaît les résultats possibles, mais pas celui qu’on va obtenir
* Probabilité d’un événement (cas équiprobables) : $P = \\dfrac{\\text{cas favorables}}{\\text{cas possibles}}$
* Fréquence : nombre de succès divisé par le nombre d’essais
* Loi des grands nombres : quand on répète beaucoup l’expérience, la fréquence se rapproche de la probabilité
* Événement contraire : $P(\\bar A) = 1 - P(A)$
+ Liste toutes les issues possibles (un tableau à double entrée aide pour deux dés).
+ Compte les issues favorables.
+ Divise par le nombre total d’issues.
+ Vérifie qu’une probabilité est toujours entre 0 et 1.
= Avec deux dés, il y a 36 issues ; 6 donnent une somme de 7, donc $P = 6/36 = 1/6$.
! Avoir eu 5 fois « face » ne rend pas « pile » plus probable au lancer suivant : la pièce n’a pas de mémoire.
! Sur peu de lancers, la fréquence peut être très loin de la probabilité.
? Quelle est la probabilité de faire 6 avec un dé ? | 1/6 | 1/2 | 6 >> Une issue favorable sur six.
? Avec deux dés, la somme la plus probable est… | 7 | 12 | 2 >> 6 façons de faire 7, une seule de faire 2 ou 12.
? Une urne contient 3 boules rouges et 2 bleues. P(rouge) = … | 3/5 | 3/2 | 1/3 >> 3 rouges sur 5 boules.

@energie
* Puissance $P$ : en watts (W), la vitesse à laquelle un appareil consomme de l’énergie
* Énergie : $E = P \\times t$ ; en joules si $P$ en W et $t$ en s, en kWh si $P$ en kW et $t$ en h
* Kilowattheure : $1\\ \\text{kWh} = 3{,}6 \\times 10^6$ J
* Coût : énergie en kWh multipliée par le prix du kWh
+ Lis la puissance sur l’étiquette de l’appareil.
+ Convertis-la en kW (divise par 1000).
+ Multiplie par la durée d’utilisation en heures.
+ Multiplie par le prix du kWh.
= Un radiateur de 1500 W allumé 6 h : $1{,}5 \\times 6 = 9$ kWh, soit environ 2,25 € à 0,25 € le kWh.
! Le kWh est une énergie, le kW une puissance : ce n’est pas la même chose.
! Un petit appareil allumé tout le temps peut coûter plus cher qu’un gros appareil utilisé quelques minutes.
? Une lampe de 10 W allumée 10 h consomme… | 0,1 kWh | 100 kWh | 1 kWh >> $0{,}01 \\times 10 = 0{,}1$ kWh.
? L’unité de puissance est… | le watt | le kilowattheure | le joule >> Le kWh et le joule sont des énergies.
? 1 kWh vaut… | 3,6 millions de joules | 1000 joules | 3600 joules >> $1000 \\text{ W} \\times 3600 \\text{ s}$.

@sohcahtoa
* Côté adjacent : le côté de l’angle droit qui touche l’angle étudié
* Côté opposé : le côté en face de l’angle étudié
* Cosinus : $\\cos \\alpha = \\dfrac{\\text{adjacent}}{\\text{hypoténuse}}$
* Sinus : $\\sin \\alpha = \\dfrac{\\text{opposé}}{\\text{hypoténuse}}$
* Tangente : $\\tan \\alpha = \\dfrac{\\text{opposé}}{\\text{adjacent}}$
+ Repère l’angle droit, l’hypoténuse et l’angle étudié.
+ Nomme le côté connu et le côté cherché (adjacent, opposé, hypoténuse).
+ Choisis la formule qui contient les deux : SOH, CAH ou TOA.
+ Calcule, avec la calculatrice en mode degrés.
= Angle de 30° et hypoténuse de 10 cm : opposé $= 10 \\times \\sin 30° = 5$ cm.
! Vérifie que ta calculatrice est en degrés, pas en radians.
! Ces formules ne marchent que dans un triangle rectangle.
? Dans un triangle rectangle, cos α = … | adjacent ÷ hypoténuse | opposé ÷ hypoténuse | opposé ÷ adjacent >> CAH.
? sin 30° vaut… | 0,5 | 1 | 0,866 >> C’est une valeur à connaître.
? Pour trouver un angle quand on connaît opposé et adjacent, on utilise… | arctan | arccos | arcsin >> TOA : tangente = opposé ÷ adjacent.

@refraction
* Réfraction : changement de direction de la lumière quand elle passe d’un milieu transparent à un autre
* Indice de réfraction : $n = \\dfrac{c}{v}$, toujours supérieur ou égal à 1
* Loi de Snell-Descartes : $n_1 \\sin i = n_2 \\sin r$
* Angles : mesurés par rapport à la normale, la perpendiculaire à la surface
* Réflexion totale : si on passe vers un milieu moins réfringent et que $i$ dépasse l’angle limite, plus rien ne traverse
+ Trace la normale au point d’incidence.
+ Mesure l’angle d’incidence par rapport à la normale.
+ Applique $n_1 \\sin i = n_2 \\sin r$.
+ Calcule $r = \\arcsin\\left(\\dfrac{n_1 \\sin i}{n_2}\\right)$, si c’est possible.
= De l’air vers l’eau avec $i = 40°$ : $\\sin r = \\sin 40° / 1{,}33 \\approx 0{,}48$, donc $r \\approx 29°$.
! Les angles se mesurent par rapport à la normale, pas par rapport à la surface.
! Vers un milieu plus réfringent, le rayon se rapproche de la normale.
? De l’air vers le verre, le rayon… | se rapproche de la normale | s’écarte de la normale | ne dévie pas >> $n_2 > n_1$ donc $r < i$.
? La réflexion totale est possible… | du verre vers l’air | de l’air vers le verre | jamais >> Il faut aller vers un milieu d’indice plus petit.
? À incidence normale (i = 0°), le rayon… | ne dévie pas | est réfléchi totalement | dévie de 90° >> $\\sin r = 0$.

@forces
* Poids : $P = m\\,g$, vertical, vers le bas, avec $g \\approx 9{,}81$ N/kg
* Réaction normale : perpendiculaire au support
* Frottement : parallèle au support, opposé au mouvement ; $f = \\mu R$ quand ça glisse
* Deuxième loi de Newton : $\\sum \\vec F = m\\,\\vec a$
* Sur un plan incliné sans frottement : $a = g \\sin \\alpha$
+ Fais le bilan des forces et dessine-les.
+ Choisis un repère : un axe le long de la pente, un axe perpendiculaire.
+ Projette chaque force sur les deux axes.
+ Applique la deuxième loi de Newton sur chaque axe.
= Bloc sur une pente de 30° sans frottement : $a = 9{,}81 \\times \\sin 30° \\approx 4{,}9$ m/s².
! Le poids n’est pas perpendiculaire à la pente : il est vertical.
! Si le bloc ne bouge pas, la somme des forces est nulle (première loi).
? Sans frottement, l’accélération sur un plan incliné dépend… | seulement de l’angle | de la masse | de la couleur >> $a = g\\sin\\alpha$ : la masse s’élimine.
? Le poids d’un objet de 2 kg vaut environ… | 19,6 N | 2 N | 9,81 kg >> $P = mg = 2 \\times 9{,}81$.
? Un bloc posé reste immobile : la somme des forces est… | nulle | égale au poids | égale au frottement >> Principe d’inertie.

@beerlambert
* Couleur d’une solution : elle absorbe certaines couleurs et on voit la couleur complémentaire
* Absorbance $A$ : mesure la lumière absorbée, sans unité
* Loi de Beer-Lambert : $A = \\varepsilon\\,\\ell\\,c$, l’absorbance est proportionnelle à la concentration
* Droite d’étalonnage : on mesure $A$ pour des solutions connues, puis on lit la concentration d’une solution inconnue
+ Choisis la longueur d’onde où la solution absorbe le plus.
+ Prépare des solutions étalons de concentrations connues.
+ Mesure leurs absorbances et trace $A = f(c)$ : c’est une droite qui passe par l’origine.
+ Mesure l’absorbance de l’inconnue et lis sa concentration sur la droite.
= Si $A = 0{,}60$ et la droite donne $A = 150 \\times c$, alors $c = 0{,}60 / 150 = 4{,}0 \\times 10^{-3}$ mol/L.
! La loi n’est valable que pour des solutions assez diluées.
! Une solution bleue absorbe surtout l’orange, pas le bleu.
? Une solution qui absorbe le rouge apparaît… | bleu-vert (cyan) | rouge | noire >> On voit la couleur complémentaire.
? Si on double la concentration, l’absorbance… | double | ne change pas | est divisée par deux >> $A = \\varepsilon\\,\\ell\\,c$.
? On règle le spectrophotomètre sur… | la longueur d’onde la plus absorbée | la couleur de la solution | 500 nm toujours >> C’est là que la mesure est la plus précise.

@incertitudes
* Mesures répétées : elles ne donnent pas toutes la même valeur, à cause du hasard
* Moyenne : la meilleure estimation de la valeur mesurée
* Écart-type expérimental $s$ : la dispersion des mesures
* Incertitude-type : $u = \\dfrac{s}{\\sqrt n}$
* Écart normalisé : $z = \\dfrac{|m - m_{ref}|}{u}$ ; si $z \\le 2$, la mesure est compatible avec la référence
+ Fais plusieurs mesures dans les mêmes conditions.
+ Calcule la moyenne et l’écart-type (calculatrice ou tableur).
+ Calcule $u = s / \\sqrt n$ et garde 1 ou 2 chiffres significatifs.
+ Écris le résultat : $m = (\\text{valeur} \\pm u)$ unité, puis compare à la référence avec $z$.
= 10 mesures de $g$, moyenne 9,815, $s = 0{,}030$ : $u = 0{,}0095$, on écrit $g = 9{,}815 \\pm 0{,}010$ m/s² et $z = 0{,}5$ : compatible.
! On n’écrit pas 12 chiffres après la virgule : l’incertitude fixe la précision.
! Plus on fait de mesures, plus l’incertitude-type diminue (en $1/\\sqrt n$).
? Si on fait 4 fois plus de mesures, l’incertitude-type est… | divisée par 2 | divisée par 4 | inchangée >> $u = s/\\sqrt n$.
? Un écart normalisé z = 5 signifie… | la mesure n’est pas compatible avec la référence | la mesure est parfaite | il faut moins de mesures >> Au-delà de 2, on cherche une erreur.
? Combien de chiffres significatifs garde-t-on pour une incertitude ? | 1 ou 2 | 5 | autant que possible >> L’incertitude n’est elle-même qu’une estimation.

@euler
* Équation différentielle : une équation qui relie une fonction et sa dérivée, comme $y' = ay + b$
* Méthode d’Euler : on approche la courbe par une suite de petits segments de tangente
* Formule : $y(t + h) \\approx y(t) + h \\times y'(t)$
* Pas $h$ : plus il est petit, plus l’approximation est bonne, mais plus il faut de calculs
+ Pars de la condition initiale $y(0) = y_0$.
+ Calcule la pente $y'(t)$ avec l’équation.
+ Avance d’un pas : $y_{n+1} = y_n + h\\,y'(t_n)$.
+ Recommence jusqu’au temps voulu (une boucle en Python ou un tableur).
= $y' = y$, $y(0) = 1$, $h = 0{,}5$ : $y(0{,}5) \\approx 1{,}5$ puis $y(1) \\approx 2{,}25$, alors que la vraie valeur est $e \\approx 2{,}72$.
! Avec un pas trop grand, la méthode peut s’éloigner beaucoup de la vraie solution.
! La méthode d’Euler donne une approximation, jamais la solution exacte.
? Dans la méthode d’Euler, $y_{n+1} = $ … | $y_n + h\\,y'_n$ | $y_n \\times h$ | $y'_n + h$ >> On suit la tangente sur une longueur h.
? Pour améliorer la précision, on… | diminue le pas | augmente le pas | change la condition initiale >> Des segments plus courts collent mieux à la courbe.
? La solution de $y' = ky$ est… | $Ce^{kt}$ | $kt + C$ | $Ck^t$ >> Croissance ou décroissance exponentielle.

@populations
* Allèle : une version d’un gène ; $p$ et $q$ sont les fréquences des allèles A et a, avec $p + q = 1$
* Équilibre de Hardy-Weinberg : $p^2 + 2pq + q^2 = 1$ pour les génotypes AA, Aa, aa
* Conditions : grande population, pas de sélection, pas de mutation, pas de migration, couples au hasard
* Dérive génétique : variation des fréquences due au hasard, d’autant plus forte que la population est petite
* Sélection naturelle : les allèles qui favorisent la survie et la reproduction deviennent plus fréquents
+ Calcule $p$ à partir des effectifs des génotypes.
+ Calcule les fréquences attendues $p^2$, $2pq$, $q^2$.
+ Compare aux fréquences observées.
+ Si elles diffèrent, cherche quelle condition n’est pas respectée.
= Si $q^2 = 0{,}04$ (4 % de malades aa), alors $q = 0{,}2$, $p = 0{,}8$ et $2pq = 0{,}32$ : 32 % de porteurs sains.
! La dérive est due au hasard, la sélection non : il ne faut pas les confondre.
! Dans une petite population, un allèle peut disparaître même s’il n’est pas défavorable.
? Si $p = 0{,}7$, la fréquence des hétérozygotes à l’équilibre est… | 0,42 | 0,49 | 0,09 >> $2 \\times 0{,}7 \\times 0{,}3$.
? La dérive génétique est plus forte dans… | une petite population | une grande population | aucune >> Le hasard d’échantillonnage pèse plus quand on est peu nombreux.
? Si un allèle atteint la fréquence 1, on dit qu’il est… | fixé | perdu | dominant >> Tous les individus le portent.

@graphes
* Graphe : des sommets reliés par des arêtes, éventuellement pondérées (avec un poids, comme une distance)
* Parcours en largeur : on visite les voisins du départ, puis leurs voisins, couche par couche ; on utilise une file
* Parcours en profondeur : on va le plus loin possible, puis on revient en arrière ; on utilise une pile ou la récursivité
* Algorithme de Dijkstra : trouve le plus court chemin depuis un sommet, si les poids sont positifs
+ Représente le graphe (liste ou matrice d’adjacence).
+ Choisis le parcours adapté au problème.
+ Marque les sommets déjà visités pour ne pas boucler.
+ Pour Dijkstra, traite toujours le sommet non visité le plus proche et mets à jour les distances de ses voisins.
= De A à G : A → C (3) → D (2) → G (6), longueur 11, plus court que A → B → E → G (15).
! Sans marquer les sommets visités, un parcours peut tourner en rond.
! Dijkstra ne marche pas avec des poids négatifs.
? Le parcours en largeur utilise… | une file | une pile | un dictionnaire trié >> Premier entré, premier sorti.
? Le parcours en profondeur utilise… | une pile | une file | un tableau trié >> Dernier entré, premier sorti.
? Dijkstra sert à… | trouver le plus court chemin | trier une liste | compter les sommets >> Il calcule les distances minimales depuis le départ.

@indices
* Indice base 100 : $I = \\dfrac{V}{V_{base}} \\times 100$
* Taux de variation : $\\dfrac{V_A - V_D}{V_D} \\times 100$
* Coefficient multiplicateur : $\\dfrac{V_A}{V_D} = 1 + \\dfrac{t}{100}$
* Taux de croissance annuel moyen : $\\left(\\dfrac{V_A}{V_D}\\right)^{1/n} - 1$
* Pouvoir d’achat : ce qu’on peut acheter avec son revenu ; il baisse si les prix montent plus vite que les revenus
+ Choisis une année de base.
+ Divise chaque valeur par celle de la base et multiplie par 100.
+ Lis directement l’évolution : un indice de 120 signifie +20 % depuis la base.
+ Pour une évolution réelle, retire l’inflation avec les coefficients multiplicateurs.
= Indice des prix 121 en 2024, base 100 en 2015 : les prix ont augmenté de 21 % en 9 ans.
! Une différence d’indices n’est pas un taux, sauf si l’on part de la base 100.
! Salaire +3 % et inflation +5 % : le pouvoir d’achat baisse d’environ 2 %.
? Un indice passe de 100 à 130. La hausse est de… | 30 % | 130 % | 1,3 % >> Depuis la base 100, la différence est le taux.
? Un indice passe de 120 à 150. La hausse est de… | 25 % | 30 % | 150 % >> $(150 - 120) / 120 = 0{,}25$.
? Si les salaires montent de 2 % et les prix de 2 %, le pouvoir d’achat… | ne change pas | monte de 4 % | baisse de 2 % >> $1{,}02 / 1{,}02 = 1$.

@climat
* Bilan radiatif : la Terre reçoit l’énergie du Soleil et renvoie de l’infrarouge vers l’espace
* Albédo : la part de la lumière solaire réfléchie (environ 0,3 pour la Terre ; la glace en réfléchit beaucoup)
* Effet de serre : certains gaz (vapeur d’eau, CO₂, méthane) absorbent l’infrarouge émis par le sol et en renvoient une partie vers lui
* Sans effet de serre, la température moyenne serait d’environ −18 °C au lieu de +15 °C
* Forçage radiatif : la perturbation du bilan d’énergie causée par l’ajout de gaz à effet de serre
+ Repère l’énergie reçue du Soleil.
+ Retire la part réfléchie (albédo).
+ Ajoute l’effet de serre, qui renvoie de l’énergie vers le sol.
+ À l’équilibre, la Terre émet autant qu’elle absorbe : la température s’ajuste.
= Le CO₂ est passé d’environ 280 ppm en 1850 à plus de 420 ppm aujourd’hui, à cause surtout de la combustion des énergies fossiles.
! L’effet de serre naturel est indispensable à la vie ; c’est son renforcement par les activités humaines qui pose problème.
! La fonte des glaces baisse l’albédo, ce qui réchauffe encore : c’est une rétroaction positive.
? Sans effet de serre, la Terre serait… | glacée (environ −18 °C) | plus chaude | identique >> L’effet de serre naturel apporte environ 33 °C.
? Quand la banquise fond, l’albédo… | diminue | augmente | ne change pas >> L’océan sombre réfléchit moins que la glace.
? Le CO₂ dans l’air vient surtout aujourd’hui… | de la combustion des énergies fossiles | des volcans | de la respiration humaine >> Charbon, pétrole et gaz.
`;export{e as default};