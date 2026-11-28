import { useEffect, useRef } from 'react';
import Arrow from '../components/Arrow';
import Photo from '../components/Photo';
import { hero, mainAction } from '../content/site';

// The framed hero: one big rounded photograph across the wrap, with the words in a panel cut out of its
// top left corner (page.css, "the framed hero"). On a tablet and a phone the words sit above the photograph.
// It enters once on load (data-enter): the words rise, the photograph uncovers.
// Over the photograph lies the excavator cut out of it (hero.cutout), sized and placed the way object-fit: cover
// places the photograph, so it matches it pixel for pixel inside the frame; its boom rises out past the frame's top
// and it lies over the words' panel; at the frame's foot it is cut off. It fades in once the
// photograph has uncovered. The lead and buttons narrow to keep clear of its outline (fit, below).
export default function Hero() {
  const media = useRef(null);
  const pop = useRef(null);
  const tab = useRef(null);
  const copy = useRef(null);
  useEffect(() => {
    const m = media.current;
    const el = pop.current;
    if (!m || !el) return undefined;
    const [px, py] = hero.photo.pos.split(' ').map((v) => parseFloat(v) / 100);
    const [iw, ih] = hero.cutout.size;
    const [x0, y0, x1, y1] = hero.cutout.box;
    let edge = null;   // the excavator's outline: for each row of the cut-out, how far left it reaches (cut-out pixels)
    const moves = () => document.documentElement.classList.contains('px-on');   // the pointer parallax is on (parallax.js)

    // the lead and the buttons stop 32px short of the excavator, wherever it reaches beside them (laptop and up,
    // where the words' panel lies over the photograph); measured again as the column narrows and grows taller
    const fit = (left, top, s) => {
      const c = copy.current;
      if (!c) return;
      c.style.maxWidth = '';
      if (!edge || getComputedStyle(tab.current).position !== 'absolute') return;
      const frame = el.offsetParent.getBoundingClientRect();
      for (let n = 0; n < 3; n += 1) {
        const r = c.getBoundingClientRect();
        const from = Math.max(0, Math.floor((r.top - frame.top - top) / s / edge.ky));
        const to = Math.min(edge.rows.length - 1, Math.ceil((r.bottom - frame.top - top) / s / edge.ky));
        let reach = Infinity;
        for (let i = from; i <= to; i += 1) reach = Math.min(reach, edge.rows[i]);
        if (reach === Infinity) return;
        let edgeX = left + reach * s;
        // with the parallax on, the excavator can grow 4% about the frame's centre and shift 1.8% of the frame: keep clear of that too
        if (moves()) edgeX -= 0.04 * Math.max(0, m.offsetLeft + m.offsetWidth / 2 - edgeX) + 0.018 * m.offsetWidth;
        const room = edgeX - (r.left - frame.left) - 32;
        c.style.maxWidth = `${Math.max(200, Math.floor(room))}px`;
      }
    };

    const place = () => {
      const w = m.offsetWidth;
      const h = m.offsetHeight;
      const s = Math.max(w / iw, h / ih);            // object-fit: cover
      const left = m.offsetLeft + (w - iw * s) * px;  // object-position
      const top = m.offsetTop + (h - ih * s) * py;
      // nothing runs past the frame's foot: cut the cut-out off where the frame ends (the boom still rises above it);
      // with the parallax on, a little higher, so its drift can never carry the tracks out (the photograph under it is the same)
      const foot = m.offsetTop + h - (moves() ? 0.04 * h : 0);
      const below = Math.max(0, top + y1 * s - foot);
      const pl = left + x0 * s;
      const pt = top + y0 * s;
      Object.assign(el.style, { left: `${pl}px`, top: `${pt}px`, width: `${(x1 - x0) * s}px`, height: `${(y1 - y0) * s}px`,
        clipPath: below ? `inset(0 0 ${below}px 0)` : 'none',
        // the parallax (page.css): scale about the frame's centre and shift by the photograph's own size, as the photograph does
        transformOrigin: `${m.offsetLeft + w / 2 - pl}px ${m.offsetTop + h / 2 - pt}px` });
      el.style.setProperty('--mw', `${w}px`);
      el.style.setProperty('--mh', `${h}px`);
      fit(left + x0 * s, top + y0 * s, s);
    };

    // read the outline once from the small cut-out (same origin, so its pixels can be read)
    const img = new Image();
    img.src = new URL(hero.cutout.small.replace(/^\//, ''), document.baseURI).href;   // from the page's own folder (the site may sit in a sub-folder)
    img.decode().then(() => {
      const cv = document.createElement('canvas');
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, cv.width, cv.height).data;
      const kx = (x1 - x0) / cv.width;
      const rows = [];
      for (let y = 0; y < cv.height; y += 1) {
        let x = 0;
        while (x < cv.width && d[(y * cv.width + x) * 4 + 3] < 40) x += 1;
        rows.push(x < cv.width ? x * kx : Infinity);
      }
      edge = { rows, ky: (y1 - y0) / cv.height };
      place();
    }).catch(() => {});

    place();
    const ro = new ResizeObserver(place);
    ro.observe(m);
    return () => ro.disconnect();
  }, []);
  return (
    <section className="hero hero--frame" data-enter aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-text hero-frame">
          <div className="hero-frame__media hero__media" ref={media}>
            <Photo
              className="frame__img"
              src={hero.photo.src}
              alt={hero.photo.alt}
              sizes="(max-width: 1439px) 100vw, 1376px"
              style={{ objectPosition: hero.photo.pos }}
              fetchPriority="high"
              subject="demolition"
            />
          </div>

          <img ref={pop} className="hero-frame__pop" src={hero.cutout.src} srcSet={`${hero.cutout.small} 557w, ${hero.cutout.src} 1114w`}
            sizes="(max-width: 1023px) 60vw, 780px" alt="" aria-hidden="true" decoding="async" />

          <div className="hero-frame__tab hero__text" ref={tab}>
            <h1 id="hero-h">{hero.title}</h1>
            <div className="hero-frame__row">
              <div className="hero-frame__copy" ref={copy}>
                <p className="hero__lead">{hero.lead}</p>
                <div className="btn-row">
                  <a className="btn btn--primary" href={mainAction.href}>{mainAction.label}<Arrow /></a>
                  <a className="btn btn--secondary" href={hero.secondary.href}>{hero.secondary.label}</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
