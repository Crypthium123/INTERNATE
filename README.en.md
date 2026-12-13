# Internate

Your class notes and study tools in one place. Made by high-school students. [Français](README.md)

## Start

1. Install [Node.js](https://nodejs.org) 24 or later.
2. Double-click **`Demarrer Internate.bat`**. The site opens at `http://localhost:3210`.
3. Create an account. The first one is the administrator.

`Demarrer Internate (reseau).bat` also opens it to people on the same network. Use it only on a network you trust: traffic is plain HTTP.

Everything is local: no external service, no tracker.

## Your data

Stored in `%USERPROFILE%\.internate` (SQLite database, uploaded files, one database backup per day). Set `INTERNATE_DATA` to move it. Avoid synced folders.

## Development

```
npm install
npm run dev:api     # server, port 3210
npm run dev         # site with reload, port 5210
npm test
npm run build
npm run test:e2e    # full run in Chrome (after build)
```

## License

© 2026 Internate, all rights reserved. The source code is visible for educational and collaboration purposes. Any commercial use, redistribution or reproduction without prior authorization is prohibited.

Contact: internatesupport@gmail.com
