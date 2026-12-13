// Anglais, espagnol, allemand. Vocabulaire : français | anglais | espagnol | allemand.
const BRUT = {
  'La famille': `la mère|the mother|la madre|die Mutter
le père|the father|el padre|der Vater
le frère|the brother|el hermano|der Bruder
la sœur|the sister|la hermana|die Schwester
les grands-parents|the grandparents|los abuelos|die Großeltern
l'oncle|the uncle|el tío|der Onkel
la tante|the aunt|la tía|die Tante
le cousin|the cousin|el primo|der Cousin
le fils|the son|el hijo|der Sohn
la fille (de ses parents)|the daughter|la hija|die Tochter
le mari|the husband|el marido|der Ehemann
l'enfant|the child|el niño|das Kind
l'ami|the friend|el amigo|der Freund
le voisin|the neighbour|el vecino|der Nachbar`,
  'L’école': `le lycée|the high school|el instituto|das Gymnasium
l'élève|the pupil|el alumno|der Schüler
le professeur|the teacher|el profesor|der Lehrer
les devoirs|the homework|los deberes|die Hausaufgaben
la note|the mark|la nota|die Note
l'emploi du temps|the timetable|el horario|der Stundenplan
la récréation|the break|el recreo|die Pause
le stylo|the pen|el bolígrafo|der Kugelschreiber
le cahier|the notebook|el cuaderno|das Heft
le cartable|the school bag|la mochila|die Schultasche
la matière|the subject|la asignatura|das Fach
réussir un examen|to pass an exam|aprobar un examen|eine Prüfung bestehen
échouer|to fail|suspender|durchfallen
apprendre|to learn|aprender|lernen
réviser|to revise|repasar|wiederholen`,
  'Le corps et la santé': `la tête|the head|la cabeza|der Kopf
la main|the hand|la mano|die Hand
le pied|the foot|el pie|der Fuß
les yeux|the eyes|los ojos|die Augen
la bouche|the mouth|la boca|der Mund
les cheveux|the hair|el pelo|die Haare
le dos|the back|la espalda|der Rücken
le cœur|the heart|el corazón|das Herz
le médecin|the doctor|el médico|der Arzt
la maladie|the illness|la enfermedad|die Krankheit
l'hôpital|the hospital|el hospital|das Krankenhaus
la santé|the health|la salud|die Gesundheit
être malade|to be ill|estar enfermo|krank sein
se sentir bien|to feel well|sentirse bien|sich wohl fühlen`,
  'La ville': `la rue|the street|la calle|die Straße
le magasin|the shop|la tienda|das Geschäft
la gare|the railway station|la estación|der Bahnhof
l'église|the church|la iglesia|die Kirche
la mairie|the town hall|el ayuntamiento|das Rathaus
le musée|the museum|el museo|das Museum
le pont|the bridge|el puente|die Brücke
le trottoir|the pavement|la acera|der Bürgersteig
la voiture|the car|el coche|das Auto
le vélo|the bicycle|la bicicleta|das Fahrrad
à gauche|on the left|a la izquierda|links
à droite|on the right|a la derecha|rechts
tout droit|straight on|todo recto|geradeaus
la banlieue|the suburbs|las afueras|der Vorort`,
  'Manger': `le pain|the bread|el pan|das Brot
l'eau|the water|el agua|das Wasser
le lait|the milk|la leche|die Milch
le fromage|the cheese|el queso|der Käse
la viande|the meat|la carne|das Fleisch
le poisson|the fish|el pescado|der Fisch
la pomme|the apple|la manzana|der Apfel
les légumes|the vegetables|las verduras|das Gemüse
l'œuf|the egg|el huevo|das Ei
le petit déjeuner|the breakfast|el desayuno|das Frühstück
le dîner|the dinner|la cena|das Abendessen
la cuillère|the spoon|la cuchara|der Löffel
le couteau|the knife|el cuchillo|das Messer
avoir faim|to be hungry|tener hambre|Hunger haben`,
  'Les émotions': `heureux|happy|feliz|glücklich
triste|sad|triste|traurig
en colère|angry|enfadado|wütend
fatigué|tired|cansado|müde
fier|proud|orgulloso|stolz
jaloux|jealous|celoso|eifersüchtig
inquiet|worried|preocupado|besorgt
déçu|disappointed|decepcionado|enttäuscht
surpris|surprised|sorprendido|überrascht
avoir peur|to be afraid|tener miedo|Angst haben
aimer|to love|querer|lieben
détester|to hate|odiar|hassen
rire|to laugh|reír|lachen
pleurer|to cry|llorar|weinen`,
  'L’environnement': `la Terre|the Earth|la Tierra|die Erde
le réchauffement climatique|global warming|el calentamiento global|die Erderwärmung
les déchets|waste|los residuos|der Müll
recycler|to recycle|reciclar|recyceln
la pollution|pollution|la contaminación|die Umweltverschmutzung
la forêt|the forest|el bosque|der Wald
la mer|the sea|el mar|das Meer
le fleuve|the river|el río|der Fluss
l'énergie renouvelable|renewable energy|la energía renovable|die erneuerbare Energie
gaspiller|to waste|desperdiciar|verschwenden
protéger|to protect|proteger|schützen
l'espèce|the species|la especie|die Art
la sécheresse|the drought|la sequía|die Dürre
l'incendie|the fire|el incendio|der Brand`,
  'Société et médias': `la loi|the law|la ley|das Gesetz
la liberté|freedom|la libertad|die Freiheit
l'égalité|equality|la igualdad|die Gleichheit
le droit de vote|the right to vote|el derecho al voto|das Wahlrecht
les élections|the elections|las elecciones|die Wahlen
le gouvernement|the government|el gobierno|die Regierung
la guerre|the war|la guerra|der Krieg
la paix|peace|la paz|der Frieden
la pauvreté|poverty|la pobreza|die Armut
le chômage|unemployment|el desempleo|die Arbeitslosigkeit
le journal|the newspaper|el periódico|die Zeitung
les réseaux sociaux|social media|las redes sociales|die sozialen Netzwerke
l'écran|the screen|la pantalla|der Bildschirm
le harcèlement|bullying|el acoso|das Mobbing
le pouvoir|power|el poder|die Macht`,
  'Argumenter': `à mon avis|in my opinion|en mi opinión|meiner Meinung nach
je pense que|I think that|creo que|ich denke, dass
d'abord|first of all|primero|zuerst
ensuite|then|luego|dann
de plus|moreover|además|außerdem
cependant|however|sin embargo|jedoch
par exemple|for example|por ejemplo|zum Beispiel
parce que|because|porque|weil
c'est pourquoi|that is why|por eso|deshalb
d'un côté|on the one hand|por un lado|einerseits
d'un autre côté|on the other hand|por otro lado|andererseits
malgré|despite|a pesar de|trotz
bien que|although|aunque|obwohl
pour conclure|to conclude|para concluir|zum Schluss
je suis d'accord|I agree|estoy de acuerdo|ich bin einverstanden`,
  'Décrire un document': `le document montre|the document shows|el documento muestra|das Dokument zeigt
au premier plan|in the foreground|en primer plano|im Vordergrund
à l'arrière-plan|in the background|al fondo|im Hintergrund
il s'agit de|it is about|se trata de|es handelt sich um
l'auteur|the author|el autor|der Autor
le personnage|the character|el personaje|die Figur
on peut voir|we can see|se puede ver|man kann sehen
cela veut dire|it means|significa|das bedeutet
dénoncer|to denounce|denunciar|anprangern
le but|the goal|el objetivo|das Ziel
souligner|to highlight|subrayar|hervorheben
peut-être|maybe|quizás|vielleicht`,
};
const COL = { anglais: 1, espagnol: 2, allemand: 3 };
/** [mot étranger, français, thème] */
export const vocabulaire = (l) => Object.entries(BRUT).flatMap(([t, b]) => b.split('\n').map((x) => { const c = x.split('|'); return [c[COL[l]], c[0], t]; }));
export const VOIX = { anglais: 'en-GB', espagnol: 'es-ES', allemand: 'de-DE' };

/** base | prétérit | participe | français */
export const IRR = {
  anglais: ['Base verbale', 'Prétérit', 'Participe passé', `be|was/were|been|être
become|became|become|devenir
begin|began|begun|commencer
break|broke|broken|casser
bring|brought|brought|apporter
build|built|built|construire
buy|bought|bought|acheter
catch|caught|caught|attraper
choose|chose|chosen|choisir
come|came|come|venir
cost|cost|cost|coûter
cut|cut|cut|couper
do|did|done|faire
draw|drew|drawn|dessiner
drink|drank|drunk|boire
drive|drove|driven|conduire
eat|ate|eaten|manger
fall|fell|fallen|tomber
feel|felt|felt|ressentir
fight|fought|fought|se battre
find|found|found|trouver
fly|flew|flown|voler (dans les airs)
forget|forgot|forgotten|oublier
get|got|got|obtenir
give|gave|given|donner
go|went|gone|aller
grow|grew|grown|grandir
have|had|had|avoir
hear|heard|heard|entendre
hide|hid|hidden|cacher
hit|hit|hit|frapper
hold|held|held|tenir
hurt|hurt|hurt|blesser
keep|kept|kept|garder
know|knew|known|savoir
lead|led|led|mener
learn|learnt/learned|learnt/learned|apprendre
leave|left|left|partir
lend|lent|lent|prêter
let|let|let|laisser
lose|lost|lost|perdre
make|made|made|fabriquer
mean|meant|meant|signifier
meet|met|met|rencontrer
pay|paid|paid|payer
put|put|put|mettre
read|read|read|lire
ride|rode|ridden|monter (à cheval, à vélo)
ring|rang|rung|sonner
rise|rose|risen|s'élever
run|ran|run|courir
say|said|said|dire
see|saw|seen|voir
sell|sold|sold|vendre
send|sent|sent|envoyer
shake|shook|shaken|secouer
shine|shone|shone|briller
shoot|shot|shot|tirer
show|showed|shown|montrer
shut|shut|shut|fermer
sing|sang|sung|chanter
sit|sat|sat|s'asseoir
sleep|slept|slept|dormir
speak|spoke|spoken|parler
spend|spent|spent|dépenser
stand|stood|stood|être debout
steal|stole|stolen|voler (dérober)
swim|swam|swum|nager
take|took|taken|prendre
teach|taught|taught|enseigner
tell|told|told|raconter
think|thought|thought|penser
throw|threw|thrown|lancer
understand|understood|understood|comprendre
wake|woke|woken|réveiller
wear|wore|worn|porter (un vêtement)
win|won|won|gagner
write|wrote|written|écrire`],
  allemand: ['Infinitif', 'Prétérit', 'Participe passé', `beginnen|begann|begonnen|commencer
bleiben|blieb|ist geblieben|rester
brechen|brach|gebrochen|casser
bringen|brachte|gebracht|apporter
denken|dachte|gedacht|penser
essen|aß|gegessen|manger
fahren|fuhr|ist gefahren|aller (en véhicule)
fallen|fiel|ist gefallen|tomber
finden|fand|gefunden|trouver
fliegen|flog|ist geflogen|voler (dans les airs)
geben|gab|gegeben|donner
gehen|ging|ist gegangen|aller (à pied)
gewinnen|gewann|gewonnen|gagner
haben|hatte|gehabt|avoir
halten|hielt|gehalten|tenir
helfen|half|geholfen|aider
kennen|kannte|gekannt|connaître
kommen|kam|ist gekommen|venir
lassen|ließ|gelassen|laisser
laufen|lief|ist gelaufen|courir
lesen|las|gelesen|lire
liegen|lag|gelegen|être couché
nehmen|nahm|genommen|prendre
rufen|rief|gerufen|appeler
schlafen|schlief|geschlafen|dormir
schließen|schloss|geschlossen|fermer
schreiben|schrieb|geschrieben|écrire
schwimmen|schwamm|ist geschwommen|nager
sehen|sah|gesehen|voir
sein|war|ist gewesen|être
singen|sang|gesungen|chanter
sitzen|saß|gesessen|être assis
sprechen|sprach|gesprochen|parler
stehen|stand|gestanden|être debout
sterben|starb|ist gestorben|mourir
tragen|trug|getragen|porter
treffen|traf|getroffen|rencontrer
trinken|trank|getrunken|boire
tun|tat|getan|faire
vergessen|vergaß|vergessen|oublier
verlieren|verlor|verloren|perdre
verstehen|verstand|verstanden|comprendre
werden|wurde|ist geworden|devenir
wissen|wusste|gewusst|savoir
ziehen|zog|gezogen|tirer`],
};
for (const k of Object.keys(IRR)) IRR[k] = { tetes: IRR[k].slice(0, 3), l: IRR[k][3].split('\n').map((x) => x.split('|')) };

/** [niveau, phrase, traduction] */
export const DICTEES = {
  anglais: [['Facile', 'My sister lives in a small house near the sea.', 'Ma sœur habite une petite maison près de la mer.'], ['Facile', 'I have two cats and one dog.', 'J’ai deux chats et un chien.'], ['Facile', 'What time does the train leave?', 'À quelle heure part le train ?'], ['Facile', 'They are playing football in the park.', 'Ils jouent au football dans le parc.'], ['Moyen', 'If I had more time, I would learn to play the guitar.', 'Si j’avais plus de temps, j’apprendrais la guitare.'], ['Moyen', 'She has been working here since last summer.', 'Elle travaille ici depuis l’été dernier.'], ['Moyen', 'We should have left earlier because of the traffic.', 'Nous aurions dû partir plus tôt à cause de la circulation.'], ['Difficile', 'Although they were exhausted, they kept climbing until they reached the top.', 'Bien qu’épuisés, ils ont continué à grimper jusqu’au sommet.'], ['Difficile', 'The government is being blamed for not having protected the environment.', 'On reproche au gouvernement de ne pas avoir protégé l’environnement.'], ['Difficile', 'Had I known the truth, I would never have agreed to help them.', 'Si j’avais su la vérité, je n’aurais jamais accepté de les aider.']],
  espagnol: [['Facile', 'Mi hermana vive en una casa pequeña cerca del mar.', 'Ma sœur habite une petite maison près de la mer.'], ['Facile', 'Tengo dos gatos y un perro.', 'J’ai deux chats et un chien.'], ['Facile', '¿A qué hora sale el tren?', 'À quelle heure part le train ?'], ['Facile', 'Los niños juegan al fútbol en el parque.', 'Les enfants jouent au football dans le parc.'], ['Moyen', 'Si tuviera más tiempo, aprendería a tocar la guitarra.', 'Si j’avais plus de temps, j’apprendrais la guitare.'], ['Moyen', 'Ayer fuimos al cine y vimos una película muy divertida.', 'Hier nous sommes allés au cinéma et avons vu un film très drôle.'], ['Moyen', 'Quiero que vengas a mi fiesta de cumpleaños.', 'Je veux que tu viennes à mon anniversaire.'], ['Difficile', 'Aunque estaban cansados, siguieron subiendo hasta llegar a la cima.', 'Bien que fatigués, ils ont continué à monter jusqu’au sommet.'], ['Difficile', 'No creo que el gobierno haya hecho lo suficiente para proteger el medio ambiente.', 'Je ne crois pas que le gouvernement ait assez fait pour protéger l’environnement.'], ['Difficile', 'Si hubiera sabido la verdad, nunca habría aceptado ayudarles.', 'Si j’avais su la vérité, je n’aurais jamais accepté de les aider.']],
  allemand: [['Facile', 'Meine Schwester wohnt in einem kleinen Haus am Meer.', 'Ma sœur habite une petite maison au bord de la mer.'], ['Facile', 'Ich habe zwei Katzen und einen Hund.', 'J’ai deux chats et un chien.'], ['Facile', 'Um wie viel Uhr fährt der Zug?', 'À quelle heure part le train ?'], ['Facile', 'Die Kinder spielen Fußball im Park.', 'Les enfants jouent au football dans le parc.'], ['Moyen', 'Wenn ich mehr Zeit hätte, würde ich Gitarre lernen.', 'Si j’avais plus de temps, j’apprendrais la guitare.'], ['Moyen', 'Gestern sind wir ins Kino gegangen und haben einen lustigen Film gesehen.', 'Hier nous sommes allés au cinéma et avons vu un film drôle.'], ['Moyen', 'Ich bleibe zu Hause, weil ich krank bin.', 'Je reste à la maison parce que je suis malade.'], ['Difficile', 'Obwohl sie müde waren, stiegen sie weiter, bis sie den Gipfel erreichten.', 'Bien que fatigués, ils ont continué à monter jusqu’au sommet.'], ['Difficile', 'Die Regierung hat nicht genug getan, um die Umwelt zu schützen.', 'Le gouvernement n’a pas assez fait pour protéger l’environnement.'], ['Difficile', 'Wenn ich die Wahrheit gewusst hätte, hätte ich ihnen nie geholfen.', 'Si j’avais su la vérité, je ne les aurais jamais aidés.']],
};

/** [mot, ce que ça veut dire, ce que ça ne veut pas dire] */
export const FAUX_AMIS = {
  anglais: `actually|en fait|pas « actuellement » (currently)
library|bibliothèque|pas « librairie » (bookshop)
to assist|aider|pas « assister à » (to attend)
eventually|finalement|pas « éventuellement » (possibly)
sensible|raisonnable|pas « sensible » (sensitive)
to pretend|faire semblant|pas « prétendre » (to claim)
journey|voyage|pas « journée » (day)
lecture|cours magistral|pas « lecture » (reading)
chance|hasard, occasion|pas « chance » (luck)
to rest|se reposer|pas « rester » (to stay)
location|endroit|pas « location » (rental)
money|argent|pas « monnaie » (change)
coin|pièce de monnaie|pas « coin » (corner)
large|grand|pas « large » (wide)
to demand|exiger|pas « demander » (to ask)
college|université|pas « collège » (middle school)
novel|roman|pas « nouvelle » (short story)
physician|médecin|pas « physicien » (physicist)
confident|sûr de soi|pas « confident » (confidant)
to achieve|accomplir|pas « achever » (to finish)
injury|blessure|pas « injure » (insult)
advice|conseil|pas « avis » (opinion)`,
  espagnol: `constipado|enrhumé|pas « constipé » (estreñido)
embarazada|enceinte|pas « embarrassée » (avergonzada)
el vaso|le verre|pas « le vase » (el jarrón)
largo|long|pas « large » (ancho)
la carta|la lettre|pas seulement « la carte » (el mapa)
el nombre|le prénom|pas « le nombre » (el número)
salir|sortir|pas « salir » (ensuciar)
subir|monter|pas « subir » (sufrir)
la cuestión|le problème|pas « la question » (la pregunta)
entender|comprendre|pas « entendre » (oír)
el gato|le chat|pas « le gâteau » (el pastel)
atender|s'occuper de|pas « attendre » (esperar)
equipaje|bagages|pas « équipage » (tripulación)
el bufete|le cabinet d'avocats|pas « le buffet » (el bufé)
quitar|enlever|pas « quitter » (dejar)
rato|moment|pas « rat » (rata)
sol|soleil|pas « sol » (suelo)
criar|élever un enfant|pas « crier » (gritar)
jubilación|retraite|pas « jubilation » (júbilo)
discutir|se disputer, débattre|pas « discuter » (charlar)`,
  allemand: `bekommen|recevoir|rien à voir avec « become » (werden)
das Gymnasium|le lycée|pas « le gymnase » (die Turnhalle)
die Art|la sorte, l'espèce|pas « l'art » (die Kunst)
der Chef|le patron|pas « le chef cuisinier » (der Koch)
die Karte|la carte, le billet|pas seulement le plan
das Gift|le poison|pas « gift » l'anglais (das Geschenk)
bald|bientôt|pas « bald » l'anglais (kahl)
also|donc|pas « also » l'anglais (auch)
wer|qui|pas « where » (wo)
wo|où|pas « who » (wer)
der Regisseur|le metteur en scène|pas « le régisseur » (der Verwalter)
die Figur|le personnage, la silhouette|pas « la figure » (das Gesicht)
das Parfüm|le parfum (flacon)|pas le goût d'une glace (die Geschmacksrichtung)
der Rat|le conseil|pas « le rat » (die Ratte)
die Dose|la boîte de conserve|pas « la dose » (die Dosis)
der Tresor|le coffre-fort|pas « le trésor » (der Schatz)
das Lokal|le café, le restaurant|pas « le local » (der Raum)
die Wand|le mur intérieur|pas le vent (der Wind)
brav|sage, obéissant|pas « brave » (mutig)
fast|presque|pas « fast » l'anglais (schnell)`,
};
for (const k of Object.keys(FAUX_AMIS)) FAUX_AMIS[k] = FAUX_AMIS[k].split('\n').map((x) => { const [a, b, c] = x.split('|'); return [a, `${b} (et ${c})`.replace('(et pas', '(pas').replace('(et rien', '(rien'), '', b]; });

/** phrase à trou | bonne | autres… | explication */
export const GRAMMAIRE = {
  anglais: `She ___ to school every day.|goes|go|going|Troisième personne au présent simple : on ajoute -s ou -es.
Look! It ___.|is raining|rains|rain|L'action se passe maintenant : be + -ing.
I ___ him yesterday.|saw|have seen|see|Moment passé précis : prétérit.
I ___ this film three times.|have seen|saw|see|Bilan sans date : present perfect.
We have lived here ___ 2015.|since|for|during|Since + point de départ.
We have lived here ___ ten years.|for|since|ago|For + durée.
If I ___ rich, I would travel.|were|am|would be|Hypothèse : if + prétérit.
If it rains, we ___ at home.|will stay|would stay|stayed|If + présent, puis will.
If you had asked, I ___ you.|would have helped|will help|would help|If + past perfect, puis would have + participe.
You ___ smoke here. It is forbidden.|mustn't|don't have to|needn't|Mustn't : interdiction.
You ___ come if you are tired.|don't have to|mustn't|can't be|Don't have to : pas d'obligation.
This book is ___ than that one.|more interesting|interestinger|most interesting|Adjectif long : more… than.
He is the ___ boy in the class.|tallest|taller|most tall|Superlatif d'un adjectif court : the -est.
The house ___ in 1900.|was built|built|has built|Passif : be + participe passé.
How ___ money do you need?|much|many|few|Much pour l'indénombrable.
How ___ books have you got?|many|much|little|Many pour le dénombrable.
I am interested ___ history.|in|on|at|Interested in.
The man ___ lives here is a doctor.|who|which|whose|Who pour une personne sujet.
The car ___ is outside is mine.|which|who|whose|Which pour un objet.
I look forward to ___ you.|seeing|see|saw|To est ici une préposition : -ing.
She told me ___ late.|not to be|to not being|don't be|Discours indirect : tell + not to.
I wish I ___ the answer.|knew|know|will know|Wish + prétérit.
When I arrived, he ___ dinner.|was cooking|cooks|has cooked|Action en cours dans le passé : was + -ing.
There isn't ___ milk left.|any|some|no|Any dans une phrase négative.`,
  espagnol: `Yo ___ francés.|soy|estoy|tengo|Ser pour la nationalité.
Madrid ___ en España.|está|es|hay|Estar pour situer.
Mi padre ___ médico.|es|está|hay|Ser pour le métier.
Hoy ___ cansado.|estoy|soy|tengo|Estar pour un état passager.
En la plaza ___ una fuente.|hay|está|es|Hay : il y a.
A mí me ___ los libros.|gustan|gusta|gusto|Gustar s'accorde avec ce qui plaît : los libros.
A ella le ___ bailar.|gusta|gustan|gusto|Avec un infinitif : gusta.
Este regalo es ___ ti.|para|por|de|Para : destinataire.
Gracias ___ tu ayuda.|por|para|de|Por : la cause.
Ayer ___ al cine.|fui|iba|voy|Action passée terminée : passé simple.
Cuando era niño, ___ al fútbol.|jugaba|jugué|juego|Habitude passée : imparfait.
Quiero que ___ conmigo.|vengas|vienes|vendrás|Querer que + subjonctif.
Cuando ___ mayor, viajaré.|sea|soy|seré|Cuando + futur : subjonctif présent.
Si ___ dinero, compraría una casa.|tuviera|tengo|tendría|Hypothèse : si + subjonctif imparfait.
Veo ___ María todos los días.|a|–|en|COD de personne : on ajoute a.
No hay ___ en la calle.|nadie|alguien|nada|Nadie : personne.
Juan es más alto ___ Pedro.|que|como|de|Más… que.
Estoy ___ un libro.|leyendo|leído|leer|Estar + gérondif.
He ___ la carta.|escrito|escribido|escribir|Participe irrégulier d'escribir.
Acabo ___ llegar.|de|a|que|Acabar de : venir de.
Tienes ___ estudiar.|que|de|a|Tener que : devoir.
Vuelvo ___ empezar.|a|de|por|Volver a : recommencer.`,
  allemand: `Ich sehe ___ Mann.|den|der|dem|Accusatif masculin : den.
Ich helfe ___ Frau.|der|die|den|Helfen + datif : der au féminin.
Das ist das Auto ___ Vaters.|des|der|dem|Génitif masculin : des.
Ich gehe in ___ Schule.|die|der|dem|Déplacement : in + accusatif.
Ich bin in ___ Schule.|der|die|das|Lieu où l'on est : in + datif.
Ich fahre mit ___ Bus.|dem|den|der|Mit + datif.
Das Geschenk ist für ___ Kind.|das|dem|der|Für + accusatif.
Er bleibt zu Hause, weil er krank ___.|ist|sind|sein|Dans la subordonnée, le verbe va à la fin.
Morgen ___ ich ins Kino.|gehe|geht|gehen|Le verbe conjugué est en deuxième place.
Gestern ___ ich nach Berlin gefahren.|bin|habe|ist|Verbe de déplacement : parfait avec sein.
Ich ___ ein Buch gelesen.|habe|bin|hat|Parfait avec haben.
Wenn ich Zeit ___, würde ich kommen.|hätte|habe|hatte|Hypothèse : subjonctif II.
Er ist größer ___ ich.|als|wie|dass|Comparatif : als.
Er ist so groß ___ ich.|wie|als|dann|Égalité : so… wie.
___ ich klein war, spielte ich viel.|Als|Wenn|Wann|Als : un moment unique du passé.
Ich lerne, ___ Arzt zu werden.|um|damit|für|Um… zu : pour.
Das ist der Mann, ___ ich kenne.|den|der|dem|Pronom relatif à l'accusatif masculin.
Ich habe ___ Zeit.|keine|nicht|kein|Kein(e) nie un nom ; Zeit est féminin.
Kannst du ___ helfen?|mir|mich|ich|Helfen + datif : mir.
Ein ___ Haus|großes|große|großer|Adjectif neutre après ein : -es.
Ich freue mich ___ die Ferien.|auf|über|für|Sich freuen auf : se réjouir à l'avance.
Ich interessiere mich ___ Musik.|für|an|auf|Sich interessieren für.`,
};
for (const k of Object.keys(GRAMMAIRE)) GRAMMAIRE[k] = GRAMMAIRE[k].split('\n').map((x) => { const [q, bon, a, b, r] = x.split('|'); return { q, bon, faux: [a, b], r }; });

// ═══ Espagnol : conjugueur ═══
export const VERBES_ES = `hablar,comer,vivir,ser,estar,tener,hacer,ir,venir,poder,querer,decir,saber,poner,salir,ver,dar,pensar,volver,pedir,dormir,jugar,encontrar,empezar,sentir,conocer,traer,oír,trabajar,estudiar,escribir,leer,aprender,beber,comprar,llegar,buscar,abrir`.split(',');
const FIN = {
  Présent: { ar: 'o as a amos áis an', er: 'o es e emos éis en', ir: 'o es e imos ís en' },
  'Passé simple': { ar: 'é aste ó amos asteis aron', er: 'í iste ió imos isteis ieron', ir: 'í iste ió imos isteis ieron' },
  Imparfait: { ar: 'aba abas aba ábamos abais aban', er: 'ía ías ía íamos íais ían', ir: 'ía ías ía íamos íais ían' },
  Futur: 'é ás á emos éis án', Conditionnel: 'ía ías ía íamos íais ían',
  'Subjonctif présent': { ar: 'e es e emos éis en', er: 'a as a amos áis an', ir: 'a as a amos áis an' },
};
const IRRES = {
  ser: { Présent: 'soy eres es somos sois son', 'Passé simple': 'fui fuiste fue fuimos fuisteis fueron', Imparfait: 'era eras era éramos erais eran', 'Subjonctif présent': 'sea seas sea seamos seáis sean' },
  estar: { Présent: 'estoy estás está estamos estáis están', 'Passé simple': 'estuve estuviste estuvo estuvimos estuvisteis estuvieron', 'Subjonctif présent': 'esté estés esté estemos estéis estén' },
  tener: { Présent: 'tengo tienes tiene tenemos tenéis tienen', 'Passé simple': 'tuve tuviste tuvo tuvimos tuvisteis tuvieron', fut: 'tendr', 'Subjonctif présent': 'tenga tengas tenga tengamos tengáis tengan' },
  hacer: { Présent: 'hago haces hace hacemos hacéis hacen', 'Passé simple': 'hice hiciste hizo hicimos hicisteis hicieron', fut: 'har', 'Subjonctif présent': 'haga hagas haga hagamos hagáis hagan', pp: 'hecho' },
  ir: { Présent: 'voy vas va vamos vais van', 'Passé simple': 'fui fuiste fue fuimos fuisteis fueron', Imparfait: 'iba ibas iba íbamos ibais iban', fut: 'ir', 'Subjonctif présent': 'vaya vayas vaya vayamos vayáis vayan', pp: 'ido', ger: 'yendo' },
  venir: { Présent: 'vengo vienes viene venimos venís vienen', 'Passé simple': 'vine viniste vino vinimos vinisteis vinieron', fut: 'vendr', 'Subjonctif présent': 'venga vengas venga vengamos vengáis vengan', ger: 'viniendo' },
  poder: { Présent: 'puedo puedes puede podemos podéis pueden', 'Passé simple': 'pude pudiste pudo pudimos pudisteis pudieron', fut: 'podr', 'Subjonctif présent': 'pueda puedas pueda podamos podáis puedan', ger: 'pudiendo' },
  querer: { Présent: 'quiero quieres quiere queremos queréis quieren', 'Passé simple': 'quise quisiste quiso quisimos quisisteis quisieron', fut: 'querr', 'Subjonctif présent': 'quiera quieras quiera queramos queráis quieran' },
  decir: { Présent: 'digo dices dice decimos decís dicen', 'Passé simple': 'dije dijiste dijo dijimos dijisteis dijeron', fut: 'dir', 'Subjonctif présent': 'diga digas diga digamos digáis digan', pp: 'dicho', ger: 'diciendo' },
  saber: { Présent: 'sé sabes sabe sabemos sabéis saben', 'Passé simple': 'supe supiste supo supimos supisteis supieron', fut: 'sabr', 'Subjonctif présent': 'sepa sepas sepa sepamos sepáis sepan' },
  poner: { Présent: 'pongo pones pone ponemos ponéis ponen', 'Passé simple': 'puse pusiste puso pusimos pusisteis pusieron', fut: 'pondr', 'Subjonctif présent': 'ponga pongas ponga pongamos pongáis pongan', pp: 'puesto' },
  salir: { Présent: 'salgo sales sale salimos salís salen', fut: 'saldr', 'Subjonctif présent': 'salga salgas salga salgamos salgáis salgan' },
  ver: { Présent: 'veo ves ve vemos veis ven', 'Passé simple': 'vi viste vio vimos visteis vieron', Imparfait: 'veía veías veía veíamos veíais veían', 'Subjonctif présent': 'vea veas vea veamos veáis vean', pp: 'visto' },
  dar: { Présent: 'doy das da damos dais dan', 'Passé simple': 'di diste dio dimos disteis dieron', 'Subjonctif présent': 'dé des dé demos deis den' },
  pensar: { Présent: 'pienso piensas piensa pensamos pensáis piensan', 'Subjonctif présent': 'piense pienses piense pensemos penséis piensen' },
  volver: { Présent: 'vuelvo vuelves vuelve volvemos volvéis vuelven', 'Subjonctif présent': 'vuelva vuelvas vuelva volvamos volváis vuelvan', pp: 'vuelto' },
  pedir: { Présent: 'pido pides pide pedimos pedís piden', 'Passé simple': 'pedí pediste pidió pedimos pedisteis pidieron', 'Subjonctif présent': 'pida pidas pida pidamos pidáis pidan', ger: 'pidiendo' },
  dormir: { Présent: 'duermo duermes duerme dormimos dormís duermen', 'Passé simple': 'dormí dormiste durmió dormimos dormisteis durmieron', 'Subjonctif présent': 'duerma duermas duerma durmamos durmáis duerman', ger: 'durmiendo' },
  jugar: { Présent: 'juego juegas juega jugamos jugáis juegan', 'Passé simple': 'jugué jugaste jugó jugamos jugasteis jugaron', 'Subjonctif présent': 'juegue juegues juegue juguemos juguéis jueguen' },
  encontrar: { Présent: 'encuentro encuentras encuentra encontramos encontráis encuentran', 'Subjonctif présent': 'encuentre encuentres encuentre encontremos encontréis encuentren' },
  empezar: { Présent: 'empiezo empiezas empieza empezamos empezáis empiezan', 'Passé simple': 'empecé empezaste empezó empezamos empezasteis empezaron', 'Subjonctif présent': 'empiece empieces empiece empecemos empecéis empiecen' },
  sentir: { Présent: 'siento sientes siente sentimos sentís sienten', 'Passé simple': 'sentí sentiste sintió sentimos sentisteis sintieron', 'Subjonctif présent': 'sienta sientas sienta sintamos sintáis sientan', ger: 'sintiendo' },
  conocer: { Présent: 'conozco conoces conoce conocemos conocéis conocen', 'Subjonctif présent': 'conozca conozcas conozca conozcamos conozcáis conozcan' },
  traer: { Présent: 'traigo traes trae traemos traéis traen', 'Passé simple': 'traje trajiste trajo trajimos trajisteis trajeron', 'Subjonctif présent': 'traiga traigas traiga traigamos traigáis traigan', pp: 'traído', ger: 'trayendo' },
  oír: { Présent: 'oigo oyes oye oímos oís oyen', 'Passé simple': 'oí oíste oyó oímos oísteis oyeron', Imparfait: 'oía oías oía oíamos oíais oían', fut: 'oir', 'Subjonctif présent': 'oiga oigas oiga oigamos oigáis oigan', pp: 'oído', ger: 'oyendo' },
  leer: { 'Passé simple': 'leí leíste leyó leímos leísteis leyeron', pp: 'leído', ger: 'leyendo' },
  escribir: { pp: 'escrito' }, abrir: { pp: 'abierto' },
  llegar: { 'Passé simple': 'llegué llegaste llegó llegamos llegasteis llegaron', 'Subjonctif présent': 'llegue llegues llegue lleguemos lleguéis lleguen' },
  buscar: { 'Passé simple': 'busqué buscaste buscó buscamos buscasteis buscaron', 'Subjonctif présent': 'busque busques busque busquemos busquéis busquen' },
};
export const PERSONNES_ES = ['yo', 'tú', 'él, ella', 'nosotros', 'vosotros', 'ellos'];
/** Conjugue un verbe de la liste, ou un verbe régulier en -ar, -er, -ir. null si ce n'est pas un verbe. */
export function conjuguerEs(v) {
  const inf = v.trim().toLowerCase();
  const m = /^(.*)([aeií])r$/.exec(inf);
  if (!m || (!m[1] && inf !== 'ir')) return null;
  const g = m[2] === 'a' ? 'ar' : m[2] === 'e' ? 'er' : 'ir';
  const r = m[1];
  const x = IRRES[inf] || {};
  // Régulier : l'orthographe change devant e (buscar → busqué, llegar → llegué, cruzar → crucé).
  const devantE = (rad) => rad.replace(/c$/, 'qu').replace(/g$/, 'gu').replace(/z$/, 'c');
  const devantA = (rad) => rad.replace(/gu$/, 'g').replace(/g$/, (q) => (/gu$/.test(rad) ? q : 'j'));
  const temps = {};
  for (const [t, f] of Object.entries(FIN)) {
    if (x[t]) temps[t] = x[t].split(' ');
    else if (typeof f === 'string') temps[t] = f.split(' ').map((e) => (x.fut || inf.replace('í', 'i')) + e);
    else temps[t] = f[g].split(' ').map((e) => (g === 'ar' && /^[eé]/.test(e) ? devantE(r) : g !== 'ar' && /^[aáo]/.test(e) && t !== 'Imparfait' ? devantA(r) : r) + e);
  }
  const pp = x.pp || (g === 'ar' ? `${r}ado` : `${r}ido`);
  temps['Passé composé'] = 'he has ha hemos habéis han'.split(' ').map((a) => `${a} ${pp}`);
  return { inf, temps, pp, ger: x.ger || (g === 'ar' ? `${r}ando` : `${r}iendo`), irr: !!IRRES[inf] };
}

// ═══ Les nombres en toutes lettres (0 à 999) ═══
const U = { anglais: 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen', espagnol: 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve', allemand: 'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn' };
const D = { anglais: '_ _ twenty thirty forty fifty sixty seventy eighty ninety', espagnol: '_ _ veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa', allemand: '_ _ zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig' };
const CES = '_ ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split(' ');
export function enLettres(n, l) {
  const u = U[l].split(' ');
  const d = D[l].split(' ');
  if (n < u.length) return u[n];
  const un = n % 10;
  if (n < 100) { const z = d[Math.floor(n / 10)]; if (!un) return z; return l === 'anglais' ? `${z}-${u[un]}` : l === 'espagnol' ? `${z} y ${u[un]}` : `${un === 1 ? 'ein' : u[un]}und${z}`; }
  const c = Math.floor(n / 100);
  const r = n % 100;
  if (l === 'espagnol') return n === 100 ? 'cien' : `${CES[c]}${r ? ` ${enLettres(r, l)}` : ''}`;
  if (l === 'allemand') return `${c === 1 ? 'ein' : u[c]}hundert${r ? enLettres(r, l) : ''}`;
  return `${u[c]} hundred${r ? ` and ${enLettres(r, l)}` : ''}`;
}
