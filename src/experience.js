import { gsap, clamp, pad2, isMobile } from './lib/util.js';
import { experience } from './data.js';
import { setAnchor } from './anchors.js';

/**
 * Experience — the ten roles from LinkedIn as a pinned ledger. The big role
 * number rolls on the left, the role title and company swap with it, and the
 * ledger on the right lights up row by row while a thin bar fills per role.
 */
export function initExperience() {
  const sec = document.getElementById('exp-sec');
  const ledger = document.getElementById('expLedger');
  const num = document.getElementById('expNum');
  const roleEl = document.getElementById('expRole');
  const whereEl = document.getElementById('expWhere');
  const bar = document.getElementById('expBar');
  const idxEl = document.getElementById('expIndex');
  if (!sec || !ledger || !num) return;

  const reduced = document.documentElement.classList.contains('reduced');
  const R = experience.roles;
  const P = R.length;

  /* ---------------- ledger rows ---------------- */
  ledger.innerHTML = R.map(
    (r, i) => `
      <li class="exp-row">
        <span class="exp-row-no">${pad2(i + 1)}</span>
        <span class="exp-row-role">${r.title}</span>
        <span class="exp-row-co">
          <span class="exp-row-name">${r.company}</span>
          <span class="exp-row-when${r.now ? ' is-now' : ''}">${r.period}</span>
        </span>
      </li>`
  ).join('');
  const rows = Array.from(ledger.querySelectorAll('.exp-row'));

  num.innerHTML = '<span>01</span>';
  const numSpan = num.firstElementChild;

  function paintText(i) {
    const r = R[i];
    roleEl.textContent = r.title;
    whereEl.innerHTML = `<span>${r.company}</span><span class="exp-where-sep" aria-hidden="true">·</span><span>${r.period}</span>`;
    idxEl.textContent = pad2(i + 1);
  }
  paintText(0);

  /* ---------------- reduced-motion static version ---------------- */
  if (reduced) {
    rows.forEach((row) => row.classList.add('is-on'));
    bar.style.transform = 'scaleX(1)';
    setAnchor('experience', () => sec.getBoundingClientRect().top + window.scrollY);
    return;
  }

  // the active row (blue title, tick on the left) is class-driven so it stays
  // correct in both scroll directions; opacity comes from the scrubbed tweens
  let active = 0;
  rows[0].classList.add('is-new');

  /* ---------------- left column: roll + swap ---------------- */
  function show(i, dir) {
    if (i === active) return;
    active = i;
    rows.forEach((row, k) => row.classList.toggle('is-new', k === i));
    paintText(i);
    numSpan.textContent = pad2(i + 1);
    gsap.fromTo(
      numSpan,
      { yPercent: 100 * dir },
      { yPercent: 0, duration: 0.45, ease: 'power3.out', overwrite: true }
    );
    gsap.fromTo(
      [roleEl, whereEl],
      { y: 14 * dir, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power2.out', overwrite: true }
    );
  }

  /* ---------------- timeline ---------------- */
  // Timeline seconds. The next section's arc starts rising over this pin at
  // progress (d - 1) / d, so the ten roles are compressed to finish before it:
  // the last bar closes at 4.9 s, the arc shows up at 5.4 s (desktop) / 5.0 s.
  const STEP = 0.5; // seconds per role
  const BAR = 0.4;
  const ROW_FADE = 0.25;
  const TOTAL = 6.4;

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: sec,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * (isMobile() ? 6.0 : TOTAL))}`,
      pin: true,
      pinSpacing: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const time = self.progress * tl.duration();
        const i = clamp(Math.floor(time / STEP + 1e-6), 0, P - 1);
        show(i, i >= active ? 1 : -1);
      },
    },
  });

  rows.forEach((row, k) => {
    const at = k * STEP;
    // the first role is already on at the pin start; the rest fade in
    if (k === 0) tl.set(row, { opacity: 1 }, 0);
    else tl.to(row, { opacity: 1, duration: ROW_FADE, ease: 'power2.out' }, at);
    tl.set(bar, { scaleX: 0, transformOrigin: 'left center' }, at);
    tl.to(bar, { scaleX: 1, duration: BAR, ease: 'power1.inOut' }, at);
  });
  tl.to({}, { duration: 0.05 }, TOTAL);

  setAnchor('experience', () => tl.scrollTrigger.start);
}
