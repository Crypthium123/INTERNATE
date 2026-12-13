var e=`@etude\r
* Ensemble de définition : les $x$ pour lesquels $f(x)$ existe\r
* Image : $f(a)$, la hauteur de la courbe en $x=a$\r
* Antécédent : un $x$ tel que $f(x)=b$\r
* Racine : un $x$ où la courbe coupe l'axe horizontal\r
* Extremum : le plus haut ou le plus bas point local de la courbe\r
+ Cherche l'ensemble de définition : dénominateur non nul, racine positive, logarithme strictement positif.\r
+ Calcule $f'(x)$ et factorise-la.\r
+ Étudie le signe de $f'$ : positive, la fonction monte ; négative, elle descend.\r
+ Dresse le tableau de variations avec les valeurs aux extremums.\r
+ Vérifie avec la courbe.\r
= Pour $f(x)=x^2-4x+1$ : $f'(x)=2x-4$ s'annule en $2$. $f$ descend avant $2$, monte après, et son minimum vaut $f(2)=-3$.\r
! Une dérivée nulle ne suffit pas pour un extremum : il faut qu'elle change de signe. Exemple : $x^3$ en $0$.\r
! Ne confonds pas le signe de $f$ et celui de $f'$.\r
? Si $f'(x)<0$ sur un intervalle, alors $f$ y est | décroissante | croissante | négative | nulle >> Le signe de la dérivée donne le sens de variation.\r
? L'ensemble de définition de $\\dfrac{1}{x-3}$ est | tous les réels sauf 3 | tous les réels | $]3;+\\infty[$ | tous les réels sauf 0 >> Le dénominateur ne doit pas être nul.\r
? Le minimum de $x^2-6x+10$ vaut | 1 | 3 | 10 | $-6$ >> Il est atteint en $x=3$, et $f(3)=9-18+10=1$.\r
? L'ensemble de définition de $\\sqrt{x+2}$ est | $[-2;+\\infty[$ | $]-2;+\\infty[$ | $[2;+\\infty[$ | $\\mathbb{R}$ >> Il faut $x+2\\geq 0$.\r
? La fonction $x^3$ a pour dérivée en 0 | 0, sans extremum | 0, avec un minimum | 3 | rien >> $3x^2$ ne change pas de signe en 0.\r
@equations\r
* Équation : une égalité avec une inconnue\r
* Discriminant : $\\Delta=b^2-4ac$ pour $ax^2+bx+c=0$\r
* Si $\\Delta>0$ : deux solutions $\\dfrac{-b\\pm\\sqrt{\\Delta}}{2a}$\r
* Si $\\Delta=0$ : une solution $\\dfrac{-b}{2a}$\r
* Produit nul : un produit est nul si l'un de ses facteurs est nul\r
+ Passe tout du même côté pour avoir $=0$.\r
+ Regarde le degré : premier degré, on isole $x$ ; second degré, factorisation ou discriminant.\r
+ Calcule les solutions.\r
+ Remplace dans l'équation de départ pour vérifier.\r
= $x^2-5x+6=0$ : $\\Delta=25-24=1$, donc $x=\\dfrac{5-1}{2}=2$ ou $x=\\dfrac{5+1}{2}=3$.\r
! On change de signe quand on change de côté, pas quand on divise.\r
! Multiplier une inégalité par un nombre négatif change son sens.\r
? Les solutions de $x^2=9$ sont | $-3$ et $3$ | $3$ | $81$ | $4{,}5$ >> Un carré a deux racines opposées.\r
? Si $\\Delta<0$, l'équation a | aucune solution réelle | une solution | deux solutions | une infinité >> Un carré n'est jamais négatif.\r
? La solution de $3x-7=8$ est | 5 | $\\dfrac13$ | 15 | $-5$ >> $3x=15$.\r
? $(x-1)(x+4)=0$ donne | $1$ et $-4$ | $-1$ et $4$ | $4$ | $3$ >> Produit nul.\r
? $-2x<6$ donne | $x>-3$ | $x<-3$ | $x>3$ | $x<3$ >> On divise par $-2$, donc on retourne le signe.\r
@stats\r
* Moyenne : somme des valeurs divisée par l'effectif\r
* Médiane : la valeur qui coupe la série triée en deux\r
* Quartile $Q_1$ : au moins 25 % des valeurs lui sont inférieures ou égales\r
* Écart interquartile : $Q_3-Q_1$, la dispersion autour de la médiane\r
* Écart type : la dispersion autour de la moyenne\r
+ Trie la série.\r
+ Calcule l'effectif total, puis les effectifs cumulés.\r
+ Choisis un couple : moyenne et écart type, ou médiane et écart interquartile.\r
+ Compare deux séries avec le même couple, puis conclus par une phrase.\r
= Série 8, 10, 10, 13, 19 : moyenne $\\dfrac{60}{5}=12$, médiane 10. La note 19 tire la moyenne vers le haut.\r
! La médiane se lit sur la série triée.\r
! Une moyenne de moyennes est fausse si les effectifs diffèrent.\r
? La médiane de 3, 9, 1, 7, 5 est | 5 | 1 | 7 | 25 >> Triée : 1, 3, 5, 7, 9.\r
? Une valeur extrême change surtout | la moyenne | la médiane | l'effectif | les quartiles\r
? Deux classes ont la même moyenne. La plus homogène a | le plus petit écart type | le plus grand écart type | le plus d'élèves | la plus grande médiane\r
? 10 (coefficient 1) et 16 (coefficient 2) donnent | 14 | 13 | 12 | 16 >> $(10+32)\\div 3$.\r
? Si on ajoute 2 à toutes les valeurs, l'écart type | ne change pas | augmente de 2 | double | baisse\r
@binomiale\r
* Épreuve de Bernoulli : deux issues, succès de probabilité $p$ ou échec\r
* Loi binomiale $B(n,p)$ : le nombre de succès en $n$ épreuves identiques et indépendantes\r
* $P(X=k)=\\binom nk p^k(1-p)^{n-k}$\r
* Espérance : $np$\r
* Écart type : $\\sqrt{np(1-p)}$\r
+ Justifie : épreuves identiques, indépendantes, deux issues.\r
+ Donne $n$ et $p$.\r
+ Traduis la question : « au moins 3 » devient $P(X\\geq 3)=1-P(X\\leq 2)$.\r
+ Calcule et conclus par une phrase.\r
= On lance 10 fois un dé : $P(\\text{au moins un 6})=1-\\left(\\dfrac56\\right)^{10}\\approx 0{,}84$.\r
! Un tirage sans remise n'est pas une loi binomiale.\r
! « Plus de 3 » veut dire $X\\geq 4$.\r
? $X$ suit $B(20\\,;\\,0{,}3)$. Son espérance vaut | 6 | 0,3 | 14 | 4,2 >> $np$.\r
? « Au moins un succès » se calcule avec | $1-P(X=0)$ | $P(X=1)$ | $P(X\\leq 1)$ | $1-P(X=1)$\r
? $\\binom{5}{2}$ vaut | 10 | 20 | 7 | 25\r
? Les épreuves doivent être | indépendantes | dépendantes | incompatibles | rangées\r
? La variance de $B(100\\,;\\,0{,}5)$ est | 25 | 50 | 5 | 100 >> $np(1-p)$.\r
@suites\r
* Suite arithmétique : on ajoute toujours $r$, $u_n=u_0+nr$\r
* Suite géométrique : on multiplie toujours par $q$, $u_n=u_0q^n$\r
* Somme arithmétique : nombre de termes fois la moyenne du premier et du dernier\r
* Somme géométrique : $u_0\\dfrac{1-q^{n+1}}{1-q}$\r
* Limite : $q^n$ tend vers 0 si $-1<q<1$, vers $+\\infty$ si $q>1$\r
+ Calcule les premiers termes.\r
+ Différence constante : arithmétique. Quotient constant : géométrique.\r
+ Écris $u_n$ en fonction de $n$.\r
+ Pour les variations, étudie le signe de $u_{n+1}-u_n$.\r
= Un livret à 3 % : $u_n=1000\\times 1{,}03^n$. Il dépasse 1200 € à partir de $n=7$.\r
! Une hausse de 5 % correspond à $q=1{,}05$, pas $0{,}05$.\r
! De $u_0$ à $u_n$, il y a $n+1$ termes.\r
? Une baisse de 20 % par an donne | $q=0{,}8$ | $q=0{,}2$ | $q=1{,}2$ | $r=-20$\r
? $u_0=5$ et $r=3$ : $u_{10}$ vaut | 35 | 30 | 38 | 15\r
? $1+2+\\dots+100$ vaut | 5050 | 10100 | 5000 | 1050\r
? La limite de $0{,}9^n$ est | 0 | 1 | $+\\infty$ | 0,9\r
? $u_{n+1}=u_n+n$ est | ni l'une ni l'autre | arithmétique | géométrique | constante >> La différence dépend de $n$.\r
@trigo\r
* Cosinus : l'abscisse du point sur le cercle\r
* Sinus : l'ordonnée du point sur le cercle\r
* Radian : $180°=\\pi$ rad\r
* $\\cos^2x+\\sin^2x=1$\r
* Parité : $\\cos(-x)=\\cos x$ et $\\sin(-x)=-\\sin x$\r
+ Convertis l'angle en radians : fois $\\pi$, divisé par 180.\r
+ Ramène-le entre $-\\pi$ et $\\pi$ en ajoutant ou retirant $2\\pi$.\r
+ Place le point et lis ses coordonnées.\r
= $\\dfrac{13\\pi}{6}=2\\pi+\\dfrac{\\pi}{6}$ donc $\\cos\\dfrac{13\\pi}{6}=\\dfrac{\\sqrt3}{2}$.\r
! Vérifie que ta calculatrice est en radians.\r
! $\\cos(a+b)$ n'est pas $\\cos a+\\cos b$.\r
? $\\cos\\dfrac{\\pi}{3}$ vaut | $\\dfrac12$ | $\\dfrac{\\sqrt3}{2}$ | $\\dfrac{\\sqrt2}{2}$ | 0\r
? 150° en radians, c'est | $\\dfrac{5\\pi}{6}$ | $\\dfrac{2\\pi}{3}$ | $\\dfrac{3\\pi}{4}$ | $\\dfrac{6\\pi}{5}$\r
? $\\sin(\\pi-x)$ vaut | $\\sin x$ | $-\\sin x$ | $\\cos x$ | $-\\cos x$\r
? Si $\\sin x=0{,}6$ et $x$ est entre 0 et $\\frac{\\pi}{2}$, $\\cos x$ vaut | 0,8 | 0,4 | $-0{,}8$ | 0,36 >> $1-0{,}36=0{,}64$.\r
? La période du sinus est | $2\\pi$ | $\\pi$ | 1 | 360\r
@geometrie\r
* Pythagore : dans un triangle rectangle, hypoténuse² = somme des carrés des deux autres côtés\r
* Thalès : deux droites parallèles coupent deux sécantes en longueurs proportionnelles\r
* Sinus : opposé sur hypoténuse\r
* Échelle : si les longueurs sont multipliées par $k$, les aires le sont par $k^2$ et les volumes par $k^3$\r
+ Fais un schéma à main levée avec les données.\r
+ Repère l'angle droit, les parallèles, les figures connues.\r
+ Cite le théorème, remplace, calcule.\r
+ Vérifie l'unité et l'ordre de grandeur.\r
= Triangle rectangle de côtés 3 et 4 : hypoténuse $\\sqrt{9+16}=5$.\r
! $1\\text{ m}^2=10\\,000\\text{ cm}^2$, pas 100.\r
! Pythagore ne marche que dans un triangle rectangle.\r
? L'aire d'un disque de rayon 3 est | $9\\pi$ | $6\\pi$ | $3\\pi$ | $18\\pi$\r
? On double les côtés d'un cube. Son volume est | multiplié par 8 | doublé | multiplié par 4 | multiplié par 6\r
? Un litre, c'est | 1 dm³ | 1 m³ | 1 cm³ | 10 dm³\r
? Les côtés 6, 8 et 10 forment un triangle | rectangle | équilatéral | isocèle | impossible >> $36+64=100$.\r
? Le volume d'un cône, c'est le cylindre de même base et même hauteur | divisé par 3 | divisé par 2 | multiplié par 3 | identique\r
@vecteurs\r
* Coordonnées de $\\vec{AB}$ : $(x_B-x_A\\,;\\,y_B-y_A)$\r
* Norme : $\\sqrt{x^2+y^2}$\r
* Colinéaires : $xy'-x'y=0$\r
* Produit scalaire : $xx'+yy'=\\|\\vec u\\|\\|\\vec v\\|\\cos\\theta$\r
* Orthogonaux : produit scalaire nul\r
+ Calcule les coordonnées des vecteurs utiles.\r
+ Parallèles ou alignés : teste la colinéarité.\r
+ Perpendiculaires : teste le produit scalaire.\r
+ Pour une droite, trouve un vecteur directeur, puis remplace un point.\r
= $A(1;2)$, $B(4;6)$ : $\\vec{AB}(3;4)$, donc $AB=\\sqrt{9+16}=5$.\r
! C'est toujours arrivée moins départ.\r
! La droite $ax+by+c=0$ a pour vecteur directeur $(-b;a)$ et pour vecteur normal $(a;b)$.\r
? $\\vec u(2;3)$ et $\\vec v(-3;2)$ sont | orthogonaux | colinéaires | égaux | opposés\r
? Un vecteur directeur de $y=2x+1$ est | $(1;2)$ | $(2;1)$ | $(-2;1)$ | $(1;1)$\r
? La norme de $(6;8)$ est | 10 | 14 | 100 | 48\r
? $\\vec u(2;-1)$ est colinéaire à | $(-4;2)$ | $(1;2)$ | $(4;2)$ | $(-1;2)$\r
? Le milieu de $A(1;5)$ et $B(3;1)$ est | $(2;3)$ | $(1;-2)$ | $(4;6)$ | $(2;2)$\r
@nombres\r
* Nombre premier : il a exactement deux diviseurs, 1 et lui-même\r
* PGCD : le plus grand diviseur commun\r
* PPCM : le plus petit multiple commun, $\\dfrac{ab}{\\text{PGCD}}$\r
* Fraction irréductible : numérateur et dénominateur sans diviseur commun\r
* Puissances : $a^n\\times a^m=a^{n+m}$ et $a^{-n}=\\dfrac{1}{a^n}$\r
+ Décompose en facteurs premiers : essaie 2, 3, 5, 7, 11…\r
+ PGCD : garde les facteurs communs, au plus petit exposant.\r
+ PPCM : garde tous les facteurs, au plus grand exposant.\r
= $60=2^2\\times3\\times5$ et $72=2^3\\times3^2$ : PGCD $12$, PPCM $360$.\r
! 1 n'est pas premier.\r
! $(a+b)^2$ n'est pas $a^2+b^2$.\r
? Le PGCD de 48 et 36 est | 12 | 6 | 144 | 4\r
? Lequel est premier ? | 97 | 91 | 87 | 51 >> $91=7\\times13$.\r
? $2^{-3}$ vaut | $\\dfrac18$ | $-8$ | $-6$ | 8\r
? $\\sqrt{50}$ s'écrit | $5\\sqrt2$ | $25\\sqrt2$ | $2\\sqrt5$ | $10\\sqrt5$\r
? $\\dfrac23+\\dfrac14$ vaut | $\\dfrac{11}{12}$ | $\\dfrac37$ | $\\dfrac{3}{12}$ | $\\dfrac{5}{12}$\r
@grapheur\r
* Affine : $f(x)=ax+b$, une droite de pente $a$\r
* Polynôme du second degré : une parabole, vers le haut si $a>0$\r
* Exponentielle : toujours positive, elle finit par dépasser toutes les puissances\r
* Logarithme : l'inverse de l'exponentielle, défini pour $x>0$\r
* Translation : $f(x-a)+b$ décale de $a$ à droite et $b$ en haut\r
+ Trace la fonction, puis change un seul paramètre à la fois.\r
+ Observe ce qui bouge : la pente, la hauteur, le sommet.\r
+ Superpose deux courbes pour résoudre $f(x)=g(x)$.\r
= Trace $x^2$ puis $(x-3)^2+1$ : la parabole s'est déplacée de 3 à droite et de 1 vers le haut.\r
! Une courbe à l'écran ne prouve rien : elle aide à deviner, le calcul démontre.\r
? La courbe de $f(x)+2$ est celle de $f$ décalée | vers le haut | vers le bas | à droite | à gauche\r
? La courbe de $f(x-3)$ est décalée de 3 | à droite | à gauche | en haut | en bas\r
? $e^0$ vaut | 1 | 0 | $e$ | impossible\r
? $\\ln 1$ vaut | 0 | 1 | $e$ | impossible\r
? Le sommet de $(x-2)^2+5$ est | $(2;5)$ | $(-2;5)$ | $(2;-5)$ | $(5;2)$\r
@exos\r
* Développer : transformer un produit en somme\r
* Factoriser : transformer une somme en produit\r
* Ordre des calculs : parenthèses, puissances, multiplications, additions\r
+ Commence par un thème facile et vise 8 sur 10.\r
+ Refais tout de suite ceux que tu as ratés.\r
+ Passe au niveau au-dessus quand tu réponds sans réfléchir.\r
! Écris les étapes sur une feuille : la plupart des erreurs viennent du calcul mental.\r
? $(x+3)^2$ vaut | $x^2+6x+9$ | $x^2+9$ | $x^2+3x+9$ | $2x+6$\r
? $x^2-16$ se factorise en | $(x-4)(x+4)$ | $(x-4)^2$ | $(x-8)(x+2)$ | impossible\r
? $2+3\\times4$ vaut | 14 | 20 | 24 | 9\r
? Un prix monte de 10 % puis baisse de 10 % | il a baissé de 1 % | il est revenu au départ | il a monté de 1 % | il a baissé de 10 % >> $1{,}1\\times0{,}9=0{,}99$.\r
? $\\dfrac{3}{4}$ de 60 vaut | 45 | 80 | 40 | 15\r
@matrices\r
* Déterminant : nul, la matrice n'est pas inversible\r
* Rang : le nombre de lignes indépendantes\r
* Produit : ligne par colonne, $AB\\neq BA$ en général\r
* Valeur propre : $\\lambda$ tel que $AX=\\lambda X$ avec $X\\neq0$\r
+ Écris le système sous la forme $AX=B$.\r
+ Échelonne avec le pivot de Gauss.\r
+ Compare le rang et le nombre d'inconnues.\r
= $\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc$\r
! On ne divise pas par une matrice : on multiplie par l'inverse, du bon côté.\r
? $\\det(2A)$ pour $A$ de taille 3 vaut | $8\\det A$ | $2\\det A$ | $6\\det A$ | $4\\det A$\r
? Une matrice $2\\times3$ fois une $3\\times4$ donne | $2\\times4$ | $3\\times3$ | $4\\times2$ | impossible\r
? Si $\\det A=0$, alors $AX=0$ a | une infinité de solutions | aucune solution | une seule solution | deux solutions\r
? La trace est la somme | des coefficients de la diagonale | des lignes | des colonnes | de tout\r
? $(AB)^{-1}$ vaut | $B^{-1}A^{-1}$ | $A^{-1}B^{-1}$ | $AB$ | $BA$\r
@integrales\r
* Intégrale : l'aire comptée positivement au-dessus de l'axe, négativement en dessous\r
* Théorème : $\\int_a^b f=F(b)-F(a)$ avec $F'=f$\r
* Par parties : $\\int u'v=[uv]-\\int uv'$\r
* Valeur moyenne : $\\dfrac{1}{b-a}\\int_a^b f$\r
+ Reconnais une primitive directe.\r
+ Sinon, cherche la forme $u'\\,g(u)$.\r
+ Produit de deux types de fonctions : essaie l'intégration par parties.\r
+ Vérifie en dérivant.\r
= $\\int_0^1 xe^x\\,dx=[xe^x]_0^1-\\int_0^1e^x\\,dx=e-(e-1)=1$\r
! Une intégrale nulle ne veut pas dire fonction nulle.\r
? $\\int_0^2 x\\,dx$ vaut | 2 | 4 | 1 | 0\r
? Une primitive de $\\cos(2x)$ est | $\\frac12\\sin(2x)$ | $2\\sin(2x)$ | $-\\sin(2x)$ | $\\sin(2x)$\r
? $\\int_1^e\\frac1x\\,dx$ vaut | 1 | $e$ | $e-1$ | 0\r
? L'intégrale d'une fonction impaire sur $[-1;1]$ vaut | 0 | 1 | 2 | ça dépend\r
? Avec deux fois plus de rectangles au point milieu, l'erreur est environ | divisée par 4 | divisée par 2 | divisée par 16 | identique\r
@lois\r
* Loi normale : courbe en cloche, 95 % des valeurs à moins de $1{,}96\\,\\sigma$ de la moyenne\r
* Centrer réduire : $Z=\\dfrac{X-\\mu}{\\sigma}$\r
* Loi de Poisson : le nombre d'évènements rares, moyenne et variance égales à $\\lambda$\r
* Loi exponentielle : un temps d'attente sans mémoire\r
* Loi de Student : comme la normale, avec des queues plus épaisses\r
+ Identifie la situation : comptage, mesure, attente.\r
+ Donne la loi et ses paramètres.\r
+ Traduis la question en probabilité.\r
+ Centre et réduis si tu lis dans une table.\r
= $X$ suit $N(100;15)$ : $P(X>130)=P(Z>2)\\approx0{,}023$.\r
! Fais attention : certains livres notent $N(\\mu;\\sigma^2)$, avec la variance.\r
? Environ quelle part est à moins d'un écart type de la moyenne ? | 68 % | 95 % | 50 % | 99 %\r
? Une loi de Poisson de paramètre 4 a pour variance | 4 | 2 | 16 | 0,25\r
? $P(X=3)$ pour une loi continue vaut | 0 | 1 | $f(3)$ | 0,5\r
? Quand les degrés de liberté augmentent, Student tend vers | la loi normale | la loi uniforme | Poisson | le khi-deux\r
? Si $Z$ suit $N(0;1)$, $P(Z<0)$ vaut | 0,5 | 0 | 1 | 0,95\r
@hypotheses\r
* $H_0$ : l'hypothèse nulle, « il n'y a pas d'effet »\r
* p-valeur : la probabilité d'un résultat au moins aussi extrême si $H_0$ est vraie\r
* Risque $\\alpha$ : rejeter $H_0$ alors qu'elle est vraie\r
* Risque $\\beta$ : garder $H_0$ alors qu'elle est fausse\r
* Puissance : $1-\\beta$\r
+ Pose $H_0$ et $H_1$.\r
+ Choisis le test selon tes variables : deux moyennes, Student ; deux catégories, khi-deux ; deux mesures, corrélation.\r
+ Vérifie les conditions : taille, normalité, effectifs théoriques d'au moins 5.\r
+ Compare la p-valeur à 0,05.\r
+ Conclus en français, avec la taille de l'effet.\r
= $t(18)=2{,}5$, $p=0{,}02$ : la différence est significative, on rejette $H_0$ au seuil de 5 %.\r
! Significatif ne veut pas dire important.\r
! Une corrélation ne prouve pas une cause.\r
? $p=0{,}03$ au seuil de 5 % : on | rejette $H_0$ | accepte $H_0$ | prouve $H_1$ | recommence\r
? Pour croiser le sexe et la filière choisie, on utilise | le khi-deux | le test de Student | la corrélation | l'ANOVA\r
? Le risque de première espèce est de | rejeter $H_0$ à tort | garder $H_0$ à tort | se tromper de test | oublier des données\r
? $r=-0{,}9$ signifie | un lien fort et négatif | aucun lien | un lien faible | une erreur\r
? Pour comparer trois moyennes, on utilise | l'ANOVA | trois tests de Student | le khi-deux | la médiane\r
@derivees\r
* Dérivée : la pente de la courbe en un point\r
* Primitive : le chemin inverse, une fonction dont on connaît la dérivée\r
* Composée : la dérivée de $f(u)$ est $u'\\times f'(u)$\r
+ Apprends cinq formules par jour, dans les deux sens.\r
+ Écris $u$ et $v$ avant de dériver un produit ou un quotient.\r
+ Pour vérifier une primitive, dérive-la.\r
= $f(x)=x^2e^x$ : $u=x^2$, $v=e^x$, donc $f'(x)=2xe^x+x^2e^x=xe^x(x+2)$.\r
! La dérivée d'un produit n'est pas le produit des dérivées.\r
! Une primitive se donne à une constante près.\r
? La dérivée de $3x^4$ est | $12x^3$ | $3x^3$ | $12x^4$ | $7x^3$\r
? La dérivée de $e^{2x}$ est | $2e^{2x}$ | $e^{2x}$ | $2xe^{2x}$ | $e^2$\r
? La dérivée de $\\ln(3x)$ est | $\\dfrac1x$ | $\\dfrac{1}{3x}$ | $\\dfrac3x$ | $3\\ln x$ >> $\\dfrac{u'}{u}=\\dfrac{3}{3x}$.\r
? Une primitive de $2x$ est | $x^2+5$ | $2$ | $2x^2$ | $\\dfrac{x^2}{2}$\r
? La dérivée de $\\dfrac1x$ est | $-\\dfrac{1}{x^2}$ | $\\dfrac{1}{x^2}$ | $\\ln x$ | $-\\dfrac1x$\r
? La tangente en $a$ a pour équation | $y=f'(a)(x-a)+f(a)$ | $y=f(a)(x-a)+f'(a)$ | $y=f'(a)x$ | $y=f(a)x+a$\r
`;export{e as default};