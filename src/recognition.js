import { gsap, ScrollTrigger, $, $$, clamp, fmt, pad2, isMobile } from './lib/util.js';
import { recognition } from './data.js';
import { setAnchor } from './anchors.js';

/**
 * Recognition — six achievements roll and count up on the left while the
 * register on the right fills in row by row. The register has two tabs:
 * Certifications (default, 10) and Engagements (8).
 */
export function initRecognition() {
  const sec = document.getElementById('recog-sec');
  const num = document.getElementById('recogNum');
  const caption = document.getElementById('recogCaption');
  const sub = document.getElementById('recogSub');
  const bar = document.getElementById('recogBar');
  const idxEl = document.getElementById('recogIndex');
  const register = document.getElementById('recogRegister');
  const certsList = document.getElementById('recogCerts');
  const regCount = document.getElementById('recogRegCount');
  if (!sec || !num) return;

  const reduced = document.documentElement.classList.contains('reduced');
  const A = recognition.achievements;
  const P = A.length;

  /* ---------------- register rows ---------------- */
  const regs = {
    certs: { list: certsList, data: recognition.certifications },
    engagements: { list: register, data: recognition.register },
  };
  const rowHTML = (r, i) => `
      <li class="recog-row">
        <span class="recog-row-no">${pad2(i + 1)}</span>
        <span class="recog-row-name">${r.name}</span>
        <span class="recog-row-issuer">${r.issuer}</span>
      </li>`;
  Object.keys(regs).forEach((key) => {
    const g = regs[key];
    if (!g.list) return;
    g.list.innerHTML = g.data.map(rowHTML).join('');
    g.rows = $$('.recog-row', g.list);
  });
  const groups = Object.values(regs).filter((g) => g.list);
  const tabs = $$('.recog-tab');
  let activeKey = 'certs';

  // rows actually on screen for a list (phones hide rows 7+ via CSS)
  const visibleRows = (g) => g.rows.filter((r) => getComputedStyle(r).display !== 'none');

  // Timeline seconds. The next section's arc starts rising over this pin at
  // progress (d - 1) / d (≈0.81 on mobile, 0.83 on desktop), so the whole
  // sequence is compressed into a shorter span and padded out to TOTAL: the
  // last count and the final register row land before the arc shows up.
  const STEP = 0.8; // seconds per achievement
  const BAR = 0.68;
  const ROW_START = 0.3;
  const ROW_END = 4.1;
  const TOTAL = 5.4;
  const MAX_ROWS = Math.max(...groups.map((g) => g.rows.length), 1);
  const rowAt = (k) => ROW_START + (MAX_ROWS === 1 ? 0 : (k * (ROW_END - ROW_START)) / (MAX_ROWS - 1));
  const countAt = (time, vis) => {
    let c = 0;
    for (let k = 0; k < vis.length; k++) if (time >= rowAt(k)) c = k + 1;
    return c;
  };

  const textFor = (a, v) => `${a.prefix}${fmt(v, a.decimals)}${a.suffix}`;

  function paintStatic(i, value) {
    const a = A[i];
    num.textContent = textFor(a, value);
    caption.textContent = a.caption;
    sub.textContent = a.sub;
    idxEl.textContent = pad2(i + 1);
  }

  paintStatic(0, 0);

  /* ---------------- register count + tabs ---------------- */
  let shownCount = -1;
  let shownGroup = null;
  function applyCount(count, g, force = false) {
    if (!force && count === shownCount && g === shownGroup) return;
    shownCount = count;
    shownGroup = g;
    const vis = visibleRows(g);
    g.rows.forEach((r) => r.classList.remove('is-new'));
    if (count > 0 && vis[count - 1]) vis[count - 1].classList.add('is-new');
    regCount.innerHTML = `<b>${count}</b> / ${vis.length}`;
  }

  // paint the first `count` rows of a group as revealed and hide the rest
  function paintRows(g, count) {
    g.rows.forEach((r, k) => {
      const on = k < count;
      r.style.opacity = on ? '1' : '0';
      r.style.transform = on ? 'none' : 'translateY(22px)';
    });
  }

  let curTime = 0;

  function setTab(key) {
    if (key === activeKey || !regs[key] || !regs[key].list) return;
    activeKey = key;
    tabs.forEach((b) => {
      const on = b.dataset.reg === key;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    groups.forEach((g) => g.list.classList.toggle('is-off', regs[key] !== g));
    const g = regs[key];
    const vis = visibleRows(g);
    const count = reduced ? vis.length : countAt(curTime, vis);
    paintRows(g, count);
    applyCount(count, g, true);
  }
  tabs.forEach((b) => b.addEventListener('click', () => setTab(b.dataset.reg)));

  /* ---------------- reduced-motion static version ---------------- */
  if (reduced) {
    paintStatic(0, A[0].value);
    bar.style.transform = 'scaleX(1)';
    groups.forEach((g) => {
      g.rows.forEach((r) => {
        r.style.opacity = '1';
      });
    });
    const g = regs[activeKey];
    applyCount(visibleRows(g).length, g, true);
    setAnchor('recognition', () => sec.getBoundingClientRect().top + window.scrollY);
    return;
  }

  /* ---------------- left: roll + count-up ---------------- */
  let active = 0;
  let countTween = null;

  function countUp(i) {
    const a = A[i];
    const proxy = { v: 0 };
    if (countTween) countTween.kill();
    countTween = gsap.to(proxy, {
      v: a.value,
      duration: 1.05,
      ease: 'power2.out',
      onUpdate: () => {
        num.textContent = textFor(a, proxy.v);
      },
      onComplete: () => {
        num.textContent = textFor(a, a.value);
      },
    });
  }

  function show(i, animate = true) {
    if (i === active) return;
    active = i;
    const a = A[i];
    if (animate) {
      num.textContent = textFor(a, 0);
      gsap.fromTo(
        num,
        { yPercent: 58, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.55, ease: 'power3.out', overwrite: true }
      );
      gsap.fromTo(
        [caption, sub],
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out', overwrite: true }
      );
      countUp(i);
    }
    caption.textContent = a.caption;
    sub.textContent = a.sub;
    idxEl.textContent = pad2(i + 1);
  }

  /* ---------------- timeline ---------------- */
  const durations = () => (isMobile() ? 5.4 : 6.0);

  let tl = null;

  tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: sec,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * durations())}`,
      pin: true,
      pinSpacing: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onToggle: (self) => {
        // first arrival: roll in the opening number and start its count
        if (self.isActive && shownCount >= 0 && !tl._started) {
          tl._started = true;
          gsap.fromTo(
            num,
            { yPercent: 45, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out', overwrite: true }
          );
          countUp(0);
        }
      },
      onUpdate: (self) => {
        const time = self.progress * tl.duration();
        curTime = time;
        const i = clamp(Math.floor(time / STEP + 1e-6), 0, P - 1);
        show(i);
        const g = regs[activeKey];
        applyCount(countAt(time, visibleRows(g)), g);
      },
    },
  });

  // progress bar for each achievement
  for (let i = 0; i < P; i++) {
    const at = i * STEP;
    tl.set(bar, { scaleX: 0, transformOrigin: 'left center' }, at);
    tl.to(bar, { scaleX: 1, duration: BAR, ease: 'power1.inOut' }, at);
  }
  // register rows (both tabs — only the active list is displayed)
  groups.forEach((g) => {
    g.rows.forEach((row, k) => {
      tl.fromTo(
        row,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false },
        rowAt(k)
      );
    });
  });
  tl.to({}, { duration: 0.05 }, TOTAL);

  // the register is built before this pin; show the opening state of the count
  applyCount(0, regs[activeKey], true);

  setAnchor('recognition', () => tl.scrollTrigger.start);
}
