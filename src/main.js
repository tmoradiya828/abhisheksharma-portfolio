import '@fontsource-variable/newsreader/wght.css';
import '@fontsource-variable/newsreader/wght-italic.css';
import '@fontsource-variable/inter-tight/wght.css';
import '@fontsource/space-mono/400.css';
import '@fontsource/mrs-saint-delafield/400.css';
import './style.css';

import Lenis from 'lenis';
import { gsap, ScrollTrigger, $, $$, isReduced } from './lib/util.js';

import { initHeroRing } from './hero-ring.js';
import { initDoor } from './door.js';
import { initWork } from './work.js';
import { initCore } from './core.js';
import { initSkills } from './skills.js';
import { initJourney } from './journey.js';
import { initExperience } from './experience.js';
import { initRecognition } from './recognition.js';
import { initBeyond } from './beyond.js';
import { initContact } from './contact.js';
import { getAnchor } from './anchors.js';

/* ------------------------------------------------------------------ */
/*  Reduced motion: ?reduced / #reduced or the OS preference           */
/* ------------------------------------------------------------------ */

const reduced = isReduced();
if (reduced) document.documentElement.classList.add('reduced');

/* ------------------------------------------------------------------ */
/*  Portrait swap-in: /media/portrait.webp — until it exists the       */
/*  placeholder is shown instead of a broken image                     */
/* ------------------------------------------------------------------ */

function initPortraits() {
  $$('[data-portrait]').forEach((wrap) => {
    const img = wrap.querySelector('img');
    if (!img) return;
    const miss = () => wrap.classList.add('is-missing');
    img.addEventListener('error', miss);
    if (img.complete && img.naturalWidth === 0) miss();
  });
}

/* ------------------------------------------------------------------ */
/*  Hero intro                                                         */
/* ------------------------------------------------------------------ */

function initHeroIntro() {
  document.body.classList.add('is-ready');

  if (reduced) {
    gsap.set('.reveal-fade', { opacity: 1, y: 0 });
    gsap.set('.mask-in', { yPercent: 0, y: 0 });
    return;
  }

  gsap.set('.hero-hi', { opacity: 0, y: 22 });
  gsap.set('.mask-in', { yPercent: 112, y: 0 });
  gsap.set('.hero-cta', { opacity: 0, y: 22 });
  gsap.set('.hero-quote', { opacity: 0, y: 22 });
  gsap.set('.hero-cue', { opacity: 0, y: 14 });

  const intro = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.1 });
  intro
    .to('.hero-hi', { opacity: 1, y: 0, duration: 0.7 }, 0.05)
    .to('.mask-in', { yPercent: 0, duration: 1.15, stagger: 0.1, ease: 'power4.out' }, 0.15)
    .to('.hero-cta', { opacity: 1, y: 0, duration: 0.7 }, 0.75)
    .to('.hero-quote', { opacity: 1, y: 0, duration: 0.8 }, 0.9)
    .to('.hero-cue', { opacity: 1, y: 0, duration: 0.9 }, 1.15);
}

/* ------------------------------------------------------------------ */
/*  Smooth scrolling (Lenis) + GSAP ticker                             */
/* ------------------------------------------------------------------ */

let lenis = null;
if (!reduced) {
  lenis = new Lenis({
    lerp: 0.09,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ------------------------------------------------------------------ */
/*  Top bar: solid once scrolled, active menu link                     */
/* ------------------------------------------------------------------ */

const topbar = $('#topbar');
const menuLinks = $$('.menu a[data-go]');

function onScrollState() {
  const y = window.scrollY || window.pageYOffset || 0;
  if (topbar) topbar.classList.toggle('is-solid', y > 40);

  let current = null;
  menuLinks.forEach((link) => {
    const at = getAnchor(link.dataset.go);
    if (at != null && y + window.innerHeight * 0.35 >= at) current = link.dataset.go;
  });
  menuLinks.forEach((link) => link.classList.toggle('is-active', link.dataset.go === current));
}

/* ------------------------------------------------------------------ */
/*  Menu / pill / wordmark jumps                                       */
/* ------------------------------------------------------------------ */

function scrollToY(y) {
  if (lenis) {
    lenis.scrollTo(y, { duration: 1.7, easing: (t) => 1 - Math.pow(1 - t, 4) });
  } else {
    window.scrollTo({ top: y, behavior: 'auto' });
  }
}

document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-go]');
  if (!trigger) return;
  e.preventDefault();
  const name = trigger.dataset.go;
  if (name === 'top') {
    scrollToY(0);
    return;
  }
  let y = getAnchor(name);
  if (y == null) {
    const el = document.getElementById(name) || document.getElementById(`${name}-sec`);
    if (el) y = el.getBoundingClientRect().top + window.scrollY;
  }
  if (y != null) scrollToY(y);
});

if (lenis) {
  lenis.on('scroll', onScrollState);
} else {
  window.addEventListener('scroll', onScrollState, { passive: true });
}

/* ------------------------------------------------------------------ */
/*  Curved-rise transition: the outgoing section sinks and darkens as  */
/*  the next section's arc rises over it                               */
/* ------------------------------------------------------------------ */

function initSinks() {
  if (reduced) return;
  const pairs = [
    ['#heroSink', '.rise--why .curve'],
    ['#whyInner', '.rise--work'],
    ['#studio', '.rise--core'],
    ['#coreInner', '.rise--skills'],
    ['#skillsInner', '.rise--journey'],
    ['#journeyInner', '.rise--exp'],
    ['#expInner', '.rise--recog'],
    ['#recogInner', '.rise--beyond'],
    ['#beyondStage', '.rise--contact'],
  ];
  pairs.forEach(([prevSel, nextSel]) => {
    const prev = $(prevSel);
    const next = $(nextSel);
    if (!prev || !next) return;
    gsap.fromTo(
      prev,
      { scale: 1, filter: 'brightness(1)' },
      {
        scale: 0.92,
        filter: 'brightness(0.55)',
        ease: 'none',
        scrollTrigger: {
          trigger: next,
          start: 'top bottom',
          end: 'top top',
          scrub: true,
        },
      }
    );
  });
}

/* ------------------------------------------------------------------ */
/*  Boot                                                               */
/* ------------------------------------------------------------------ */

initPortraits();
initHeroIntro();
initHeroRing();
initDoor();
initWork({ lenis });
initCore({ lenis });
initSkills();
initJourney();
initExperience();
initRecognition();
initBeyond();
initContact();
initSinks();

ScrollTrigger.refresh();
onScrollState();

if (import.meta.env.DEV) {
  // Dev-only hook used by the scroll-test scripts.
  window.__ab = { ScrollTrigger, getAnchor, lenis };
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
window.addEventListener('load', () => ScrollTrigger.refresh());
