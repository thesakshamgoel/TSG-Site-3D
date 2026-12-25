# TSG Studios, Saksham Goel's portfolio

A home page and six reel pages (DI, Edit, Cinematography, Graphics, Motion Design, All Works), joined by a clapperboard transition.

## Run it

```bash
npm install
npm run dev       # work on it, http://localhost:5173
npm run build     # production build in dist/
npm run preview   # look at that build, http://localhost:4173
npm run check     # walk the built site in Edge while preview is running
npm run lint
```

Node 22 or later.

## Where things are

| | |
| --- | --- |
| `index.html`, `src/App.jsx`, `src/sections/` | Home (React) |
| `di.html` ... `all.html`, `src/reels/` | The six reel pages (plain modules) |
| `src/reels/routes.js` | The six pages: name, line, picture |
| `src/reels/data.js` | Films and graphics on the reel pages, with the role held on each |
| `src/reels/di-shots.js`, `public/media/di/` | The before and after pairs, by film |
| `src/reels/slate.js` | The slate transition |
| `src/data/seed.js` | Profile, certificates, reviews |
| `public/certificates/` | Certificates. Give an entry in `seed.js` a `scan` and a `thumb` and it gets a "View original" button |

## Developer console

Add `#console` to the home address, or press Ctrl/Cmd + Shift + K, and sign in with the owner's account. Projects added, renamed or hidden there show on All Works. The other reel pages are set in the files above.

## Deploying

A push to `main` or `tsg-site-2` builds the site and publishes it to GitHub Pages (`.github/workflows`).
