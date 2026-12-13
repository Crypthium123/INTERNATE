# Security

Only the latest version (4.x) receives fixes.

Report a vulnerability privately to internatesupport@gmail.com, with the steps to reproduce it.

## Measures in place

- Passwords and recovery codes are stored hashed; sessions use HttpOnly cookies.
- The server listens on localhost only, unless started with `--reseau`.
- Host and Origin checks plus a required header on every write (CSRF, DNS rebinding).
- Strict Content Security Policy, no inline scripts; user content is never inserted as raw HTML.
- Access rights are checked on the server for every course, class, file and comment.
- Uploads are limited to an allow-list of formats, 25 MB per file; they are served with `nosniff` and a sandboxing Content Security Policy, so they can never run scripts on the site.
- Very common passwords are refused at sign-up and on password change.
- Sign-ups are rate-limited per address in network mode; logins, recovery codes and class codes are rate-limited too, and the limiters cannot grow without bound.
- Every response carries protective headers (`X-Frame-Options`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `Permissions-Policy`, `Referrer-Policy`).
- Slow-connection attacks are cut short by header and request timeouts.

## Known limit

Network mode uses plain HTTP: use it only on a network you trust.
