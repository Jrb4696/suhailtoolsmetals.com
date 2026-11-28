import { useEffect } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import App from './App';
import { legacyRoutes } from './content/site';
import './styles/page.css';
import { startParallax } from './parallax';

// The site's base folder ('/' at the top of a domain, '/<repo>/' on GitHub Pages): the bundle sits in <base>_app/.
const base = new URL(/* @vite-ignore */ '..', import.meta.url).pathname;
const el = document.getElementById('root');
const built = el.hasChildNodes();   // the built page arrives prerendered (scripts/prerender.mjs); the dev server sends it empty

// the photographs drift with the mouse (parallax.js); before the components start, so the hero's cut-out sees it
startParallax();

// The design system's behaviour (nav sheet, peek list, forms, hover layer, hero entrance, moments), loaded in this
// order once React has the page, so the kit reads (and changes) the finished markup, never markup React is still matching.
function loadKit() {
  for (const src of ['assets/system.js', 'assets/motion/motion.js', 'assets/layout/layout.js']) {
    const s = document.createElement('script');
    s.type = 'module';
    s.src = base + src;
    s.async = false;
    document.body.appendChild(s);
  }
}

function Boot() {
  useEffect(() => { if (built) loadKit(); }, []);   // runs once the page is taken over
  return <App />;
}

if (built) {
  // the prerendered markup is kept and brought to life (old addresses are sent on by the page's own inline script)
  hydrateRoot(el, <Boot />, { onRecoverableError: (e) => console.warn('hydrate:', e) });
} else {
  // dev: old page addresses (/services, /contact ...) land on the matching section of the one page
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const target = legacyRoutes[path];
  if (target) history.replaceState(null, '', `/${target}`);
  else if (path !== '/') history.replaceState(null, '', '/');

  // render synchronously: the kit's scripts read the finished page once, on load
  const root = createRoot(el);
  flushSync(() => root.render(<Boot />));
  loadKit();
  if (target) requestAnimationFrame(() => document.querySelector(target)?.scrollIntoView());
}
