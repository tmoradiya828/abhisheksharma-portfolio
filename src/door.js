import { gsap, ScrollTrigger, $, $$, clamp, fmt, isMobile } from './lib/util.js';
import { why, about } from './data.js';
import { setAnchor } from './anchors.js';

const CORNER = ['tl', 'tr', 'bl', 'br'];

/**
 * Why me — the door.
 * The blue sheet rises, shrinks into a tall arch, counters count up around it,
 * the leaves swing open and the camera walks through into About. On the way out
 * the doorway narrows again, the leaves close and the closed door fades to dark.
 */
export function initDoor() {
  const sec = document.getElementById('why-sec');
  const whyEl = document.getElementById('whyInner');
  const door = document.getElementById('door');
  const sheet = document.getElementById('whySheet');
  const archBase = document.getElementById('archBase');
  const aboutEl = document.getElementById('about');
  const leaves = $$('.leaf', door);
  const countersWrap = document.getElementById('whyCounters');
  const wiresSvg = document.getElementById('whyWires');
  const hint = document.getElementById('whyHint');
  const dark = document.getElementById('whyDark');
  const reduced = document.documentElement.classList.contains('reduced');
  if (!sec || !door) return;

  /* ---------------- content ---------------- */
  const whyCopyHTML = `
    <p class="label"><span>${why.kicker}</span></p>
    <h3 class="why-title">Growth that<br /><em>earns real results</em></h3>
    <p class="why-sentence">Predictable scaling backed by multi-variant creative testing and <em>intent-led SEO</em>.</p>
    <p class="why-sign script">Abhishek Sharma</p>`;
  $$('[data-why-copy]', door).forEach((el) => {
    el.innerHTML = whyCopyHTML;
  });

  countersWrap.innerHTML = why.counters
    .map(
      (c, i) => `
      <div class="wcounter wcounter--${CORNER[i]}" data-i="${i}">
        <span class="wcounter-num"><span class="wcounter-val">0</span><sup>${c.suffix}</sup></span>
        <span class="wcounter-cap">${c.caption}</span>
      </div>`
    )
    .join('');
  const counters = $$('.wcounter', countersWrap);

  $('#aboutPara').textContent = about.paragraph;
  $('#aboutFacts').innerHTML = about.facts
    .map((f) => `<div><dt>${f.label}</dt><dd>${f.value}</dd></div>`)
    .join('');

  /* ---------------- reduced-motion static version ---------------- */
  if (reduced) {
    // Static layout: the Why-me copy, the four counters and About stack as plain blocks.
    const stat = document.createElement('div');
    stat.className = 'why-copy why-copy--static';
    stat.innerHTML = whyCopyHTML;
    whyEl.insertBefore(stat, whyEl.firstChild);
    whyEl.appendChild(aboutEl);
    aboutEl.classList.add('about--static');
    door.remove();
    if (wiresSvg) wiresSvg.remove();
    if (dark) dark.remove();
    hint.style.display = 'none';
    counters.forEach((c) => (c.style.opacity = 1));
    $$('.wcounter-val', countersWrap).forEach((el, i) => {
      const c = why.counters[i];
      el.textContent = fmt(c.value, c.decimals);
    });
    return;
  }

  /* ---------------- geometry ---------------- */
  const state = {
    W: 0,
    H: 0,
    arch: { x: 0, y: 0, w: 0, h: 0, radius: '0px' },
  };

  function archTarget() {
    const W = whyEl.clientWidth;
    const H = whyEl.clientHeight;
    const mobile = W <= 760;
    const w = mobile ? Math.min(W * 0.8, 400) : clamp(W * 0.345, 360, 560);
    let h = mobile ? Math.min(H * 0.56, w * 1.52) : Math.min(H * 0.7, w * 1.72);
    const x = Math.round((W - w) / 2);
    const y = Math.round((H - h) / 2) - (mobile ? 0 : Math.round(H * 0.012));
    const vr = Math.round(Math.min(h / 2, w * 0.6));
    return { x, y, w: Math.round(w), h: Math.round(h), radius: `${Math.round(w / 2)}px ${Math.round(w / 2)}px 0px 0px / ${vr}px ${vr}px 0px 0px` };
  }

  /* ---------------- wires from the four counters to the arch ---------------- */
  const wires = [];
  function drawWires() {
    if (!wiresSvg) return;
    const W = whyEl.clientWidth;
    const H = whyEl.clientHeight;
    const a = state.arch;
    const base = wiresSvg.getBoundingClientRect();
    wiresSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    wiresSvg.innerHTML = '';
    wires.length = 0;

    const archPts = [
      { x: a.x, y: a.y + a.h * 0.24 }, // left upper
      { x: a.x + a.w, y: a.y + a.h * 0.24 }, // right upper
      { x: a.x, y: a.y + a.h * 0.84 }, // left lower
      { x: a.x + a.w, y: a.y + a.h * 0.84 }, // right lower
    ];

    counters.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const x1 = r.left - base.left + (i % 2 === 0 ? r.width : 0);
      const y1 = r.top - base.top + r.height * 0.5;
      const p = archPts[i];
      const x2 = p.x;
      const y2 = p.y;
      const midX = x1 + (x2 - x1) * 0.5;

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M${x1.toFixed(1)},${y1.toFixed(1)} H${midX.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`);
      wiresSvg.appendChild(path);

      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', x2.toFixed(1));
      dot.setAttribute('cy', y2.toFixed(1));
      dot.setAttribute('r', '3');
      wiresSvg.appendChild(dot);

      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
      dot.style.opacity = '0';
      wires.push({ path, dot, len });
    });
    // apply the reveal state for the current timeline progress
    if (tl) tl.invalidate();
  }

  /* ---------------- timeline ---------------- */
  const q = {
    doorSize: { l: 0, t: 0, w: 0, h: 0 },
    arch: null,
  };
  let tl = null;

  function build() {
    state.W = whyEl.clientWidth;
    state.H = whyEl.clientHeight;
    state.arch = archTarget();
    const W = state.W;
    const H = state.H;
    const a = state.arch;

    if (tl) {
      if (tl.scrollTrigger) tl.scrollTrigger.kill(true);
      tl.kill();
    }

    gsap.set(door, { left: 0, top: 0, width: W, height: H, borderRadius: '0px 0px 0px 0px / 0px 0px 0px 0px', opacity: 1 });
    gsap.set([leaves[0], leaves[1]], { rotateY: 0, opacity: 1, visibility: 'hidden' });
    gsap.set($$('.leaf-face', door), { opacity: 0 });
    gsap.set($$('.leaf-shade', door), { opacity: 0 });
    gsap.set(sheet, { opacity: 1, visibility: 'visible' });
    gsap.set('.why-word', { scale: 1, opacity: 1 });
    gsap.set(counters, { opacity: 0, y: 18 });
    gsap.set(hint, { opacity: 0, y: 10 });
    gsap.set(dark, { opacity: 0 });
    gsap.set(archBase, { opacity: 0 });
    gsap.set(aboutEl, { opacity: 0, y: 30, scale: 0.96 });
    gsap.set(counters, { opacity: 0 });

    drawWires();
    wires.forEach((w) => {
      w.path.style.strokeDashoffset = `${w.len}`;
      w.dot.style.opacity = '0';
    });

    const total = () => (isMobile() ? 4.6 : 5.2) * window.innerHeight;

    tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: sec,
        start: 'top top',
        end: () => `+=${Math.round(total())}`,
        pin: true,
        pinSpacing: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          // keep anchored elements in sync with the scrubbed progress
          whyEl.style.setProperty('--why-p', self.progress.toFixed(4));
        },
      },
    });

    // 0.00 → 0.10: sheet holds, WHY word breathes slightly
    tl.to('.why-word', { scale: 1.06, duration: 0.14, ease: 'sine.inOut' }, 0);

    // 0.08 → 0.28: the sheet shrinks into the tall arch
    tl.to(
      door,
      {
        left: a.x,
        top: a.y,
        width: a.w,
        height: a.h,
        borderRadius: a.radius,
        duration: 0.2,
        ease: 'power2.inOut',
      },
      0.08
    )
      .to('.why-word', { scale: 0.5, opacity: 0, duration: 0.16, ease: 'power1.in' }, 0.09)
      .to(sheet, { opacity: 0, duration: 0.12, ease: 'power1.in' }, 0.11)
      .to([leaves[0], leaves[1]], { visibility: 'visible', duration: 0.001 }, 0.1)
      .to($$('.leaf-face', door), { opacity: 1, duration: 0.13, stagger: 0.01 }, 0.12);

    // 0.26 → 0.42: counters count up, wires draw, hint appears
    counters.forEach((c, i) => {
      const cfg = why.counters[i];
      const at = 0.26 + i * 0.022;
      tl.to(c, { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' }, at);
      const w = wires[i];
      if (w) {
        tl.to(w.path, { strokeDashoffset: 0, duration: 0.11, ease: 'power1.inOut' }, 0.25 + i * 0.02);
        tl.to(w.dot, { opacity: 1, duration: 0.03 }, 0.34 + i * 0.02);
      }
      const valEl = $('.wcounter-val', c);
      const proxy = { v: 0 };
      tl.to(
        proxy,
        {
          v: cfg.value,
          duration: 0.16,
          ease: 'power2.out',
          onUpdate: () => {
            valEl.textContent = fmt(proxy.v, cfg.decimals);
          },
        },
        0.26 + i * 0.02
      );
    });
    tl.to(hint, { opacity: 1, y: 0, duration: 0.06, ease: 'power1.out' }, 0.4);

    // 0.52 → 0.64: doors swing open
    tl.to(hint, { opacity: 0, duration: 0.04 }, 0.5)
      .to(counters, { opacity: 0, y: -14, duration: 0.06, stagger: 0.012, ease: 'power1.in' }, 0.5)
      .to(wires.map((w) => w.dot), { opacity: 0, duration: 0.04 }, 0.5)
      .to(wires.map((w) => w.path), { opacity: 0, duration: 0.05 }, 0.52)
      .to(leaves[0], { rotateY: -104, duration: 0.14, ease: 'power2.inOut' }, 0.52)
      .to(leaves[1], { rotateY: 104, duration: 0.14, ease: 'power2.inOut' }, 0.52)
      .to($$('.leaf-shade', door), { opacity: 0.8, duration: 0.14, ease: 'power1.in' }, 0.52)
      .to(archBase, { opacity: 1, duration: 0.08 }, 0.53)
      .to(aboutEl, { opacity: 1, y: 0, scale: 1, duration: 0.1, ease: 'power2.out' }, 0.56);

    // 0.62 → 0.78: the camera walks through — the doorway grows to full screen
    tl.to(
      door,
      {
        left: 0,
        top: 0,
        width: W,
        height: H,
        borderRadius: '0px 0px 0px 0px / 0px 0px 0px 0px',
        duration: 0.16,
        ease: 'power2.inOut',
      },
      0.62
    )
      .to(leaves[0], { rotateY: -118, duration: 0.16, ease: 'power1.out' }, 0.64)
      .to(leaves[1], { rotateY: 118, duration: 0.16, ease: 'power1.out' }, 0.64)
      .to([leaves[0], leaves[1]], { opacity: 0, duration: 0.08 }, 0.7);

    // 0.78 → 0.90: hold on About (the next arc only bites the very bottom at the end)
    tl.to({}, { duration: 0.12 }, 0.78);

    // 0.90 → 1.00: the exit — doorway narrows, leaves close, door fades into the dark
    tl.to(aboutEl, { opacity: 0, y: 24, duration: 0.05, ease: 'power1.in' }, 0.9)
      .to(
        door,
        {
          left: a.x,
          top: a.y,
          width: a.w,
          height: a.h,
          borderRadius: a.radius,
          duration: 0.06,
          ease: 'power2.inOut',
          immediateRender: false,
        },
        0.905
      )
      .to(archBase, { opacity: 0, duration: 0.03 }, 0.92)
      .to([leaves[0], leaves[1]], { opacity: 1, duration: 0.02 }, 0.915)
      .to(leaves[0], { rotateY: 0, duration: 0.05, ease: 'power2.in' }, 0.92)
      .to(leaves[1], { rotateY: 0, duration: 0.05, ease: 'power2.in' }, 0.92)
      .to($$('.leaf-shade', door), { opacity: 0, duration: 0.05, ease: 'power1.out' }, 0.92)
      .to(door, { opacity: 0, duration: 0.035, ease: 'power1.in' }, 0.965)
      .to(dark, { opacity: 1, duration: 0.04, ease: 'power1.in' }, 0.96);

    // anchors: "About" jumps to the moment the doorway has opened on About
    setAnchor('about', () => {
      const st = tl.scrollTrigger;
      return st.start + (st.end - st.start) * 0.77;
    });

    ScrollTrigger.refresh();
  }

  // The sheet must hide the hero as soon as the section is pinned, and the
  // timeline's `pinSpacing` needs a refresh once fonts / sizes settle.
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      build();
      ScrollTrigger.refresh();
    }, 220);
  });

  build();
}
