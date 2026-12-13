var e=`@python\r
* Variable : un nom qui garde une valeur\r
* Boucle for : on sait combien de fois répéter\r
* Boucle while : on répète tant qu'une condition est vraie\r
* Fonction : un bloc réutilisable, avec \`return\` pour renvoyer un résultat\r
* Liste : \`l[0]\` est le premier élément, \`l[-1]\` le dernier\r
+ Lis la consigne et écris un exemple d'entrée et de sortie.\r
+ Écris l'algorithme en français.\r
+ Code une petite partie, lance, corrige, continue.\r
+ Teste les cas bizarres : liste vide, zéro, négatif.\r
= \`[x**2 for x in range(4)]\` donne \`[0, 1, 4, 9]\`.\r
! \`=\` affecte, \`==\` compare.\r
! \`range(5)\` s'arrête à 4.\r
? \`len([1, 2, 3])\` vaut | 3 | 2 | 6 | 4\r
? \`7 // 2\` vaut | 3 | 3,5 | 1 | 4\r
? \`7 % 2\` vaut | 1 | 3 | 0 | 3,5\r
? \`"ab" * 3\` donne | "ababab" | une erreur | "ab3" | "aabb"\r
? Une fonction sans \`return\` renvoie | None | 0 | False | une erreur\r
? \`[1,2,3][1]\` vaut | 2 | 1 | 3 | une erreur\r
@codeur\r
* Pas à pas : on voit la ligne exécutée et la valeur de chaque variable\r
* Tortue : \`forward(100)\` avance, \`left(90)\` tourne\r
* Boucle : répéter \`4\` fois « avancer, tourner de 90° » dessine un carré\r
+ Choisis un exemple et lance-le pas à pas.\r
+ Avant chaque pas, devine ce qui va changer.\r
+ Modifie un nombre et regarde la différence.\r
= Un polygone à $n$ côtés : tourne de $\\dfrac{360}{n}$ degrés.\r
! L'indentation compte : elle dit ce qui est dans la boucle.\r
? Pour un triangle équilatéral, la tortue tourne de | 120° | 60° | 90° | 180°\r
? Pour un hexagone, elle tourne de | 60° | 120° | 45° | 72°\r
? Une fonction qui s'appelle elle-même est | récursive | itérative | infinie | globale\r
? Il manque un cas d'arrêt : le programme | ne s'arrête pas | va plus vite | saute la fonction | renvoie 0\r
@sql\r
* Table : des lignes et des colonnes\r
* Clé primaire : elle identifie chaque ligne\r
* Clé étrangère : elle renvoie à une autre table\r
* SELECT … FROM … WHERE : choisir des colonnes, une table, une condition\r
* JOIN … ON : relier deux tables\r
+ Repère les colonnes demandées : SELECT.\r
+ Repère la ou les tables : FROM et JOIN.\r
+ Écris les conditions : WHERE.\r
+ Trie ou regroupe : ORDER BY, GROUP BY.\r
= \`SELECT nom FROM eleves WHERE age > 16 ORDER BY nom\`\r
! Un UPDATE ou un DELETE sans WHERE touche toutes les lignes.\r
? Pour enlever les doublons, on écrit | DISTINCT | UNIQUE | GROUP | LIMIT\r
? Pour compter les lignes, on écrit | COUNT(*) | SUM(*) | TOTAL | LEN\r
? \`LIKE 'A%'\` trouve ce qui | commence par A | finit par A | contient A | vaut A%\r
? Pour ajouter une ligne, on utilise | INSERT INTO | UPDATE | ADD ROW | CREATE\r
? HAVING filtre | les groupes | les lignes | les colonnes | les tables\r
@web\r
* HTML : la structure, avec des balises\r
* CSS : l'apparence, avec des règles\r
* Sélecteur : \`.nom\` pour une classe, \`#nom\` pour un identifiant\r
* Boîte : contenu, padding, bordure, marge\r
+ Écris d'abord le HTML, sans couleur.\r
+ Ajoute des classes.\r
+ Mets en forme avec le CSS, une règle à la fois.\r
! N'oublie pas de fermer tes balises.\r
? Un lien s'écrit avec la balise | \`<a>\` | \`<link>\` | \`<href>\` | \`<url>\`\r
? \`.menu\` sélectionne | une classe | un identifiant | une balise | un fichier\r
? L'espace à l'intérieur de la bordure est | le padding | la marge | le gap | le border\r
? Le titre le plus important est | \`<h1>\` | \`<h6>\` | \`<title>\` | \`<top>\`\r
@bases\r
* Binaire : base 2, chaque rang vaut le double du précédent\r
* Hexadécimal : base 16, de 0 à F\r
* Octet : 8 bits, de 0 à 255\r
* Complément à deux : pour les négatifs, on inverse les bits puis on ajoute 1\r
+ Vers le binaire : divise par 2, garde les restes, lis-les à l'envers.\r
+ Vers le décimal : additionne les puissances de 2.\r
+ Entre binaire et hexa : groupe par 4 bits.\r
= $13=8+4+1=1101_2=D_{16}$\r
! $0{,}1$ n'a pas d'écriture exacte en binaire : \`0.1 + 0.2\` ne vaut pas tout à fait 0.3.\r
? $1010_2$ vaut | 10 | 8 | 12 | 1010\r
? $FF_{16}$ vaut | 255 | 256 | 15 | 1515\r
? Sur 4 bits en complément à deux, $1111$ vaut | $-1$ | 15 | $-7$ | 0\r
? Avec 8 bits, on code | 256 valeurs | 8 valeurs | 128 valeurs | 255 valeurs\r
? $2A_{16}$ vaut | 42 | 32 | 210 | 26\r
@logique\r
* ET : vrai si les deux sont vrais\r
* OU : vrai si au moins un est vrai\r
* XOR : vrai si un seul est vrai\r
* De Morgan : non(A et B) = non A ou non B\r
+ Écris toutes les combinaisons : $2^n$ lignes pour $n$ variables.\r
+ Remplis une colonne par opération, des parenthèses vers l'extérieur.\r
+ Compare les colonnes pour prouver une égalité.\r
! Le OU logique accepte les deux en même temps.\r
? Avec 3 variables, la table a | 8 lignes | 6 lignes | 9 lignes | 3 lignes\r
? 1 XOR 1 vaut | 0 | 1 | 2 | indéfini\r
? non(A ou B) vaut | non A et non B | non A ou non B | A et B | A ou non B\r
? A ou (A et B) vaut | A | B | A et B | 1\r
@tris\r
* Tri par sélection : chercher le plus petit et le mettre devant\r
* Tri par insertion : insérer chaque carte à sa place, comme aux cartes\r
* Tri fusion : couper en deux, trier, fusionner, en $n\\log n$\r
* Complexité : comment le temps grandit avec la taille\r
+ Regarde l'animation lentement une fois.\r
+ Refais le tri à la main sur 5 nombres.\r
+ Compte les comparaisons.\r
= 1000 éléments : environ 500 000 comparaisons pour un tri par sélection, 10 000 pour un tri fusion.\r
! La recherche dichotomique ne marche que sur une liste triée.\r
? Le tri par insertion est rapide quand la liste est | presque triée | inversée | très longue | aléatoire\r
? La recherche dichotomique sur 1000 éléments demande au plus | 10 essais | 500 essais | 1000 essais | 100 essais\r
? La complexité du tri par sélection est | $n^2$ | $n$ | $n\\log n$ | $\\log n$\r
? Le tri fusion utilise | diviser pour régner | le hasard | une pile de cartes | une recherche\r
@chiffre\r
* César : on décale chaque lettre du même nombre\r
* Vigenère : le décalage change selon une clé\r
* Symétrique : la même clé chiffre et déchiffre\r
* Asymétrique : une clé publique chiffre, une clé privée déchiffre\r
+ Essaie les 25 décalages de César.\r
+ Compte les lettres : en français, la plus fréquente est le E.\r
+ Pour Vigenère, cherche la longueur de la clé.\r
! Un code secret n'est pas une preuve d'identité : il faut aussi une signature.\r
? César décalé de 3 : A devient | D | C | X | E\r
? RSA est un chiffrement | asymétrique | symétrique | par décalage | sans clé\r
? HTTPS utilise | les deux types de chiffrement | seulement César | aucun | seulement RSA\r
? Le point faible de César est | son petit nombre de clés | sa lenteur | sa clé publique | sa longueur\r
@ip\r
* Adresse IPv4 : quatre nombres de 0 à 255\r
* Masque : il sépare la partie réseau et la partie machine\r
* /24 : les 24 premiers bits sont le réseau\r
* Machines possibles : $2^{32-n}-2$\r
+ Écris le masque en binaire.\r
+ Fais un ET entre l'adresse et le masque : c'est le réseau.\r
+ Mets tous les bits machine à 1 : c'est l'adresse de diffusion.\r
= 192.168.1.37/24 : réseau 192.168.1.0, diffusion 192.168.1.255, 254 machines.\r
! Deux machines ne se parlent directement que si elles ont le même réseau.\r
? Un /24 contient | 254 machines | 256 machines | 24 machines | 1024 machines\r
? 127.0.0.1 désigne | ta propre machine | le routeur | Internet | une imprimante\r
? Le service qui traduit un nom en adresse est | le DNS | le DHCP | le NAT | le TCP\r
? Le masque de /16 est | 255.255.0.0 | 255.0.0.0 | 255.255.255.0 | 255.255.16.0\r
@motnsi\r
+ Pour chaque mot, donne un exemple de programme.\r
? Une structure où le dernier arrivé sort le premier est | une pile | une file | un arbre | un graphe\r
? Chercher en coupant en deux, c'est | la dichotomie | la récursivité | le parcours | la fusion\r
? Un arbre où chaque nœud a au plus deux enfants est | binaire | équilibré | complet | orienté\r
? Le protocole qui vérifie que tout est arrivé est | TCP | UDP | IP | DNS\r
? Un processus est | un programme en cours d'exécution | un fichier | un composant | une mémoire\r
@vma\r
* VMA : la vitesse à laquelle tu consommes le plus d'oxygène\r
* Endurance : 65 à 75 % de la VMA, tu peux parler\r
* Seuil : 80 à 90 %, tu parles difficilement\r
* Fractionné : 95 à 110 %, par petites séries\r
+ Mesure ta VMA avec un test sur 6 minutes : distance en mètres divisée par 100.\r
+ Calcule tes allures.\r
+ Échauffe-toi 15 minutes avant toute séance rapide.\r
+ Alterne : une séance rapide, puis deux tranquilles.\r
= 1500 m en 6 minutes : VMA de 15 km/h.\r
! Mal dans la poitrine, vertige : arrête-toi et préviens un adulte.\r
? 1400 m en 6 min donnent une VMA de | 14 km/h | 12 km/h | 16 km/h | 23 km/h\r
? À 12 km/h, on court un kilomètre en | 5 min | 12 min | 6 min | 4 min\r
? Le footing de récupération se fait à environ | 65 % de la VMA | 100 % | 90 % | 30 %\r
? Le 30/30 se court environ à | 100 % de la VMA | 60 % | 75 % | 50 %\r
@lievre\r
* Allure régulière : le meilleur moyen de battre son record\r
* Partir trop vite : on paie la fin\r
+ Choisis une allure que tu peux tenir.\r
+ Suis le lièvre pendant la première moitié.\r
+ Accélère sur le dernier tiers si tu te sens bien.\r
! Un demi-fond ne se gagne pas au premier tour, mais il s'y perd.\r
? Sur une piste de 400 m, 1500 m font | 3 tours et 300 m | 4 tours | 3 tours | 3 tours et demi\r
? Courir 400 m en 1 min 36 revient à | 15 km/h | 12 km/h | 18 km/h | 10 km/h\r
? La meilleure stratégie sur 1500 m est | une allure régulière | un sprint au départ | marcher au milieu | changer sans cesse\r
@sante\r
* Fréquence maximale : environ 220 moins l'âge\r
* Fréquence de repos : le matin, allongé\r
* Réserve cardiaque : maximum moins repos\r
+ Prends ton pouls au repos trois matins de suite.\r
+ Calcule tes zones.\r
+ Compare ton pouls 1 minute après l'effort : plus il baisse vite, mieux c'est.\r
! Ces chiffres sont des moyennes : seul un médecin peut donner les tiens.\r
? À 16 ans, la fréquence maximale théorique est de | 204 | 220 | 180 | 160\r
? Un sportif entraîné a un pouls au repos | plus bas | plus haut | identique | irrégulier\r
? L'échauffement sert à | préparer le cœur et les muscles | se fatiguer | gagner du temps | maigrir\r
@intervalles\r
+ Choisis un format : 30/30 pour la VMA, 20/10 pour le tabata, 40/20 pour le renforcement.\r
+ Échauffe-toi 10 minutes.\r
+ Garde la même vitesse à la première et à la dernière répétition.\r
! Deux séances de fractionné par semaine suffisent.\r
? Le tabata, c'est | 20 s d'effort, 10 s de repos | 30 s et 30 s | 1 min et 1 min | 10 s et 20 s\r
? Un bon gainage garde le dos | plat | creusé | rond | tordu\r
@perfs\r
+ Note chaque séance, même mauvaise.\r
+ Compare-toi à toi-même, pas aux autres.\r
+ Fixe un objectif proche : 2 % de mieux en un mois.\r
@equipes\r
+ Entre les noms, puis tire au sort.\r
+ Utilise le tableau de matchs pour que tout le monde joue autant.\r
@oeuvre\r
* Nature : peinture, sculpture, photo, film\r
* Composition : lignes, plans, point de fuite\r
* Cadrage : plan d'ensemble, gros plan, plongée, contre-plongée\r
* Lumière : naturelle ou artificielle, douce ou contrastée\r
+ Présente : auteur, titre, date, technique, lieu.\r
+ Décris ce que tout le monde voit, sans interpréter.\r
+ Analyse : formes, couleurs, lumière, composition.\r
+ Interprète : quel effet, quel message, quel contexte ?\r
+ Donne ton avis en une phrase.\r
= « Le clair-obscur isole les visages, ce qui dramatise la scène. » On part du procédé, on finit par l'effet.\r
! Décrire n'est pas analyser : demande-toi toujours « pour quel effet ? ».\r
? Une contre-plongée rend le sujet | imposant | fragile | flou | lointain\r
? Le clair-obscur joue sur | les contrastes de lumière | les couleurs vives | la perspective | le mouvement\r
? Le point de fuite sert à | donner de la profondeur | choisir les couleurs | signer | encadrer\r
? Des couleurs complémentaires sont | opposées sur le cercle | voisines | identiques | grises\r
@tableaux\r
+ Associe chaque œuvre à un détail que toi seul remarques.\r
+ Classe-les par mouvement, puis par date.\r
? Les impressionnistes peignent surtout | la lumière et l'instant | des scènes bibliques | des formes géométriques | des rêves\r
? Guernica dénonce | un bombardement | une épidémie | l'esclavage | la pauvreté\r
? Le pop art s'inspire de | la publicité et la consommation | la nature | l'Antiquité | la religion\r
? Le cubisme montre un objet | sous plusieurs angles | flou | en mouvement | dans l'ombre\r
@friseart\r
? Quel ordre est juste ? | Renaissance, baroque, romantisme, impressionnisme | baroque, Renaissance, cubisme | romantisme, Renaissance, baroque | impressionnisme, baroque, pop art\r
? Le surréalisme date | des années 1920 | du XVIIe siècle | de 1850 | des années 1980\r
? Le romantisme se situe | dans la première moitié du XIXe siècle | au XVIe siècle | au XXe siècle | dans l'Antiquité\r
@motsarts\r
? Une nature morte représente | des objets | un cadavre | un paysage | une bataille\r
? Un travelling est | un déplacement de caméra | un montage | un son | un cadrage fixe\r
? Le tempo désigne | la vitesse | la hauteur | le volume | l'instrument\r
? Une fresque est peinte sur | un mur | une toile | du bois | du papier\r
@palette\r
* Couleurs primaires : cyan, magenta et jaune en peinture\r
* Complémentaires : opposées sur le cercle, elles se renforcent\r
* Analogues : voisines, elles sont douces ensemble\r
+ Choisis une couleur principale.\r
+ Ajoute un neutre, puis un accent.\r
+ Vérifie que le texte se lit bien.\r
= Règle 60/30/10 : 60 % de fond, 30 % de secondaire, 10 % d'accent.\r
! Trop de couleurs vives se battent entre elles.\r
? La complémentaire du bleu est | l'orange | le vert | le violet | le jaune\r
? Une harmonie calme utilise des couleurs | voisines | opposées | toutes vives | au hasard\r
@notes\r
* Clé de sol : la deuxième ligne est un sol\r
* Clé de fa : la quatrième ligne est un fa\r
* Ronde, blanche, noire, croche : 4, 2, 1 et un demi temps\r
* Dièse : un demi-ton plus haut. Bémol : un demi-ton plus bas\r
+ Repère le sol ou le fa de la clé.\r
+ Compte de ligne en interligne.\r
+ Entraîne-toi 2 minutes par jour.\r
= En clé de sol, les lignes de bas en haut : mi, sol, si, ré, fa.\r
! Une note sur une ligne supplémentaire : compte depuis la portée.\r
? En clé de sol, les interlignes sont | fa, la, do, mi | mi, sol, si, ré | do, mi, sol, si | la, do, mi, sol\r
? Une blanche dure | 2 temps | 1 temps | 4 temps | un demi temps\r
? Entre mi et fa, il y a | un demi-ton | un ton | deux tons | une octave\r
? Une gamme majeure contient | 7 notes différentes | 5 notes | 12 notes | 8 notes différentes\r
@musique\r
* Tempo : en battements par minute\r
* Accord majeur : fondamentale, plus 4 demi-tons, plus 3 : il sonne joyeux\r
* Accord mineur : fondamentale, plus 3, plus 4 : il sonne triste\r
* Mesure à 4 temps : 16 cases, une croche sur deux\r
+ Pose la grosse caisse sur les temps 1 et 3.\r
+ Ajoute la caisse claire sur les temps 2 et 4.\r
+ Remplis avec le charleston.\r
+ Termine par la basse et la mélodie.\r
= Do majeur : do, mi, sol. La mineur : la, do, mi.\r
! Laisse du silence : c'est lui qui donne le rythme.\r
? La caisse claire tombe souvent sur | les temps 2 et 4 | les temps 1 et 3 | tous les temps | aucun\r
? Do, mi bémol, sol est un accord | mineur | majeur | diminué | faux\r
? 120 battements par minute font un temps de | 0,5 s | 1 s | 2 s | 0,12 s\r
? Une octave contient | 12 demi-tons | 8 demi-tons | 7 demi-tons | 10 demi-tons\r
@metronome\r
+ Commence à une vitesse où tu ne fais aucune faute.\r
+ Monte de 5 en 5.\r
+ Travaille le passage difficile seul, puis remets-le dans le morceau.\r
@mental\r
* Centre : le sujet, en un mot\r
* Branches : les grandes idées, quatre à six\r
* Mots-clés : un ou deux mots, jamais une phrase\r
+ Écris le sujet au centre.\r
+ Ajoute les grandes parties du cours de mémoire.\r
+ Ouvre le cours et complète dans une autre couleur : c'est ce que tu ne savais pas.\r
+ Refais-la sans regarder deux jours plus tard.\r
! Recopier le cours en forme d'arbre ne sert à rien : il faut chercher dans sa tête.\r
@defi\r
+ Vise la régularité : une partie par jour.\r
+ Après la partie, regarde tes erreurs et fais-en des fiches.\r
@grandoral\r
* Durée : 20 minutes de préparation, 10 minutes d'exposé, 10 minutes d'échange\r
* Exposé : debout, sans notes\r
* Échange : le jury vérifie que tu comprends vraiment\r
+ Accroche : une question, un chiffre, une anecdote.\r
+ Annonce ta question et ton plan.\r
+ Deux ou trois parties, une idée chacune, un exemple.\r
+ Réponds clairement à la question, puis ouvre.\r
= « Vous avez tous déjà reçu un message suspect. Comment l'intelligence artificielle les repère-t-elle ? »\r
! Ne récite pas : regarde le jury, fais des pauses.\r
! Tu ne sais pas répondre ? Dis ce que tu sais et comment tu chercherais.\r
? L'exposé dure | 10 minutes | 20 minutes | 5 minutes | 15 minutes\r
? Pour l'exposé, on est | debout, sans notes | assis, avec ses notes | debout, avec un diaporama | assis, sans notes\r
? Une bonne accroche | donne envie d'écouter | résume tout | présente ta vie | cite le programme\r
@parcoursup\r
* Projet motivé : 1500 caractères au maximum\r
* Preuve : chaque qualité doit avoir un exemple\r
+ Pourquoi cette formation ? Cite quelque chose de précis : un cours, un projet.\r
+ Pourquoi toi ? Deux qualités, deux preuves.\r
+ Et après ? Un projet, même flou.\r
+ Fais relire par deux personnes.\r
= « J'anime le club échecs depuis deux ans : j'y ai appris à expliquer simplement. » vaut mieux que « je suis pédagogue ».\r
! N'envoie jamais la même lettre à deux écoles sans l'adapter.\r
@mails\r
+ Objet court et précis.\r
+ Bonjour Madame, Monsieur, et le nom.\r
+ Une demande par mail, en trois phrases.\r
+ Remercie, signe avec ton nom et ta classe.\r
! Relis-toi à voix haute, et n'écris pas après 22 h.\r
@sources\r
* Source primaire : l'original. Source secondaire : elle en parle\r
* Plagiat : reprendre sans citer\r
+ Note la source au moment où tu la trouves.\r
+ Vérifie : qui écrit, quand, pourquoi ?\r
+ Cite entre guillemets, avec la page.\r
! « Vu sur Internet » n'est pas une source.\r
@ambiance\r
+ 25 minutes de travail, 5 de pause.\r
+ Téléphone dans une autre pièce.\r
+ Même son à chaque fois : ton cerveau comprend qu'on s'y met.\r
@semestre\r
* ECTS : les crédits, 30 par semestre, 180 pour une licence\r
* UE : une unité d'enseignement, un groupe de matières\r
* Compensation : une bonne UE rattrape une autre\r
* Session 2 : les rattrapages\r
+ Entre tes UE avec leurs crédits.\r
+ Ajoute les notes au fur et à mesure.\r
+ Travaille d'abord la matière au plus fort coefficient.\r
! Les règles changent d'une fac à l'autre : lis les modalités de contrôle.\r
? Une année de licence vaut | 60 crédits | 30 crédits | 180 crédits | 120 crédits\r
? Un master vaut | 120 crédits | 60 crédits | 180 crédits | 300 crédits\r
@cornell\r
+ Pendant le cours : à droite, des phrases courtes.\r
+ Le soir : à gauche, une question en face de chaque idée.\r
+ En bas : deux phrases de résumé.\r
+ Cache la droite et réponds aux questions.\r
! Relire n'est pas réviser : c'est se questionner qui fait retenir.\r
@memoire\r
* Problématique : une vraie question, pas un thème\r
* Revue de littérature : ce que les autres ont déjà trouvé\r
* Méthodologie : comment tu as cherché\r
+ Pars d'un étonnement, transforme-le en question.\r
+ Lis cinq articles récents et leurs bibliographies.\r
+ Fais valider ton plan avant d'écrire.\r
+ Écris l'introduction en dernier.\r
! Sauvegarde ton texte à deux endroits différents.\r
? Une bonne problématique est | une question précise | un thème large | un titre | une conclusion\r
? L'introduction s'écrit plutôt | à la fin | au début | jamais | pendant les vacances\r
@candidatures\r
+ Adapte la première phrase à chaque entreprise.\r
+ Relance après dix jours, poliment.\r
+ Prépare trois questions à poser en entretien.\r
! Un CV tient sur une page.\r
@budget\r
+ Note d'abord le loyer et les factures.\r
+ Garde 10 % pour les imprévus.\r
+ Vérifie tes droits : bourse, aide au logement, repas du Crous.\r
@compta\r
* Actif : ce que l'entreprise possède\r
* Passif : d'où vient l'argent\r
* Bilan : actif = passif, toujours\r
* Fonds de roulement : ressources stables moins emplois stables\r
* Amortissement : la perte de valeur d'un bien, répartie sur sa durée\r
+ Classe chaque élément : possédé ou dû, long ou court terme.\r
+ Vérifie que les totaux sont égaux.\r
+ Calcule FR, BFR, puis trésorerie = FR − BFR.\r
= FR 12 000, BFR 7 000 : trésorerie 5 000.\r
! Bénéfice ne veut pas dire argent en banque.\r
? Le stock est | à l'actif | au passif | dans les charges | hors bilan\r
? La trésorerie nette vaut | FR − BFR | FR + BFR | actif − passif | BFR − FR\r
? Un matériel de 10 000 € sur 5 ans, en linéaire, s'amortit de | 2 000 € par an | 5 000 € par an | 500 € par an | 10 000 € la première année\r
? Un emprunt bancaire se trouve | au passif | à l'actif | dans les produits | nulle part\r
? 100 € HT avec une TVA à 20 % font | 120 € TTC | 80 € TTC | 102 € TTC | 200 € TTC\r
@investir\r
* VAN : la somme des flux actualisés moins l'investissement\r
* TRI : le taux qui annule la VAN\r
* Actualiser : ramener une somme future à sa valeur d'aujourd'hui\r
* Seuil de rentabilité : charges fixes divisées par le taux de marge\r
+ Liste les flux année par année.\r
+ Choisis un taux d'actualisation.\r
+ VAN positive : le projet crée de la valeur.\r
= 1000 € dans 2 ans à 5 % valent $\\dfrac{1000}{1{,}05^2}=907$ € aujourd'hui.\r
! Entre deux projets, la plus grande VAN prime sur le plus grand TRI.\r
? Une VAN nulle veut dire que le projet rapporte | exactement le taux exigé | rien | une perte | le double\r
? Quand le taux d'actualisation monte, la VAN | baisse | monte | ne change pas | double\r
? Charges fixes 20 000 €, taux de marge 40 % : le seuil est | 50 000 € | 8 000 € | 28 000 € | 20 000 €\r
? Le délai de récupération ignore | les flux d'après | l'investissement | les premières années | tout\r
@strategie\r
* SWOT : forces, faiblesses, opportunités, menaces\r
* PESTEL : politique, économique, socioculturel, technologique, écologique, légal\r
* Mix marketing : produit, prix, place, promotion\r
* Segmentation : découper le marché en groupes\r
+ Interne d'abord : forces et faiblesses.\r
+ Externe ensuite : opportunités et menaces.\r
+ Croise : quelle force pour saisir quelle opportunité ?\r
+ Conclus par deux recommandations.\r
! Une opportunité vient de l'extérieur : « lancer un produit » n'en est pas une.\r
? Une nouvelle loi est | un facteur externe | une force | une faiblesse | un produit\r
? Dans les 4 P, « Place » désigne | la distribution | le lieu du siège | le prix | la publicité\r
? Le positionnement est | l'image voulue dans la tête du client | l'adresse | le prix de revient | le classement\r
? Une marque connue est | une force | une opportunité | une menace | un segment\r
@arret\r
* Faits : seulement ceux qui comptent, au passé composé ou au présent\r
* Procédure : qui assigne qui, et ce que dit chaque juge\r
* Problème de droit : une question générale\r
* Solution : ce que répond la Cour et pourquoi\r
* Syllogisme : majeure (la règle), mineure (les faits), conclusion\r
+ Lis trois fois, surligne qui parle.\r
+ Qualifie les parties : vendeur, acheteur, pas Monsieur X.\r
+ Pose la question sans les noms.\r
+ Recopie l'attendu de principe.\r
= Majeure : celui qui cause un dommage doit le réparer. Mineure : X a cassé la vitre. Conclusion : X doit la payer.\r
! « La Cour rejette » : elle approuve la cour d'appel.\r
? La mineure du syllogisme contient | les faits | la règle | la conclusion | la jurisprudence\r
? Un arrêt de cassation | annule la décision | confirme la décision | rejuge les faits | renvoie en prison\r
? Le problème de droit est | une question générale | un résumé des faits | la réponse de la Cour | une citation\r
? Celui qui forme le pourvoi est | le demandeur au pourvoi | l'intimé | le procureur | le greffier\r
@juridictions\r
* Ordre judiciaire : litiges entre personnes et infractions\r
* Ordre administratif : litiges avec l'administration\r
* Appel : une seconde chance sur les faits et le droit\r
* Cassation : seulement le droit\r
+ Qui est en face ? Une personne, l'État, un employeur ?\r
+ Que demande-t-on ? De l'argent, une peine, une annulation ?\r
+ Trouve le tribunal, puis le recours.\r
! La Cour de cassation n'est pas un troisième degré : elle ne rejuge pas les faits.\r
? Un crime est jugé par | la cour d'assises ou la cour criminelle | le tribunal de police | le conseil des prud'hommes | le tribunal administratif\r
? Un salarié licencié saisit | le conseil de prud'hommes | le tribunal de commerce | le Conseil d'État | la cour d'assises\r
? La plus haute juridiction administrative est | le Conseil d'État | la Cour de cassation | le Conseil constitutionnel | la Cour des comptes\r
? Contester une amende pour excès de vitesse relève | du tribunal de police | de la cour d'assises | des prud'hommes | du tribunal de commerce\r
@hasard\r
+ Tu hésites entre deux matières ? Lance le tirage et commence tout de suite.\r
+ Écoute ta réaction : si le résultat te déçoit, tu connais ta vraie réponse.\r

@comprendre
* Une bonne vidéo : courte (5 à 20 min), d’une chaîne qui explique, avec des exemples
* Regarder activement : mettre pause, noter l’idée, reformuler avec ses mots
* Vitesse : 1,25× ou 1,5× pour revoir, 1× pour découvrir
+ Écris ton sujet avec les mots du cours (« dérivée d’une fonction », pas « maths »).
+ Regarde la première vidéo en notant les moments importants.
+ Fais le quiz du résumé, puis transforme tes notes en fiches.
= « La mitose » : une vidéo de 5 min, 4 notes minutées, 10 fiches pour réviser.
! Regarder sans rien noter donne l’impression de comprendre, mais on retient peu.
? Que faire pendant une vidéo pour bien retenir ? | Mettre pause et noter avec ses mots | La regarder deux fois en entier sans s’arrêter | La passer en 2× pour aller plus vite >> Reformuler soi-même oblige le cerveau à travailler : c’est ce qui fait retenir.
? Quelle durée de vidéo est souvent la plus efficace pour réviser une notion ? | Entre 5 et 20 minutes | Plus de 2 heures | Moins de 30 secondes >> Assez pour expliquer avec des exemples, assez court pour rester concentré.
? Après une vidéo, que faire pour vérifier qu’on a compris ? | Se tester avec un quiz ou des fiches | Relire le titre | Regarder une autre vidéo tout de suite >> Se tester (la récupération active) montre ce qui est vraiment su.
`;export{e as default};