// The slate first: when a visitor comes back from a reel it has to be on
// screen before anything else. Then the app.
import { holdFor } from './reels/slate'

if (document.documentElement.classList.contains('in')) {
  holdFor(new Promise((r) => (window.homeReady = r)))
}
import('./main.jsx')
