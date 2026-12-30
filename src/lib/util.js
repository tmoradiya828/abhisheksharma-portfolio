import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export const mqMobile = window.matchMedia('(max-width: 760px)');
export const isMobile = () => mqMobile.matches;

export const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

/**
 * "Reduced" is true when the OS asks for reduced motion or the page was opened
 * with ?reduced / #reduced (handy for testing the static version).
 */
export function isReduced() {
  if (reducedQuery.matches) return true;
  if (document.documentElement.classList.contains('reduced')) return true;
  return /(\?|&)reduced(=|&|$)/.test(window.location.search);
}

/** Number formatting: rounds to `decimals` and adds thousands separators. */
export function fmt(value, decimals = 0) {
  return Number(value).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/** Small helper: pads a 1-based number to two digits. */
export const pad2 = (n) => String(n).padStart(2, '0');

/** Returns the leaf elements' midpoint helpers */
export const vw = () => window.innerWidth / 100;
export const vh = () => window.innerHeight / 100;

/** Inner height that matches the CSS `100svh` behaviour (URL bar safe). */
export function stableVH() {
  return window.innerHeight;
}

/** Render a simple arrow icon (right arrow) */
export const ARROW_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
