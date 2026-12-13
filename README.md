<p align="center"><img src="static/favicon.svg" width="80" alt=""></p>
<h1 align="center">Internate</h1>
<p align="center"><b>Les cours de ta classe et tes outils de révision, au même endroit.</b><br>Par des lycéens, pour des lycéens. <a href="README.en.md">English</a></p>

## Démarrer

1. Installe [Node.js](https://nodejs.org) 24 ou plus récent.
2. Double-clique sur **`Demarrer Internate.bat`**. Le site s'ouvre sur `http://localhost:3210`.
3. Crée ton compte. Le premier compte créé est administrateur.

Pour que tes camarades branchés sur la même box ou le même Wi-Fi s'y connectent, utilise **`Demarrer Internate (reseau).bat`** et donne-leur l'adresse affichée. À n'utiliser que sur un réseau de confiance : les échanges ne sont pas chiffrés (HTTP).

Tout est local : aucun service extérieur, aucun traceur, aucune police chargée d'ailleurs.

## Ce qu'on y trouve

- **Cours** : mise en forme, formules, fichiers joints, commentaires, visibilité privée, classe ou publique.
- **Classes** : un code à six caractères, une discussion en direct.
- **Progression** : XP, niveaux, jours d'affilée.
- **Le Coach de révision** : il retient ce que tu sais, outil par outil (répétition espacée), et compose chaque jour une séance qui mélange ce que tu es en train d’oublier, ce qui te fait trébucher et du nouveau. Il accélère à l’approche de ton examen.
- **Plus de 170 outils**, par matière (Python, SQL, cartes, oral du bac, tableau périodique…) et pour tous, utilisables sans compte : fiches, QCM, pomodoro, moyenne, calculatrice, convertisseur, conjugueur, plan, analyseur, citations, tableau blanc.
- **Administration** : comptes, signalements, réinitialisation de mot de passe.

## Tes données

Elles sont dans `%USERPROFILE%\.internate`, hors de ce dossier : base SQLite, fichiers joints et une sauvegarde de la base par jour dans `sauvegardes`. Pour les mettre ailleurs, définis la variable d'environnement `INTERNATE_DATA`. Évite un dossier synchronisé : une base ouverte s'y abîme.

## Développer

```
npm install
npm run dev:api     # le serveur, port 3210
npm run dev         # le site avec rechargement, port 5210
npm test            # tests du serveur et des calculs
npm run build       # construit dist/
npm run test:e2e    # parcours complet dans Chrome (après build)
```

Travaille de préférence sur une copie hors d'un dossier synchronisé : `node_modules` contient des milliers de fichiers.

| Dossier | Contenu |
|---|---|
| `server/` | serveur Node sans dépendance, base SQLite |
| `src/` | pages, styles et scripts du site |
| `static/` | icônes et manifeste |
| `dist/` | le site construit, servi par le serveur |
| `tests/` | tests |

## Licence

© 2026 Internate, tous droits réservés. Le code est visible à des fins éducatives et de collaboration. Toute utilisation commerciale, redistribution ou reproduction sans autorisation préalable est interdite.

Contact : internatesupport@gmail.com

## Tout relié

- **Agenda** : devoirs, contrôles et emploi du temps. Le fichier `.ics` de Pronote ou de ton ENT s'importe en un clic.
- **Matières** : une page par matière, avec ses cours, devoirs, fiches, moyenne et sites.
- **Sites** : une recherche qui ouvre la notion directement sur les sites de révision gratuits, et tes propres sites en plus.
- **Paramètres** : apparence, accueil, scolarité, révision, notifications, partage, compte. Ils suivent ton compte.

## Crédits des outils

Python : Pyodide (MPL 2.0). SQL : sql.js (MIT). Dictionnaire : an-array-of-french-words (MIT). Fond de carte du monde : Natural Earth (domaine public). Cartes de France : svg-maps (CC BY-NC 4.0, usage non commercial).

## Mettre Internate en ligne

Le dépôt contient un fichier `render.yaml` pour [Render](https://render.com) :

1. Crée un compte Render et relie-le à GitHub.
2. « New » → « Blueprint » → choisis ce dépôt.
3. Donne ton email dans `INTERNATE_ADMIN` : c’est le seul compte qui deviendra administrateur (inscris-toi avec cet email en premier).
4. Render construit le site et te donne une adresse en `https://…onrender.com`.

En mode en ligne (`INTERNATE_EN_LIGNE=1`), Internate exige HTTPS, marque les cookies `Secure`, envoie HSTS, lit l’adresse réelle des visiteurs pour limiter les abus, et ne donne jamais les droits d’administrateur au premier venu.

L’offre gratuite de Render efface les données à chaque redémarrage : pour garder les comptes et les cours, ajoute un disque (offre payante), comme expliqué dans `render.yaml`.

