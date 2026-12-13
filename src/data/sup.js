// Le vocabulaire des études supérieures. [terme, définition, thème]
const lot = (cat, t) => t.trim().split('\n').map((l) => { const i = l.indexOf(' | '); return [l.slice(0, i).trim(), l.slice(i + 3).trim(), cat]; });

export const DROIT = [
  ...lot('Bases du droit', `Jurisprudence | ensemble des décisions rendues par les tribunaux
Doctrine | opinions et écrits des spécialistes du droit
Coutume | règle née d’un usage répété et tenu pour obligatoire
Ordre public | règles qu’aucun contrat ne peut écarter
Personnalité juridique | aptitude à avoir des droits et des obligations
Droit objectif | ensemble des règles qui organisent la vie en société
Droit subjectif | prérogative reconnue à une personne
Prescription | délai après lequel on ne peut plus agir en justice, ou on acquiert un droit
Bonne foi | croyance sincère d’agir dans le respect du droit
Présomption | fait tenu pour vrai à partir d’un autre fait connu`),
  ...lot('Contrats et responsabilité', `Contrat | accord de volontés destiné à créer, modifier, transmettre ou éteindre des obligations
Vice du consentement | erreur, dol ou violence qui fausse l’accord
Dol | tromperie volontaire pour obtenir un accord
Nullité | disparition rétroactive d’un acte mal formé
Résolution | anéantissement d’un contrat mal exécuté
Caducité | fin d’un contrat valable qui perd un élément essentiel
Force majeure | événement imprévisible, irrésistible et hors du contrôle du débiteur
Synallagmatique | se dit d’un contrat où chacun s’oblige envers l’autre
Créancier | celui à qui l’on doit quelque chose
Débiteur | celui qui doit quelque chose
Lien de causalité | rapport entre le fait générateur et le dommage
Préjudice | conséquence du dommage, que l’on peut faire réparer`),
  ...lot('Procédure', `Appel | recours pour faire rejuger une affaire en fait et en droit
Pourvoi en cassation | recours qui vérifie seulement l’application du droit
Arrêt | décision d’une cour : cour d’appel, Cour de cassation, Conseil d’État
Jugement | décision d’un tribunal de première instance
Intimé | celui contre qui l’appel est formé
Demandeur | celui qui engage le procès
Défendeur | celui contre qui le procès est engagé
Débouter | rejeter la demande d’une partie
Casser | annuler la décision d’une cour d’appel
Attendu | paragraphe d’un ancien arrêt de la Cour de cassation
Moyen | argument de droit soutenu par une partie
Dispositif | partie finale d’une décision, qui donne la solution
Autorité de la chose jugée | interdiction de rejuger la même affaire`),
  ...lot('Droit public et pénal', `Bloc de constitutionnalité | Constitution, Déclaration de 1789, Préambule de 1946, Charte de l’environnement et principes associés
Question prioritaire de constitutionnalité | contestation d’une loi déjà en vigueur devant le Conseil constitutionnel
Principe de légalité | l’administration doit respecter les règles de droit
Service public | activité d’intérêt général assurée ou contrôlée par une personne publique
Police administrative | activité qui prévient les troubles à l’ordre public
Recours pour excès de pouvoir | demande d’annulation d’un acte administratif illégal
Décentralisation | transfert de compétences de l’État vers les collectivités
Séparation des pouvoirs | partage entre législatif, exécutif et judiciaire
Contravention | infraction la moins grave, punie d’une amende
Délit | infraction jugée par le tribunal correctionnel
Crime | infraction la plus grave, jugée par une cour criminelle ou une cour d’assises
Récidive | nouvelle infraction après une condamnation définitive`),
];
export const MEDECINE = [
  ...lot('Symptômes', `Dyspnée | difficulté à respirer
Tachycardie | cœur qui bat trop vite
Bradycardie | cœur qui bat trop lentement
Hématurie | présence de sang dans les urines
Cyanose | coloration bleue de la peau ou des lèvres
Ictère | coloration jaune de la peau et des yeux
Œdème | gonflement dû à une accumulation de liquide
Prurit | démangeaison
Céphalée | mal de tête
Dysphagie | difficulté à avaler
Apnée | arrêt de la respiration
Asthénie | fatigue intense
Anorexie | perte de l’appétit
Épistaxis | saignement de nez
Hémoptysie | crachat de sang venant des poumons
Syncope | perte de connaissance brève`),
  ...lot('Maladies', `Anémie | manque d’hémoglobine dans le sang
Thrombose | caillot qui bouche un vaisseau
Embolie pulmonaire | caillot qui bouche une artère du poumon
Infarctus | mort d’un tissu privé de sang
Hépatite | inflammation du foie
Gastrite | inflammation de l’estomac
Néphrite | inflammation du rein
Arthrose | usure du cartilage d’une articulation
Ostéoporose | fragilité des os
Pneumothorax | entrée d’air entre le poumon et la paroi
Septicémie | infection généralisée passée dans le sang
Diabète de type 1 | maladie auto-immune où le pancréas ne fabrique plus d’insuline`),
  ...lot('Anatomie', `Fémur | os de la cuisse
Tibia | gros os de la jambe, à l’avant
Fibula | os fin de la jambe, autrefois appelé péroné
Humérus | os du bras
Radius | os de l’avant-bras, côté pouce
Ulna | os de l’avant-bras, côté petit doigt, autrefois cubitus
Scapula | omoplate
Patella | rotule
Sternum | os plat au milieu de la poitrine
Diaphragme | muscle principal de la respiration
Péricarde | enveloppe du cœur
Méninges | enveloppes du cerveau et de la moelle
Aorte | plus grosse artère du corps
Ventricule gauche | cavité du cœur qui envoie le sang dans l’aorte`),
  ...lot('Gestes et positions', `Décubitus dorsal | allongé sur le dos
Décubitus ventral | allongé sur le ventre
Proximal | proche de la racine du membre
Distal | éloigné de la racine du membre
Médial | proche de l’axe du corps
Latéral | éloigné de l’axe du corps
Ponction | prélèvement avec une aiguille
Asepsie | absence de microbes
Antisepsie | destruction des microbes sur un tissu vivant
Voie sublinguale | sous la langue
Voie sous-cutanée | sous la peau
Voie intraveineuse | dans une veine
Anamnèse | histoire de la maladie racontée par le patient
Iatrogène | provoqué par un traitement`),
];
export const RACINES = { card: 'cœur', hépat: 'foie', néphr: 'rein', pneum: 'poumon', gastr: 'estomac', entér: 'intestin', céphal: 'tête', encéphal: 'cerveau', neur: 'nerf', ostéo: 'os', arthr: 'articulation', my: 'muscle', derm: 'peau', hémat: 'sang', hém: 'sang', angi: 'vaisseau', phléb: 'veine', artéri: 'artère', cyst: 'vessie', ophtalm: 'œil', ot: 'oreille', rhin: 'nez', stomat: 'bouche', odont: 'dent', laryng: 'larynx', pharyng: 'pharynx', col: 'côlon', pancréat: 'pancréas', splén: 'rate', hystér: 'utérus', mast: 'sein', orchi: 'testicule', adén: 'glande', chondr: 'cartilage', cyt: 'cellule', glyc: 'sucre', lip: 'graisse', psych: 'esprit', path: 'maladie', thromb: 'caillot', bronch: 'bronche', trach: 'trachée', cholécyst: 'vésicule biliaire', appendic: 'appendice', mening: 'méninges', méning: 'méninges', spondyl: 'vertèbre', rach: 'colonne vertébrale', tend: 'tendon', vascul: 'vaisseau', gynéc: 'femme', péd: 'enfant', gér: 'personne âgée', onc: 'tumeur', carcin: 'cancer', lith: 'calcul, pierre', py: 'pus', ur: 'urine', bi: 'vie', oxy: 'oxygène', therm: 'chaleur', tox: 'poison', rect: 'rectum', ur2: '' };
export const PREFIXES = { 'a': 'absence de', 'an': 'absence de', 'hyper': 'excès de', 'hypo': 'manque de', 'tachy': 'rapide', 'brady': 'lent', 'dys': 'trouble de', 'poly': 'plusieurs', 'péri': 'autour de', 'endo': 'à l’intérieur de', 'inter': 'entre', 'intra': 'dans', 'sub': 'sous', 'anti': 'contre', 'hémi': 'moitié de', 'macro': 'grand', 'micro': 'petit', 'auto': 'de soi-même', 'post': 'après', 'pré': 'avant', 'néo': 'nouveau', 'oligo': 'peu de', 'para': 'à côté de', 'épi': 'sur', 'rétro': 'en arrière de', 'trans': 'à travers', 'leuco': 'blanc', 'érythro': 'rouge', 'mélano': 'noir', 'cyano': 'bleu' };
export const SUFFIXES = { 'ite': 'inflammation de', 'ose': 'maladie chronique de', 'ome': 'tumeur de', 'algie': 'douleur de', 'ectomie': 'ablation de', 'tomie': 'ouverture de', 'stomie': 'abouchement de', 'scopie': 'examen visuel de', 'graphie': 'image de', 'gramme': 'enregistrement de', 'logie': 'étude de', 'logue': 'spécialiste de', 'pathie': 'maladie de', 'plégie': 'paralysie de', 'parésie': 'faiblesse de', 'émie': 'présence dans le sang de', 'urie': 'présence dans l’urine de', 'mégalie': 'augmentation de taille de', 'plastie': 'réparation de', 'pexie': 'fixation de', 'centèse': 'ponction de', 'pnée': 'respiration', 'phagie': 'fait d’avaler', 'rragie': 'écoulement de sang de', 'rrhée': 'écoulement de', 'lyse': 'destruction de', 'malacie': 'ramollissement de', 'sténose': 'rétrécissement de', 'trophie': 'développement de', 'phobie': 'peur de', 'cardie': 'rythme du cœur', 'thérapie': 'traitement de', 'genèse': 'formation de', 'métrie': 'mesure de', 'iatre': 'médecin de', 'iatrie': 'médecine de' };
export const MOTS_MED = ['hépatomégalie', 'néphrectomie', 'gastroscopie', 'tachycardie', 'dyspnée', 'hypoglycémie', 'arthrite', 'ostéotomie', 'cardiologue', 'myalgie', 'thrombolyse', 'électrocardiogramme', 'angioplastie', 'péricardite', 'hémarthrose', 'neuropathie'];

export const GESTION = [
  ...lot('Comptabilité', `Actif | tout ce que l’entreprise possède
Passif | l’origine des ressources : capitaux propres et dettes
Capitaux propres | argent apporté par les associés et bénéfices gardés
Immobilisation | bien durable utilisé plus d’un an
Amortissement | étalement du coût d’une immobilisation sur sa durée d’utilisation
Provision | somme mise de côté pour un risque probable
Charge | dépense qui diminue le résultat
Produit | recette qui augmente le résultat
Partie double | chaque opération s’écrit au débit d’un compte et au crédit d’un autre
Créance client | somme qu’un client doit encore payer`),
  ...lot('Finance', `Fonds de roulement | ressources stables moins emplois stables
Besoin en fonds de roulement | argent immobilisé par le cycle d’exploitation
Trésorerie nette | fonds de roulement moins besoin en fonds de roulement
Valeur ajoutée | production moins les achats faits à l’extérieur
Excédent brut d’exploitation | valeur ajoutée moins salaires et impôts de production
Seuil de rentabilité | chiffre d’affaires pour lequel le résultat est nul
Valeur actuelle nette | somme des flux futurs actualisés, moins l’investissement
Taux de rentabilité interne | taux qui rend la valeur actuelle nette égale à zéro
Effet de levier | emprunter pour augmenter la rentabilité des capitaux propres`),
  ...lot('Marketing', `Segmentation | découper le marché en groupes de clients semblables
Ciblage | choisir les groupes de clients visés
Positionnement | place voulue dans l’esprit du client
Mix marketing | produit, prix, distribution et communication
Persona | portrait type d’un client
Taux de conversion | part des visiteurs qui achètent
Panier moyen | montant moyen d’un achat
Fidélisation | actions pour garder ses clients
Analyse SWOT | forces, faiblesses, opportunités et menaces`),
  ...lot('Management', `Organigramme | schéma des postes et des liens hiérarchiques
Délégation | confier une mission et le pouvoir qui va avec
Parties prenantes | tous ceux qui sont concernés par l’entreprise
Externalisation | confier une activité à une autre entreprise
Avantage concurrentiel | ce qui rend l’entreprise meilleure que ses rivales
Responsabilité sociétale | prise en compte du social et de l’environnement
Cercle de qualité | groupe de salariés qui cherche des améliorations
Indicateur de performance | mesure chiffrée d’un objectif`),
];
export const PSYCHO = [
  ...lot('Psychologie', `Conditionnement classique | apprendre une réaction par association, comme le chien de Pavlov
Conditionnement opérant | apprendre par les récompenses et les punitions, selon Skinner
Mémoire de travail | mémoire qui garde et manipule une information quelques secondes
Mémoire épisodique | mémoire des événements vécus
Mémoire procédurale | mémoire des gestes et des savoir-faire
Biais de confirmation | préférer ce qui confirme ce qu’on croit déjà
Dissonance cognitive | malaise né de deux idées contradictoires, selon Festinger
Attachement | lien affectif entre l’enfant et sa figure de protection, selon Bowlby
Stade sensorimoteur | de la naissance à 2 ans, selon Piaget
Zone proximale de développement | ce que l’enfant réussit avec de l’aide, selon Vygotski
Inconscient | pensées refoulées qui agissent à notre insu, selon Freud
Effet Pygmalion | les attentes d’un enseignant changent les résultats de l’élève
Effet du témoin | plus il y a de témoins, moins chacun aide
Autoefficacité | croyance en sa capacité de réussir, selon Bandura`),
  ...lot('Sociologie', `Habitus | manières de penser et d’agir apprises de son milieu, selon Bourdieu
Capital culturel | savoirs, diplômes et goûts hérités du milieu, selon Bourdieu
Fait social | manière d’agir extérieure qui s’impose à l’individu, selon Durkheim
Anomie | affaiblissement des règles sociales, selon Durkheim
Idéal-type | modèle simplifié pour comprendre la réalité, selon Weber
Stigmate | attribut qui dévalorise une personne, selon Goffman
Déviance | comportement qui s’écarte des normes
Socialisation | apprentissage des normes et des valeurs
Lutte des classes | conflit entre ceux qui possèdent et ceux qui travaillent, selon Marx
Interactionnisme | courant qui part des échanges entre individus`),
  ...lot('Méthode', `Variable indépendante | ce que le chercheur fait varier
Variable dépendante | ce que le chercheur mesure
Groupe contrôle | groupe qui ne reçoit pas le traitement étudié
Double aveugle | ni le sujet ni l’expérimentateur ne savent qui reçoit quoi
Entretien semi-directif | échange guidé par quelques thèmes, réponses libres
Observation participante | le chercheur prend part à ce qu’il étudie
Échantillon représentatif | groupe qui ressemble à la population étudiée
Valeur p | probabilité d’un résultat au moins aussi extrême si l’hypothèse nulle est vraie`),
];
export const INFO = [
  ...lot('Développement', `Encapsulation | cacher les données d’un objet derrière des méthodes
Héritage | une classe reprend les attributs et méthodes d’une autre
Polymorphisme | une même méthode se comporte selon l’objet
Interface | liste de méthodes qu’une classe s’engage à fournir
API REST | échanges par HTTP autour de ressources
Intégration continue | tests et compilation lancés à chaque envoi de code
Test unitaire | vérifie un petit morceau de code isolé
Refactorisation | réécrire le code sans changer ce qu’il fait
Patron de conception | solution type à un problème courant`),
  ...lot('Réseaux et systèmes', `Adresse MAC | identifiant physique d’une carte réseau
DNS | traduit un nom de domaine en adresse IP
DHCP | attribue automatiquement les adresses IP
Pare-feu | filtre le trafic entre deux réseaux
VLAN | réseau local virtuel
Conteneur | application isolée qui partage le noyau du système
Processus | programme en cours d’exécution
Interblocage | deux processus s’attendent l’un l’autre sans fin
Mémoire virtuelle | utilisation du disque pour prolonger la mémoire vive`),
  ...lot('Données et sécurité', `Clé étrangère | colonne qui renvoie à la clé d’une autre table
Transaction | suite d’opérations réussie en entier ou annulée
Normalisation | organiser les tables pour éviter les répétitions
Injection SQL | code malveillant glissé dans une requête
XSS | script malveillant injecté dans une page web
Hachage | empreinte à sens unique d’une donnée
Chiffrement asymétrique | une clé publique et une clé privée
Surapprentissage | modèle trop collé à ses données d’entraînement
Descente de gradient | méthode pour minimiser une erreur pas à pas`),
];
export const GENIE = [
  ...lot('Électronique', `Transistor | composant qui amplifie ou commute un courant
Amplificateur opérationnel | composant qui amplifie une différence de tensions
Filtre passe-bas | laisse passer les basses fréquences
Impédance | résistance généralisée au courant alternatif
Rapport cyclique | part du temps où le signal est à l’état haut
Théorème de Thévenin | remplace un circuit par une source et une résistance`),
  ...lot('Mécanique et matériaux', `Contrainte | force par unité de surface dans un matériau
Module de Young | rigidité d’un matériau
Moment fléchissant | effort qui fait plier une poutre
Limite élastique | contrainte au-delà de laquelle la déformation reste
Liaison pivot | autorise une seule rotation
Degré de liberté | mouvement indépendant possible
Rendement | énergie utile divisée par énergie fournie`),
  ...lot('Automatique et production', `Boucle fermée | système qui se corrige à partir de sa mesure
Correcteur PID | corrige selon l’erreur, sa somme et sa variation
Fonction de transfert | rapport entre la sortie et l’entrée d’un système
Automate | ordinateur qui pilote une machine
Juste-à-temps | produire seulement ce qui est demandé, quand c’est demandé
Maintenance préventive | intervenir avant la panne`),
];
