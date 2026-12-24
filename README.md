# AI learning

A personal, password-protected learning platform. `index.html` holds the course encrypted
(AES-256-GCM, key from the password with PBKDF2-SHA-256) and decrypts it in the browser.
Progress stays in the browser that recorded it; use Backup on the page to move it.

- `src/app.html`: the page, without the course
- `build.js`: encrypts `private/course.js` with `private/password.txt` and writes `index.html`
- `private/`: never committed

Rebuild with `bun build.js`.
