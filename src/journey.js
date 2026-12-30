import { gsap, ScrollTrigger, $, $$, clamp, pad2, isMobile } from './lib/util.js';
import { journey } from './data.js';
import { setAnchor } from './anchors.js';

/**
 * Journey — the planning dial. Five phases sit around a 360° circle; the hand
 * sweeps 72° per phase while the white arc fills, the phase number rolls and
 * the matching step (title, where, line) swaps on the right.
 */
export function initJourney() {
  const sec = document.getElementById('journey-sec');
  const stepsEl = document.getElementById('journeySteps');
  const titleEl = document.getElementById('journeyTitle');
  const ticksEl = document.getElementById('dialTicks');
  const labelsEl = document.getElementById('dialLabels');
  const hand = document.getElementById('dialHand');
  const arc = document.getElementById('dialArc');
  const numEl = document.getElementById('dialNum');
  const rail = document.getElementById('journeyRail');
  const indexEl = document.getElementById('journeyIndex');
  if (!sec || !stepsEl) return;

  const reduced = document.documentElement.classList.contains('reduced');
  const M = journey.milestones;
  const P = M.length;
  const STEP_DEG = 360 / P;

  /* ---------------- content ---------------- */
  titleEl.innerHTML = `${journey.title[0]}<em>${journey.title[1]}</em>`;

  stepsEl.innerHTML = M.map(
    (m, i) => `
    <article class="j-step" data-i="${i}">
      <p class="j-step-period">${m.period}</p>
      <h3 class="j-step-title">${m.title}</h3>
      <p class="j-step-where">${m.where}</p>
      <p class="j-step-line">${m.line}</p>
    </article>`
  ).join('');
  const steps = $$('.j-step', stepsEl);

  // quiet phase index on the far right (wide screens only, hidden by CSS below 980px)
  let indexItems = [];
  if (indexEl) {
    indexEl.innerHTML = M.map(
      (m, i) => `<li data-i="${i}"><b>${pad2(i + 1)}</b><span>${m.title}</span></li>`
    ).join('');
    indexItems = $$('li', indexEl);
  }

  /* ---------------- dial geometry ---------------- */
  const CX = 300;
  const CY = 300;
  const pt = (deg, r) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
  };

  // 60 ticks, one major tick per phase boundary
  const TICKS = 60;
  const perPhase = TICKS / P;
  let ticksHTML = '';
  for (let i = 0; i < TICKS; i++) {
    const deg = (i / TICKS) * 360;
    const major = i % perPhase === 0;
    const [x1, y1] = pt(deg, 256);
    const [x2, y2] = pt(deg, major ? 272 : 263);
    ticksHTML += `<line class="dial-tick${major ? ' dial-tick--major' : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" />`;
  }
  ticksEl.innerHTML = ticksHTML;

  labelsEl.innerHTML = M.map((_, i) => {
    const [x, y] = pt((i + 0.5) * STEP_DEG, 285);
    return `<text class="dial-label" data-i="${i}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${pad2(i + 1)}</text>`;
  }).join('');
  const labels = $$('.dial-label', labelsEl);

  numEl.innerHTML = '<span>01</span>';
  const numSpan = numEl.firstElementChild;
  rail.innerHTML = '<i></i>';
  const railFill = rail.firstElementChild;

  const R = 250;
  const LEN = 2 * Math.PI * R;
  arc.style.strokeDasharray = `${LEN.toFixed(2)}`;
  arc.style.strokeDashoffset = `${LEN.toFixed(2)}`;
  gsap.set(hand, { svgOrigin: '300 300', rotation: 0 });
  labels[0].classList.add('is-on');

  /* ---------------- reduced-motion static version ---------------- */
  if (reduced) {
    steps.forEach((s) => {
      s.style.position = 'static';
      s.style.transform = 'none';
      s.style.opacity = '1';
      s.style.visibility = 'visible';
    });
    arc.style.strokeDashoffset = '0';
    gsap.set(hand, { rotation: 0 });
    railFill.style.width = '100%';
    labels.forEach((l) => l.classList.add('is-on'));
    indexItems.forEach((li) => li.classList.add('is-on'));
    setAnchor('journey', () => sec.getBoundingClientRect().top + window.scrollY);
    return;
  }

  /* ---------------- steps / number roll ---------------- */
  gsap.set(steps, { yPercent: -50, y: 28, opacity: 0, visibility: 'visible' });
  gsap.set(steps[0], { opacity: 1, y: 0 });
  let active = 0;

  function setActive(i) {
    if (i === active) return;
    const dir = i > active ? 1 : -1;
    active = i;
    labels.forEach((l, k) => l.classList.toggle('is-on', k === i));
    indexItems.forEach((li, k) => li.classList.toggle('is-on', k === i));
    numSpan.textContent = pad2(i + 1);
    gsap.fromTo(
      numSpan,
      { yPercent: 100 * dir },
      { yPercent: 0, duration: 0.5, ease: 'power3.out', overwrite: true }
    );
    steps.forEach((s, k) => {
      if (k === i) {
        gsap.to(s, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out', overwrite: true });
      } else {
        gsap.to(s, { opacity: 0, y: k < i ? -28 : 28, duration: 0.4, ease: 'power2.inOut', overwrite: true });
      }
    });
  }

  /* ---------------- pinned, scrubbed timeline ---------------- */
  const total = () => Math.round(window.innerHeight * (isMobile() ? 4.4 : 4.8));

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: sec,
      start: 'top top',
      end: () => `+=${total()}`,
      pin: true,
      pinSpacing: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const t = self.progress * P;
        const i = clamp(Math.floor(t + 1e-6), 0, P - 1);
        setActive(i);
      },
    },
  });

  for (let i = 0; i < P; i++) {
    tl.to(hand, { rotation: (i + 1) * STEP_DEG, duration: 0.72, ease: 'power2.inOut' }, i);
    tl.to(arc, { strokeDashoffset: LEN * (1 - (i + 1) / P), duration: 0.72, ease: 'power2.inOut' }, i);
  }
  tl.to(railFill, { width: '100%', duration: P + 0.2, ease: 'none' }, 0);
  tl.to({}, { duration: 0.2 }, P);

  setAnchor('journey', () => tl.scrollTrigger.start);
}
