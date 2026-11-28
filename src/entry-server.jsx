import { renderToString } from 'react-dom/server';
import App from './App';

// Used by scripts/prerender.mjs at build time: the components render once to HTML, so the page shows in full
// before any script runs (fast, indexable). The browser then takes the same markup over (main.jsx, hydrateRoot)
// so the parts that respond (the milestone dial, the quote form's state and city, the hero cut-out, the overlap) work.
export function render() {
  return renderToString(<App />);
}
