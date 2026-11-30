// Trail map: draws contour lines + one downhill line through all stations,
// and moves a rider marker along that line while the page scrolls.

const SVG = 'http://www.w3.org/2000/svg';

type Pt = { x: number; y: number };

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

/** Wobbly closed loop around (cx, cy). */
function loop(cx: number, cy: number, R: number, sx: number, sy: number, amp: number, ph: number[], j: number) {
  let s = '';
  for (let a = 0; a <= 72; a++) {
    const t = (a / 72) * Math.PI * 2;
    const wob = 1 + amp * (0.6 * Math.sin(2 * t + ph[0]) + 0.3 * Math.sin(3 * t + ph[1] + j * 0.3) + 0.2 * Math.sin(5 * t + ph[2]));
    s += (a ? 'L' : 'M') + (cx + Math.cos(t) * R * wob * sx).toFixed(1) + ' ' + (cy + Math.sin(t) * R * wob * sy).toFixed(1);
  }
  return s + 'Z';
}

function terrain(w: number, h: number) {
  const r = rng(11);
  let thin = '';
  let thick = '';
  let forest = '';
  const hills = Math.ceil(h / 460) + 2;
  for (let k = 0; k < hills; k++) {
    const cx = r() * w;
    const cy = (k - 0.5 + r()) * (h / (hills - 1));
    const base = 30 + r() * 40;
    const rings = 6 + Math.floor(r() * 6);
    const ph = [r() * 6.28, r() * 6.28, r() * 6.28];
    const amp = 0.16 + r() * 0.14;
    const sx = 1 + r() * 0.9;
    const sy = 0.55 + r() * 0.45;
    for (let j = 0; j < rings; j++) {
      const d = loop(cx, cy, base + j * 24, sx, sy, amp, ph, j);
      if (j % 4 === 3) thick += d;
      else thin += d;
    }
  }
  const woods = Math.ceil(h / 900) + 2;
  for (let k = 0; k < woods; k++) {
    const ph = [r() * 6.28, r() * 6.28, r() * 6.28];
    forest += loop(r() * w, r() * h, 70 + r() * 90, 1.3, 0.8, 0.28, ph, k);
  }
  return { thin, thick, forest };
}

/** Catmull-Rom spline through points as a cubic-bezier SVG path. */
function spline(p: Pt[]) {
  let d = `M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] || p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function initTrail(map: HTMLElement, hud: { alt: HTMLElement; dist: HTMLElement; bar: HTMLElement }) {
  const svg = el('svg', { class: 'terrain', 'aria-hidden': 'true' });
  map.prepend(svg);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let samples: { len: number; x: number; y: number }[] = [];
  let total = 0;
  let ridden: SVGPathElement | null = null;
  let rider: SVGGElement | null = null;
  let alts: { y: number; alt: number }[] = [];

  const build = () => {
    const w = map.clientWidth;
    const h = map.scrollHeight;
    const top = map.getBoundingClientRect().top + window.scrollY;
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.replaceChildren();

    const defs = el('defs', {});
    const pat = el('pattern', { id: 'trees', width: 16, height: 16, patternUnits: 'userSpaceOnUse' });
    pat.append(el('circle', { cx: 4, cy: 4, r: 2.4, class: 'tree' }), el('circle', { cx: 12, cy: 12, r: 2.4, class: 'tree' }));
    defs.append(pat);
    svg.append(defs);

    const t = terrain(w, h);
    svg.append(
      el('path', { d: t.forest, class: 'forest' }),
      el('path', { d: t.thin, class: 'contour' }),
      el('path', { d: t.thick, class: 'contour contour-index' })
    );

    // Route: for every station, enter at the top of its trail column, pass the badge,
    // switchback down the column, leave at the bottom; cross over in the gap to the next station.
    const pts: Pt[] = [];
    alts = [];
    const cols = Array.from(map.querySelectorAll<HTMLElement>('.trail-col'));
    const mobile = w < 760;
    let prev: { x: number; bottom: number } | null = null;
    cols.forEach((col, i) => {
      const r = col.getBoundingClientRect();
      const x0 = r.left;
      const y0 = r.top + window.scrollY - top;
      const cw = r.width;
      const cx = x0 + cw / 2;
      const badge = col.querySelector<HTMLElement>('.wp');
      const b = badge?.getBoundingClientRect();
      const by = b ? b.top + window.scrollY - top + b.height / 2 : y0 + 40;
      const bx = b ? b.left + b.width / 2 : cx;
      if (prev) {
        // traverse to the next station in the middle of the gap between sections, not through content
        const gap = Math.max(40, y0 - prev.bottom);
        pts.push({ x: prev.x, y: prev.bottom + gap * 0.3 }, { x: cx, y: y0 - gap * 0.3 }, { x: cx, y: y0 });
      }
      pts.push({ x: bx, y: by });
      alts.push({ y: by, alt: Number(badge?.dataset.alt || 0) });
      if (i === cols.length - 1) return;
      const bottom = y0 + r.height;
      const swing = mobile ? Math.min(10, cw * 0.2) : cw * 0.28;
      const steps = i === 0 ? 0 : Math.max(1, Math.round((bottom - by) / 190));
      for (let s = 1; s <= steps; s++) {
        const y = by + ((bottom - by) * s) / (steps + 0.4);
        pts.push({ x: cx + (s % 2 ? swing : -swing), y });
      }
      // the start column can be full width (phone): leave it straight below the badge
      const exitX = i === 0 ? bx : cx;
      pts.push({ x: exitX, y: bottom });
      prev = { x: exitX, bottom };
    });
    if (pts.length < 2) return;

    const d = spline(pts);
    svg.append(el('path', { d, class: 'trail-casing' }), el('path', { d, class: 'trail-route' }));
    ridden = el('path', { d, class: 'trail-ridden' });
    svg.append(ridden);
    total = ridden.getTotalLength();
    ridden.style.strokeDasharray = `${total}`;

    samples = [];
    let maxY = -Infinity;
    for (let i = 0; i <= 600; i++) {
      const len = (total * i) / 600;
      const p = ridden.getPointAtLength(len);
      maxY = Math.max(maxY, p.y);
      samples.push({ len, x: p.x, y: maxY });
    }

    rider = el('g', { class: 'rider' });
    rider.append(
      el('circle', { r: 17, class: 'rider-halo' }),
      el('circle', { r: 11, class: 'rider-dot' }),
      el('circle', { cx: -4.5, cy: 2, r: 3.2, class: 'rider-bike' }),
      el('circle', { cx: 4.5, cy: 2, r: 3.2, class: 'rider-bike' }),
      el('path', { d: 'M-4.5 2 L-1 -3 L3 -3 L4.5 2 M-1 -3 L0.5 2 M2 -5 L3.5 -5', class: 'rider-bike' })
    );
    svg.append(rider);
    update();
  };

  const update = () => {
    if (!ridden || !rider || !samples.length) return;
    const top = map.getBoundingClientRect().top + window.scrollY;
    const target = window.scrollY + window.innerHeight * 0.55 - top;
    let i = samples.findIndex(s => s.y >= target);
    if (i < 0) i = samples.length - 1;
    const len = reduce ? total : samples[i].len;
    const p = ridden.getPointAtLength(len);
    ridden.style.strokeDashoffset = String(total - len);
    rider.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);

    // altitude: interpolate between station badges by height on the map
    let alt = alts[0]?.alt ?? 0;
    for (let k = 0; k < alts.length - 1; k++) {
      const a = alts[k];
      const b = alts[k + 1];
      if (p.y >= a.y && p.y <= b.y) alt = a.alt + ((b.alt - a.alt) * (p.y - a.y)) / (b.y - a.y || 1);
      else if (p.y > b.y) alt = b.alt;
    }
    const progress = total ? len / total : 0;
    hud.alt.textContent = Math.round(alt).toLocaleString('de-DE') + ' m';
    hud.dist.textContent = (progress * 2.4).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' km';
    hud.bar.style.transform = `scaleX(${progress})`;
  };

  let raf = 0;
  const schedule = (fn: () => void) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(fn);
  };
  window.addEventListener('scroll', () => schedule(update), { passive: true });
  let lastW = 0;
  let lastH = 0;
  new ResizeObserver(() => {
    // rebuild only when the map really changed size (not on every scroll-bar flicker)
    if (Math.abs(map.clientWidth - lastW) < 2 && Math.abs(map.scrollHeight - lastH) < 2) return;
    lastW = map.clientWidth;
    lastH = map.scrollHeight;
    schedule(build);
  }).observe(map);
  window.addEventListener('load', () => schedule(build));
  document.fonts?.ready.then(() => schedule(build));
  build();
}
