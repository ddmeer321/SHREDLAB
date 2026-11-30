import './styles.css';
import { initTrail } from './trail';

type Grade = 'blue' | 'black' | 'pro';

type Product = {
  id: string;
  name: string;
  color: string;
  tone: 'black' | 'blue' | 'indigo';
  grade: Grade;
  gradeLabel: string;
  line: string;
  /** product photo; without one a drawn jeans is shown */
  photo?: string;
  /** Stripe Payment Link (https://buy.stripe.com/...) — when set, the buy button becomes active */
  buyUrl?: string;
};

const products: Product[] = [
  {
    id: 'SL-001',
    name: 'SHREDLAB DENIM — BLACK',
    color: 'BLACK WASH',
    tone: 'black',
    grade: 'black',
    gradeLabel: 'SCHWARZE LINE',
    line: 'Für Tage, an denen man den Dreck nicht sehen soll.',
    photo: './resources/shredlab-black-jeans-gallery.png',
  },
  {
    id: 'SL-002',
    name: 'SHREDLAB DENIM — BLUE',
    color: 'CLASSIC BLUE',
    tone: 'blue',
    grade: 'blue',
    gradeLabel: 'BLAUE LINE',
    line: 'Der Klassiker. Passt auf jeden Trail und in jede Stadt.',
  },
  {
    id: 'SL-003',
    name: 'SHREDLAB DENIM — DARK BLUE',
    color: 'DEEP INDIGO',
    tone: 'indigo',
    grade: 'pro',
    gradeLabel: 'PRO LINE',
    line: 'Die neue Farbe in DROP 001. Für alle, die zuerst droppen.',
  },
];

const TIKTOK = 'https://www.tiktok.com/@shredlabclothingofficial';

const sym = (g: Grade) =>
  g === 'blue' ? '<i class="sym sym-square"></i>' : g === 'black' ? '<i class="sym sym-diamond"></i>' : '<i class="sym sym-diamond"></i><i class="sym sym-diamond"></i>';

const jeans = (tone: string) => `<div class="jeans-shape tone-${tone}"><i></i><b></b></div>`;

const art = (p: Product) =>
  p.photo ? `<img src="${p.photo}" alt="${p.name} – Vorder- und Rückansicht" loading="lazy">` : jeans(p.tone);

const app = document.querySelector<HTMLDivElement>('#app');

if (app) {
  app.innerHTML = `
    <a class="skip" href="#drop">Zum Shop springen</a>
    <header class="topbar">
      <a class="wordmark" href="#start" aria-label="SHREDLAB Startseite">SHREDLAB<sup>®</sup></a>
      <p class="topbar-title mono">TRAIL MAP · DROP 001 · SAISON 2026</p>
      <button class="menu-toggle mono" aria-label="Menü öffnen" aria-expanded="false">KARTE ☰</button>
      <nav class="main-nav mono" aria-label="Hauptnavigation">
        <a href="#start"><b>S</b>START</a><a href="#drop"><b>01</b>DROP 001</a><a href="#features"><b>02</b>FEATURES</a><a href="#crew"><b>03</b>CREW</a><a href="#ziel"><b>Z</b>ZIEL</a>
      </nav>
    </header>

    <main id="map">
      <section class="station start" id="start" data-side="right">
        <div class="content-col">
          <div class="cartouche">
            <p class="mono kicker">SHREDLAB BIKEPARK · OFFIZIELLE TRAIL MAP</p>
            <h1>FIND<br>YOUR<br><span>LINE.</span></h1>
            <p class="lead">MTB attitude. Streetwear identity.<br>Folge der Line nach unten – sie führt dich durch DROP 001.</p>
            <div class="cartouche-actions">
              <a class="btn btn-solid" href="#drop">DROP IN <span>↓</span></a>
              <a class="btn btn-ghost" href="${TIKTOK}" target="_blank" rel="noopener">TIKTOK <span>↗</span></a>
            </div>
            <div class="scale mono" aria-hidden="true"><span></span><em>0</em><em>100 m</em><small>Karte nicht maßstabsgetreu</small></div>
          </div>
        </div>
        <div class="trail-col">
          <figure class="pinned photo-hero">
            <img src="./resources/shredlab-hero.png" alt="SHREDLAB Rider springt mit dem Mountainbike über einen Kicker">
            <figcaption class="mono">FOTO-SPOT · SPRUNG ÜBER DEN KICKER</figcaption>
          </figure>
          <div class="wp wp-start" data-alt="1248"><span>START</span><small class="mono">1.248 m</small></div>
          <svg class="compass" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26"/><path d="M30 6 L36 30 L30 26 L24 30 Z"/><text x="30" y="58">N</text></svg>
        </div>
      </section>

      <section class="station" id="drop" data-side="left">
        <div class="trail-col"><div class="wp" data-alt="940"><span>01</span><small class="mono">940 m</small></div></div>
        <div class="content-col">
          <div class="station-head">
            <p class="mono kicker">STATION 01 · DIE ERSTE KOLLEKTION</p>
            <h2>DROP <span>001</span></h2>
            <p>Drei Lines, eine Jeans: Baggy Denim für den Bikepark und alles danach. Jede Farbe hat ihren eigenen Schwierigkeitsgrad.</p>
          </div>
          <div class="signs">
            ${products
              .map(
                (p, i) => `
              <article class="sign" data-product="${i}" tabindex="0" role="button" aria-label="Details zu ${p.name} öffnen">
                <header class="sign-head grade-${p.grade}">${sym(p.grade)}<span>${p.gradeLabel}</span><em class="mono">${p.id}</em></header>
                <div class="sign-art tone-${p.tone}">
                  ${art(p)}
                  <div class="tape mono" aria-hidden="true"><span>TRAIL CLOSED · ÖFFNET BALD · TRAIL CLOSED · ÖFFNET BALD · TRAIL CLOSED · ÖFFNET BALD</span></div>
                </div>
                <div class="sign-body">
                  <p class="mono sign-color">${p.color}</p>
                  <h3>${p.name}</h3>
                  <p>${p.line}</p>
                  <dl class="stats mono"><div><dt>FIT</dt><dd>BAGGY</dd></div><div><dt>DROP</dt><dd>001</dd></div><div><dt>STATUS</dt><dd>BALD</dd></div></dl>
                  <span class="sign-cta mono">INFOS ANSEHEN →</span>
                </div>
              </article>`
              )
              .join('')}
          </div>
          <p class="note mono">Produktkonzepte · Fotos, Größen und Preise kommen vor dem Verkaufsstart.</p>
        </div>
      </section>

      <section class="station" id="features" data-side="right">
        <div class="content-col">
          <div class="station-head">
            <p class="mono kicker">STATION 02 · TRAIL FEATURES</p>
            <h2>GEBAUT FÜR<br><span>DIE STRECKE.</span></h2>
            <p>Jedes Detail der Jeans hat einen Grund – und der Grund liegt auf dem Trail.</p>
          </div>
          <ol class="features">
            <li><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 40 C 6 16, 42 16, 42 40"/><path d="M6 40 H42"/></svg><div><p class="mono">FEATURE · ANLIEGER</p><h3>RELAXED FIT</h3><p>Baggy Schnitt mit Platz für jede Kurve – auf und neben dem Bike.</p></div></li>
            <li><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 14 H24 V36 H44"/><path d="M24 14 L30 8"/></svg><div><p class="mono">FEATURE · DROP</p><h3>ZIP POCKETS</h3><p>Geplante Reißverschlusstaschen, damit Handy und Schlüssel den Drop überleben.</p></div></li>
            <li><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="12" cy="34" r="6"/><circle cx="28" cy="28" r="8"/><circle cx="40" cy="38" r="4"/></svg><div><p class="mono">FEATURE · STEINFELD</p><h3>ADJUSTABLE HEM</h3><p>Verstellbare Beinabschlüsse: Die Jeans bleibt aus der Kette.</p></div></li>
          </ol>
        </div>
        <div class="trail-col">
          <div class="wp" data-alt="610"><span>02</span><small class="mono">610 m</small></div>
        </div>
      </section>

      <section class="station" id="crew" data-side="left">
        <div class="trail-col">
          <div class="wp" data-alt="280"><span>03</span><small class="mono">280 m</small></div>
        </div>
        <div class="content-col crew">
          <figure class="pinned photo-crew">
            <img src="./resources/shredlab-hero.png" alt="SHREDLAB Teamrider in der Luft">
            <figcaption class="mono">TEAMRIDER · IN DER LUFT</figcaption>
          </figure>
          <div class="station-head">
            <p class="mono kicker">STATION 03 · CREW</p>
            <h2>REAL RIDERS.<br><span>REAL LINES.</span></h2>
            <p>SHREDLAB kommt aus der MTB-Kultur. Unsere Teamrider zeigen auf TikTok, wo DROP 001 gefahren wird – Clips, Tricks und Stürze inklusive.</p>
            <a class="btn btn-solid" href="${TIKTOK}" target="_blank" rel="noopener">@SHREDLABCLOTHINGOFFICIAL <span>↗</span></a>
          </div>
        </div>
      </section>

      <section class="station finish" id="ziel" data-side="center">
        <div class="trail-col"><div class="wp wp-finish" data-alt="0"><span>ZIEL</span><small class="mono">0 m</small></div></div>
        <div class="content-col">
          <h2>ENDE DER LINE.<br><span>ANFANG VOM NÄCHSTEN RUN.</span></h2>
          <p>DROP 001 kommt bald. Folg uns, damit du den Start nicht verpasst.</p>
          <div class="cartouche-actions center">
            <a class="btn btn-solid" href="#start">NOCH EIN RUN <span>↑</span></a>
            <a class="btn btn-ghost" href="${TIKTOK}" target="_blank" rel="noopener">FOLGEN <span>↗</span></a>
          </div>
          <div class="legend mono">
            <strong>LEGENDE</strong>
            <span><i class="sym sym-square"></i> Blaue Line</span>
            <span><i class="sym sym-diamond"></i> Schwarze Line</span>
            <span><i class="sym sym-diamond"></i><i class="sym sym-diamond"></i> Pro Line</span>
            <span><i class="lg-route"></i> Noch nicht gefahren</span>
            <span><i class="lg-ridden"></i> Deine Line</span>
            <span><i class="lg-rider"></i> Du bist hier</span>
          </div>
        </div>
      </section>
    </main>

    <footer class="footer mono">
      <a class="wordmark" href="#start">SHREDLAB<sup>®</sup></a>
      <p>BUILT TO SHRED · MTB / STREETWEAR</p>
      <a href="${TIKTOK}" target="_blank" rel="noopener">KONTAKT ÜBER TIKTOK ↗</a>
      <small>© 2026 SHREDLAB · PREVIEW SHOP</small>
    </footer>

    <div class="hud mono" aria-hidden="true">
      <span>HÖHE <b class="hud-alt">1.248 m</b></span><span>STRECKE <b class="hud-dist">0,00 km</b></span><i><em class="hud-bar"></em></i>
    </div>

    <dialog class="product-dialog" aria-labelledby="dialog-title">
      <button class="dialog-close" aria-label="Schließen">×</button>
      <div class="board">
        <div class="board-art"></div>
        <div class="board-info">
          <header class="sign-head board-grade"></header>
          <p class="mono board-id"></p>
          <h2 id="dialog-title" class="board-title"></h2>
          <p class="board-line"></p>
          <p class="board-price mono">PREIS FOLGT</p>
          <div class="size-head mono"><strong>GRÖSSE</strong><button class="size-guide-toggle" type="button">GRÖSSENTABELLE</button></div>
          <div class="size-options" role="group" aria-label="Größe auswählen">
            ${['XS', 'S', 'M', 'L', 'XL'].map(s => `<button type="button" data-size="${s}" aria-pressed="false">${s}</button>`).join('')}
          </div>
          <div class="size-guide-panel" hidden><strong class="mono">SIZE GUIDE</strong><p>Die genauen Maße für Bundweite und Beinlänge kommen, sobald das Produktionsmuster da ist.</p></div>
          <div class="buy-row">
            <div class="quantity mono"><button type="button" data-quantity="-1" aria-label="Menge verringern">−</button><span class="quantity-value">1</span><button type="button" data-quantity="1" aria-label="Menge erhöhen">+</button></div>
            <a class="buy-button mono" aria-disabled="true">TRAIL CLOSED · BALD</a>
          </div>
          <ul class="board-features mono"><li>↔ RELAXED BAGGY FIT</li><li>⌁ ZIP POCKETS (GEPLANT)</li><li>＋ VERSTELLBARER BEINABSCHLUSS</li><li>✦ LOGO HINTEN RECHTS</li></ul>
          <p class="board-note">Produktkonzept – noch nicht bestellbar. Preis, Maße und Verfügbarkeit folgen vor dem Verkaufsstart.</p>
        </div>
      </div>
    </dialog>
  `;

  // --- navigation (mobile) ---
  const menuToggle = app.querySelector<HTMLButtonElement>('.menu-toggle')!;
  const nav = app.querySelector<HTMLElement>('.main-nav')!;
  const setMenu = (open: boolean) => {
    menuToggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('nav-open', open);
  };
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  // --- trail map ---
  initTrail(app.querySelector<HTMLElement>('#map')!, {
    alt: app.querySelector<HTMLElement>('.hud-alt')!,
    dist: app.querySelector<HTMLElement>('.hud-dist')!,
    bar: app.querySelector<HTMLElement>('.hud-bar')!,
  });

  // --- product dialog ---
  const dialog = app.querySelector<HTMLDialogElement>('.product-dialog')!;
  const q = <T extends HTMLElement>(s: string) => dialog.querySelector<T>(s)!;
  const buy = q<HTMLAnchorElement>('.buy-button');
  let current: Product | null = null;
  let size = '';

  const refreshBuy = () => {
    if (current?.buyUrl) {
      buy.removeAttribute('aria-disabled');
      buy.href = current.buyUrl;
      buy.target = '_blank';
      buy.rel = 'noopener';
      buy.textContent = size ? `JETZT KAUFEN · ${size}` : 'JETZT KAUFEN';
    } else {
      buy.setAttribute('aria-disabled', 'true');
      buy.removeAttribute('href');
      buy.textContent = 'TRAIL CLOSED · BALD';
    }
  };

  const openProduct = (index: number) => {
    const p = products[index];
    if (!p) return;
    current = p;
    size = '';
    q('.board-art').className = `board-art tone-${p.tone}`;
    q('.board-art').innerHTML = `${art(p)}<p class="mono board-caption">${p.photo ? `${p.color} · VORNE / HINTEN / DETAILS` : `${p.color} · FARBKONZEPT, FOTO FOLGT`}</p>`;
    q('.board-grade').className = `sign-head board-grade grade-${p.grade}`;
    q('.board-grade').innerHTML = `${sym(p.grade)}<span>${p.gradeLabel}</span>`;
    q('.board-id').textContent = `${p.id} · ${p.color}`;
    q('.board-title').textContent = p.name;
    q('.board-line').textContent = p.line;
    q('.quantity-value').textContent = '1';
    q('.size-guide-panel').hidden = true;
    dialog.querySelectorAll<HTMLButtonElement>('[data-size]').forEach(b => b.setAttribute('aria-pressed', 'false'));
    refreshBuy();
    dialog.showModal();
    dialog.scrollTop = 0;
  };

  app.querySelectorAll<HTMLElement>('.sign').forEach(card => {
    const open = () => openProduct(Number(card.dataset.product));
    card.addEventListener('click', open);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
  dialog.querySelectorAll<HTMLButtonElement>('[data-size]').forEach(b =>
    b.addEventListener('click', () => {
      dialog.querySelectorAll('[data-size]').forEach(x => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      size = b.dataset.size || '';
      refreshBuy();
    })
  );
  q('.size-guide-toggle').addEventListener('click', () => {
    const panel = q('.size-guide-panel');
    panel.hidden = !panel.hidden;
  });
  dialog.querySelectorAll<HTMLButtonElement>('[data-quantity]').forEach(b =>
    b.addEventListener('click', () => {
      const v = q('.quantity-value');
      v.textContent = String(Math.max(1, Math.min(10, Number(v.textContent) + Number(b.dataset.quantity))));
    })
  );
  q('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });
}
