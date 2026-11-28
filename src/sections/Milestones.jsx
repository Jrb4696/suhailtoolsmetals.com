import { useCallback, useEffect, useRef, useState } from 'react';
import { milestones } from '../content/site';

// oldest first, so Next walks forward in time (the sort is stable: two jobs of one year keep their order)
const items = [...milestones.items].sort((a, b) => a.year - b.year);
const last = items.length - 1;

const Chevron = ({ back }) => (
  <svg viewBox="0 0 12 12" aria-hidden="true" className="tl__chev">
    <path d={back ? 'M7.5 2.5 4 6l3.5 3.5' : 'M4.5 2.5 8 6l-3.5 3.5'} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// The milestones as a dial (after the client's reference): the jobs sit as points on a wide arc that turns to bring
// the chosen one to the top; under it the job comes in word by word out of a blur. The arrows at its sides, the ticks under it,
// the arrow keys and a sideways swipe all move it; the two arrow buttons sit at the panel's sides. page.css ("the milestone dial") draws it; with reduced motion it
// only fades. The geometry follows the dial's width: a circle 2.2 widths across, the points about a third of a width apart.
export default function Milestones() {
  const [at, setAt] = useState(0);
  const [moved, setMoved] = useState(false);   // the first job shows at once; the reveal runs from the first move on
  const dial = useRef(null);
  const from = useRef(null);

  const go = useCallback((i) => {
    setAt(Math.max(0, Math.min(last, i)));
    setMoved(true);
  }, []);

  useEffect(() => {
    const el = dial.current;
    if (!el) return undefined;
    const fit = () => {
      const w = el.clientWidth;
      const r = Math.max(900, w * 2.2);
      const gap = Math.min(Math.max(w * 0.3, 130), 420);
      el.style.setProperty('--r', `${r}px`);
      el.style.setProperty('--step', `${(gap / r) * (180 / Math.PI)}deg`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onKeyDown = (e) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  };
  const onPointerDown = (e) => { from.current = e.clientX; };
  const onPointerUp = (e) => {
    if (from.current === null) return;
    const dx = e.clientX - from.current;
    from.current = null;
    if (Math.abs(dx) > 48) go(at + (dx < 0 ? 1 : -1));
  };

  const cur = items[at];
  return (
    <section className="section" id="milestones" aria-labelledby="milestones-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="milestones-h">{milestones.title}</h2>
          <p>{milestones.lead}</p>
        </div>

        <div className="tl" role="group" aria-roledescription="timeline" aria-label={milestones.title}
          onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { from.current = null; }}>
          <div className="tl__dial" ref={dial} aria-hidden="true">
            <div className="tl__wheel" style={{ '--at': at }}>
              {items.map((m, i) => (
                <div className={i === at ? 'tl__mark is-at' : 'tl__mark'} data-d={Math.min(Math.abs(i - at), 3)} style={{ '--i': i }} key={`${m.year}-${m.job}`}>
                  <span className="tl__dot" />
                  <span className="tl__label">
                    <span className="tl__year">{m.year}</span>
                    <span className="tl__cap">{m.job}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={moved ? 'tl__stage is-moving' : 'tl__stage'} aria-live="polite">
            <div className="tl__now" key={at}>
              <p className="tl__date">{cur.year}</p>
              <h3 className="tl__title">
                {cur.job.split(' ').map((w, i) => <span className="tl__w" style={{ '--w': i }} key={i}>{w} </span>)}
              </h3>
              <p className="tl__client">{cur.client}</p>
            </div>
            {/* the two arrows sit at the panel's sides, level with the job */}
            <button type="button" className="tl__arrow tl__arrow--back" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Back, the earlier job">
              <Chevron back />
            </button>
            <button type="button" className="tl__arrow tl__arrow--next" onClick={() => go(at + 1)} disabled={at === last} aria-label="Next, the later job">
              <Chevron />
            </button>
          </div>

          <div className="tl__controls">
            <ol className="tl__track">
              {items.map((m, i) => (
                <li key={`${m.year}-${m.job}`}>
                  <button type="button" className="tl__tick" onClick={() => go(i)} aria-current={i === at ? 'step' : undefined} aria-label={`${m.year}: ${m.job}`}>
                    {i === at && <span className="tl__pill" aria-hidden="true">{m.year}</span>}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
