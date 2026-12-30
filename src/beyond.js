import { gsap, $, $$ } from './lib/util.js';
import { beyond } from './data.js';
import { setAnchor } from './anchors.js';

/**
 * Beyond the résumé — the rest of the LinkedIn profile: the article, then
 * volunteering, education and languages as cards. The cards are injected from
 * data and rise in with a stagger as the section arrives (no pin).
 */
export function initBeyond() {
  const sec = document.getElementById('beyond-sec');
  const cardsEl = document.getElementById('beyondCards');
  if (!sec || !cardsEl) return;

  cardsEl.innerHTML = beyond.cards
    .map(
      (c) => `
      <article class="beyond-card" data-beyond>
        <p class="beyond-kicker mono">${c.kicker}</p>
        ${c.items
          .map(
            (it) => `
          <div class="beyond-item">
            <h3 class="beyond-h">${it.title}</h3>
            ${it.line ? `<p class="beyond-line">${it.line}</p>` : ''}
            ${it.meta ? `<p class="beyond-meta mono">${it.meta}</p>` : ''}
          </div>`
          )
          .join('')}
      </article>`
    )
    .join('');

  const reduced = document.documentElement.classList.contains('reduced');
  setAnchor('beyond', () => sec.getBoundingClientRect().top + window.scrollY);
  if (reduced) return;

  const items = $$('[data-beyond]', sec);
  gsap.set(items, { opacity: 0, y: 36 });
  gsap.to(items, {
    opacity: 1,
    y: 0,
    duration: 0.9,
    stagger: 0.12,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: sec,
      start: 'top 62%',
      toggleActions: 'play none none reverse',
    },
  });
}
