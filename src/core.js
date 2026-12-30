import { gsap, ScrollTrigger, $, $$, clamp, fmt, pad2, isMobile, ARROW_SVG } from './lib/util.js';
import { coreProjects } from './data.js';
import { setAnchor } from './anchors.js';

const BEAT_TIMES = [0.14, 0.62]; // offsets (in screens) inside each project's 1.5-screen slot
const SLOT = 1.5;

/* ====================================================================== */
/*  Live mocks — each builds itself to match the three beats              */
/* ====================================================================== */

function buildKumaonMock() {
  const el = document.createElement('div');
  el.className = 'mock';
  el.dataset.mock = 'kumaon';
  el.innerHTML = `
    <p class="mock-kicker">Google Search · thekumaon.com</p>
    <p class="mock-h">A luxury Himalayan retreat, searched</p>
    <div class="serp-list">
      <div class="serp-row is-own">
        <span class="serp-pos">#4</span>
        <span class="serp-name">The Kumaon — Luxury Himalayan Retreat</span>
        <span class="serp-tag">thekumaon.com</span>
      </div>
      <div class="serp-row is-ota"><span class="serp-pos">1</span><span class="serp-name">OTA portal — Himalayan retreat</span><span class="serp-tag">OTA</span></div>
      <div class="serp-row is-ota"><span class="serp-pos">2</span><span class="serp-name">OTA portal — mountain stays</span><span class="serp-tag">OTA</span></div>
      <div class="serp-row is-ota"><span class="serp-pos">3</span><span class="serp-name">OTA portal — Kumaon resorts</span><span class="serp-tag">OTA</span></div>
      <div class="serp-row is-ota"><span class="serp-pos">5</span><span class="serp-name">OTA portal — Uttarakhand hotels</span><span class="serp-tag">OTA</span></div>
    </div>
    <div class="serp-keywords">
      <i>Kumaon</i><i>Himalayan retreat</i><i>Nanda Devi</i><i>direct booking</i><i>+250 high-intent keywords</i>
    </div>
    <div class="mock-stat-row">
      <div class="mock-stat"><b><span data-k="kw">0</span><em>+</em></b><span>#1 keywords</span></div>
      <div class="mock-stat"><b><span data-k="pos">#4</span></b><span>ranking</span></div>
    </div>`;

  const own = el.querySelector('.is-own');
  const ownPos = own.querySelector('.serp-pos');
  const otas = $$('.serp-row.is-ota', el);
  const chips = $$('.serp-keywords i', el);
  const kw = el.querySelector('[data-k="kw"]');
  const pos = el.querySelector('[data-k="pos"]');

  // own row starts pushed below the four OTA rows
  let rowH = 0;
  let ownTl = null;
  let chipTl = null;

  const percent = (k) => {
    if (k === 0) return 34;
    if (k === 1) return 62;
    return 100;
  };

  function beat(k, animate = true) {
    if (!rowH) rowH = otas[0].offsetHeight + 6;
    if (ownTl) ownTl.kill();
    if (chipTl) chipTl.kill();

    const push = k === 0 ? 4 * rowH : 0;
    const dur = animate ? 0.8 : 0;

    ownTl = gsap.timeline();
    ownTl.to(own, { y: push, duration: dur, ease: 'power2.inOut' }, 0);
    ownTl.to(otas, { opacity: k === 2 ? 0.42 : 1, scale: k === 2 ? 0.985 : 1, duration: dur * 0.8 }, 0);
    if (dur) ownTl.fromTo(own, { boxShadow: '0 0 0 0 rgba(132,175,229,0)' }, { boxShadow: k >= 1 ? '0 0 0 1px rgba(132,175,229,.65), 0 12px 30px rgba(47,102,184,.45)' : '0 0 0 1px rgba(255,255,255,.06)', duration: dur * 0.6, ease: 'power2.out', clearProps: 'boxShadow' }, 0);

    ownPos.textContent = k === 0 ? '#4' : '#1';
    pos.textContent = k === 0 ? '#4' : '#1';
    ownTl.to(kw, { textContent: k === 0 ? 0 : k === 1 ? 128 : 250, duration: dur, ease: 'power2.out', snap: { textContent: 1 }, onUpdate: () => kw.setAttribute('data-v', kw.textContent) }, 0);

    // chips light up as the programme is built
    chipTl = gsap.timeline();
    chips.forEach((chip, i) => {
      const show = k >= 1 && (k === 1 ? i < 4 : true);
      if (animate) {
        chipTl.to(chip, { opacity: show ? 1 : 0, color: show ? (i === 4 ? '#ffffff' : '#a3c4f1') : '#9a9ca3', y: 0, duration: 0.35, ease: 'power2.out' }, i * 0.07);
      } else {
        chipTl.set(chip, { opacity: show ? 1 : 0, color: show ? (i === 4 ? '#ffffff' : '#a3c4f1') : '#9a9ca3', y: 0 }, 0);
      }
    });
  }

  return { el, beat };
}

function buildThereMock() {
  const el = document.createElement('div');
  el.className = 'mock';
  el.dataset.mock = 'there';
  const COLS = 13;
  const ROWS = 7;
  const TOTAL = COLS * ROWS; // 91 ad groups
  el.innerHTML = `
    <p class="mock-kicker">Meta + Google Ads · thereyougo.in</p>
    <p class="mock-h">Denim Days — Spring Collection</p>
    <div class="ad-grid">${Array.from({ length: TOTAL }, () => '<i></i>').join('')}</div>
    <svg class="mock-chart" viewBox="0 0 320 80" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#84afe5" stop-opacity=".55" />
          <stop offset="1" stop-color="#84afe5" stop-opacity="0" />
        </linearGradient>
      </defs>
      <line class="grid-line" x1="0" y1="20" x2="320" y2="20" />
      <line class="grid-line" x1="0" y1="50" x2="320" y2="50" />
      <path class="area" d="M0,78 L0,72 C40,70 60,62 90,60 C130,57 150,44 190,38 C230,32 260,20 320,8 L320,78 Z" />
      <path class="line" d="M0,72 C40,70 60,62 90,60 C130,57 150,44 190,38 C230,32 260,20 320,8" />
      <circle class="dot" cx="320" cy="8" r="3.5" />
    </svg>
    <div class="mock-stat-row">
      <div class="mock-stat"><b><span data-k="rev">0</span><em>%</em></b><span>revenue · 60 days</span></div>
      <div class="mock-stat"><b><span data-k="reach">0</span><em>M+</em></b><span>people reached</span></div>
      <div class="mock-stat"><b><em>₹</em><span data-k="cpa">0</span></b><span>avg. CPA</span></div>
    </div>`;

  const tiles = $$('.ad-grid i', el);
  const line = el.querySelector('.line');
  const area = el.querySelector('.area');
  const dot = el.querySelector('.dot');
  const rev = el.querySelector('[data-k="rev"]');
  const reach = el.querySelector('[data-k="reach"]');
  const cpa = el.querySelector('[data-k="cpa"]');

  const len = line.getTotalLength();
  line.style.strokeDasharray = `${len}`;
  const targets = [rev, reach, cpa];
  const targetVals = [891, 10, 251.24];
  let tl = null;

  function beat(k, animate = true) {
    if (tl) tl.kill();
    const d = animate ? 1 : 0;
    tl = gsap.timeline();

    if (k === 0) {
      // a lean budget: only a handful of groups live, the line is flat
      tiles.forEach((t, i) => {
        const on = i < 9;
        tl.to(t, { opacity: on ? 0.7 : 0, scale: on ? 1 : 0.5, backgroundColor: on ? 'rgba(163,196,241,.22)' : 'rgba(255,255,255,.07)', duration: d ? 0.3 : 0, ease: 'power1.out' }, 0);
        t.classList.remove('is-winner', 'is-test');
      });
      tl.to(line, { strokeDashoffset: len, duration: d ? 0.3 : 0 }, 0);
      tl.to([area, dot], { opacity: 0, duration: d ? 0.3 : 0 }, 0);
      targets.forEach((t, i) => tl.to(t, { textContent: 0, duration: d * 0.4, snap: { textContent: 0.01 }, ease: 'power1.out' }, 0));
    } else {
      // 91 groups tested, winners scale
      tiles.forEach((t, i) => {
        const isWinner = k === 2 && i % 9 === 4;
        const isTest = !isWinner && i < (k === 1 ? 91 : 91);
        t.classList.toggle('is-winner', isWinner);
        t.classList.toggle('is-test', isTest && !isWinner);
        tl.to(
          t,
          {
            opacity: 1,
            scale: 1,
            backgroundColor: isWinner ? '#84afe5' : isTest ? 'rgba(132,175,229,.38)' : 'rgba(255,255,255,.07)',
            duration: d ? 0.32 : 0,
            ease: 'power2.out',
          },
          0.02 + i * 0.008 * d + (k === 2 ? 0.2 * d : 0)
        );
      });
      tl.to(line, { strokeDashoffset: k === 1 ? len * 0.55 : 0, duration: d ? 0.9 : 0, ease: 'power2.inOut' }, k === 1 ? 0.25 * d : 0);
      tl.to(area, { opacity: k === 2 ? 0.9 : 0.35, duration: d ? 0.5 : 0 }, 0);
      tl.to(dot, { opacity: k === 2 ? 1 : 0, duration: d ? 0.3 : 0 }, d * 0.9);
      tl.to(rev, { textContent: k === 2 ? 891 : 420, duration: d ? 0.9 : 0, snap: { textContent: 1 }, ease: 'power2.out' }, 0);
      tl.to(reach, { textContent: k === 2 ? 10 : 4, duration: d ? 0.9 : 0, snap: { textContent: 1 }, ease: 'power2.out' }, 0);
      tl.to(cpa, { textContent: k === 2 ? 251.24 : 420, duration: d ? 0.9 : 0, snap: { textContent: 0.01 }, ease: 'power2.out', onUpdate: function () {} }, 0);
    }
    if (k === 2) {
      // format CPA with two decimals at rest
      tl.call(() => {
        cpa.textContent = '251.24';
        cpa.parentElement.querySelector('em').textContent = '₹';
      });
    }
  }

  return { el, beat };
}

function buildMetavalMock() {
  const el = document.createElement('div');
  el.className = 'mock';
  el.dataset.mock = 'metaval';
  const r = 40;
  const c = 2 * Math.PI * r;
  const rows = [
    ['Industrial valves', '#1'],
    ['Instrument valves', '#1'],
    ['Flow measurement', '#1'],
    ['Instrumentation', '#1'],
    ['Forging', '#1'],
    ['Casting', '#1'],
  ];
  el.innerHTML = `
    <p class="mock-kicker">metaval.com · SEO + 3D models</p>
    <p class="mock-h">120+ product lines, ranked on Google</p>
    <div class="authority">
      <div class="authority-dial">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle class="authority-track" cx="50" cy="50" r="${r}" />
          <circle class="authority-arc" cx="50" cy="50" r="${r}" transform="rotate(-90 50 50)" />
        </svg>
        <div class="authority-val"><div><span data-k="da">5</span><small>domain authority</small></div></div>
      </div>
      <div class="authority-rows">
        ${rows.map(([name, tag]) => `<div class="authority-row"><b>#1</b><span>${name}</span><i>top result</i></div>`).join('')}
      </div>
    </div>
    <div class="mock-stat-row">
      <div class="mock-stat"><b><span data-k="traffic">1</span><em>X</em></b><span>organic traffic</span></div>
      <div class="mock-stat"><b><span data-k="leads">0</span></b><span>contract conversions</span></div>
      <div class="mock-stat"><b><span data-k="lines">0</span><em>+</em></b><span>product lines</span></div>
    </div>`;

  const arc = el.querySelector('.authority-arc');
  const da = el.querySelector('[data-k="da"]');
  const rowEls = $$('.authority-row', el);
  const traffic = el.querySelector('[data-k="traffic"]');
  const leads = el.querySelector('[data-k="leads"]');
  const lines = el.querySelector('[data-k="lines"]');
  arc.style.strokeDasharray = `${c}`;

  let tl = null;

  function beat(k, animate = true) {
    if (tl) tl.kill();
    const d = animate ? 1 : 0;
    tl = gsap.timeline();
    const target = k === 0 ? 5 : k === 1 ? 38 : 61;

    // the dial fills to 61
    const from = clamp(gsap.getProperty(arc, 'strokeDashoffset'), 0, c);
    tl.to(arc, { strokeDashoffset: c * (1 - target / 100), duration: d ? 1.1 : 0, ease: 'power2.inOut' }, 0);
    if (!animate) {
      tl.to(arc, { strokeDashoffset: c * (1 - target / 100), duration: 0 }, 0);
    }
    const proxy = { v: k === 0 ? 5 : k === 1 ? 38 : 61 };
    tl.to(proxy, { v: target, duration: d ? 1.1 : 0, ease: 'power2.inOut', onUpdate: () => (da.textContent = String(Math.round(proxy.v))) }, 0);
    if (!animate) da.textContent = String(target);

    rowEls.forEach((row, i) => {
      const show = k >= 1;
      tl.to(row, { opacity: show ? 1 : 0.25, x: show ? 0 : -10, filter: show ? 'blur(0px)' : 'blur(1px)', duration: d ? 0.4 : 0, ease: 'power2.out' }, (show ? 0.1 + i * 0.07 : 0) * d);
      tl.to(row.querySelector('i'), { opacity: k === 2 ? 1 : 0.4, duration: d ? 0.4 : 0 }, 0);
    });

    tl.to(traffic, { textContent: k === 2 ? 5 : k === 1 ? 2 : 1, duration: d ? 0.8 : 0, snap: { textContent: 1 }, ease: 'power2.out' }, 0);
    tl.to(leads, { textContent: k === 2 ? 231 : k === 1 ? 86 : 0, duration: d ? 0.9 : 0, snap: { textContent: 1 }, ease: 'power2.out' }, 0);
    tl.to(lines, { textContent: k >= 1 ? 120 : 0, duration: d ? 0.8 : 0, snap: { textContent: 1 }, ease: 'power2.out' }, 0);
  }

  return { el, beat };
}

const MOCKS = { kumaon: buildKumaonMock, there: buildThereMock, metaval: buildMetavalMock };

/* ====================================================================== */

export function initCore({ lenis } = {}) {
  const sec = document.getElementById('core-sec');
  const inner = document.getElementById('coreInner');
  const stage = document.getElementById('coreStage');
  const tabsEl = document.getElementById('coreTabs');
  const idxEl = document.getElementById('coreIndex');
  if (!sec || !stage) return;

  const reduced = document.documentElement.classList.contains('reduced');
  const N = coreProjects.length;

  /* ---------------- build slides ---------------- */
  const slides = coreProjects.map((p, i) => {
    const art = document.createElement('article');
    art.className = 'core-slide';
    art.dataset.proj = p.id;
    art.style.zIndex = String(2 + i * 2);
    art.innerHTML = `
      <div class="core-copy">
        <p class="core-kind">${p.kind}</p>
        <h3 class="core-name">${p.name}</h3>
        <p class="core-hook"><em>${p.hook}</em></p>
        <div class="core-beats">
          ${p.beats
            .map(
              (b, k) => `
            <div class="core-beat" data-b="${k}">
              <p class="core-beat-key">${b.key}</p>
              <p class="core-beat-text">${b.text}</p>
            </div>`
            )
            .join('')}
        </div>
        <div class="core-beat-dots" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="core-foot">
          <ul class="core-stack">${p.stack.map((s) => `<li>${s}</li>`).join('')}</ul>
          <a class="pill pill--blue core-link" href="${p.link.href}" target="_blank" rel="noopener">
            <span class="pill-arrow" aria-hidden="true">${ARROW_SVG}</span>
            <span class="pill-label">${p.link.label}</span>
          </a>
        </div>
      </div>
      <div class="core-window">
        <div class="browser" role="img" aria-label="${p.name} product mock">
          <div class="browser-bar">
            <span class="browser-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="browser-url">${p.link.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</span>
          </div>
          <div class="browser-screen"></div>
        </div>
      </div>`;
    stage.appendChild(art);

    const screen = art.querySelector('.browser-screen');
    const mock = MOCKS[p.mock]();
    screen.appendChild(mock.el);
    mock.el.dataset.on = 'true';

    return {
      art,
      mock,
      beats: $$('.core-beat', art),
      dots: $$('.core-beat-dots i', art),
      beat: -1,
      visible: false,
    };
  });

  tabsEl.innerHTML = coreProjects
    .map(
      (p, i) =>
        `<button class="core-tab" type="button" data-i="${i}" aria-label="Go to ${p.name}"><b>${pad2(i + 1)}</b><span>${p.name}</span></button>`
    )
    .join('');
  const tabs = $$('.core-tab', tabsEl);

  /* ---------------- beat / visibility state ---------------- */
  let activeProject = -1;

  function setBeat(i, k, animate) {
    const s = slides[i];
    if (s.beat === k) return;
    s.beat = k;
    s.beats.forEach((b, bi) => {
      if (bi === k) {
        gsap.to(b, { opacity: 1, y: 0, duration: animate ? 0.6 : 0, ease: 'power2.out', overwrite: true });
      } else {
        gsap.to(b, { opacity: 0, y: bi < k ? -16 : 16, duration: animate ? 0.45 : 0, ease: 'power2.inOut', overwrite: true });
      }
    });
    s.dots.forEach((d, di) => d.classList.toggle('is-on', di <= k));
    s.mock.beat(k, animate);
  }

  function showSlide(i, animate) {
    slides.forEach((s, si) => {
      const on = si === i;
      if (on && !s.visible) {
        s.visible = true;
        gsap.set(s.art, { visibility: 'visible' });
        setBeat(i, 0, false);
        gsap.set(s.beats[s.beat], { opacity: 0, y: 16 });
        const play = () => {
          // ensure the current beat is animated in when the project arrives
          if (animate) {
            setBeat(i, -1, false);
            setBeat(i, pendingBeat[i] ?? 0, true);
          }
        };
        if (animate) gsap.delayedCall(0.18, play);
      } else if (!on && s.visible) {
        s.visible = false;
        gsap.set(s.art, { visibility: 'hidden' });
      }
    });
    if (i !== activeProject) {
      activeProject = i;
      idxEl.textContent = pad2(i + 1);
      tabs.forEach((t, ti) => t.classList.toggle('is-on', ti === i));
      gsap.fromTo(idxEl, { y: 8, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out', overwrite: true });
    }
  }

  const pendingBeat = new Array(N).fill(0);

  /* ---------------- click tabs ---------------- */
  let st = null;
  const goProject = (i) => {
    if (reduced || !st) return;
    const len = st.end - st.start;
    const y = st.start + (i === 0 ? 0.001 : (i * SLOT) / (N * SLOT)) * len + (i === 0 ? 0 : -0.18 * window.innerHeight);
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => goProject(i)));

  /* ---------------- reduced-motion static version ---------------- */
  if (reduced) {
    inner.classList.add('core--static');
    slides.forEach((s) => {
      s.visible = true;
      gsap.set(s.art, { visibility: 'visible', position: 'relative', opacity: 1 });
      s.beats.forEach((b, bi) => gsap.set(b, { position: 'static', opacity: 1, y: 0 }));
      s.dots.forEach((d, di) => d.classList.toggle('is-on', di <= 2));
      s.mock.beat(2, false);
    });
    setAnchor('projects', () => sec.getBoundingClientRect().top + window.scrollY);
    return;
  }

  /* ---------------- initial states ---------------- */
  slides.forEach((s, i) => {
    gsap.set(s.art, { visibility: 'hidden', opacity: 0, y: 80, rotateX: 8, transformPerspective: 1400, transformOrigin: '50% 40%' });
    s.beats.forEach((b, bi) => gsap.set(b, { opacity: 0, y: 16, position: 'absolute' }));
    s.mock.beat(0, false);
    s.beat = 0;
  });
  gsap.set(slides[0].art, { visibility: 'visible', opacity: 1, y: 0, rotateX: 0 });
  slides[0].visible = true;
  slides[0].beats.forEach((b, bi) => gsap.set(b, { opacity: bi === 0 ? 1 : 0 }));
  slides[0].dots.forEach((d, di) => d.classList.toggle('is-on', di === 0));
  idxEl.textContent = '01';
  tabs[0].classList.add('is-on');
  activeProject = 0;

  /* ---------------- pinned, scrubbed timeline ---------------- */
  const total = () => Math.round(window.innerHeight * N * SLOT);
  const D = N * SLOT; // 4.5 screens

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: sec,
      start: 'top top',
      end: () => `+=${total()}`,
      pin: true,
      pinSpacing: true,
      scrub: 1,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const t = self.progress * D;
        // which project owns this moment (the incoming one takes over at base - 0.14)
        let i = 0;
        for (let k = 0; k < N; k++) {
          if (t >= k * SLOT - 0.14) i = k;
        }
        i = clamp(i, 0, N - 1);
        if (i !== activeProject) showSlide(i, true);
        // beat of the active project
        const local = t - i * SLOT;
        const k = local >= BEAT_TIMES[1] ? 2 : local >= BEAT_TIMES[0] ? 1 : 0;
        pendingBeat[i] = k;
        if (slides[i].visible && slides[i].beat !== k && !slides[i].entering) {
          if (Math.abs(slides[i].beat - k) === 1 && local > 0) setBeat(i, k, true);
          else if (k < slides[i].beat) setBeat(i, k, true);
        }
      },
    },
  });

  slides.forEach((s, i) => {
    const base = i * SLOT;
    if (i > 0) {
      // the incoming project rises in with a slight 3D tilt
      tl.fromTo(
        s.art,
        { y: 110, opacity: 0, rotateX: 7 },
        { y: 0, opacity: 1, rotateX: 0, duration: 0.3, ease: 'power2.out', immediateRender: false },
        base - 0.28
      );
    }
    // the old one slides up and fades
    tl.to(s.art, { y: -90, opacity: 0, rotateX: -5, duration: 0.3, ease: 'power2.in' }, base + 1.14);
    // visibility switches are handled in onUpdate (showSlide)
  });
  tl.to({}, { duration: 0.06 }, D - 0.06);

  st = tl.scrollTrigger;

  setAnchor('projects', () => st.start);

  slides.forEach((s, i) => {
    if (i === 0) return;
    // make the outgoing slide hidden once fully gone (only affects paint cost)
  });

  return { st };
}
