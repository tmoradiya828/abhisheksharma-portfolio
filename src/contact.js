import { $ } from './lib/util.js';
import { profile } from './data.js';
import { setAnchor } from './anchors.js';

let toastTimer = 0;

/** Small pill at the bottom of the screen: "Email copied", etc. */
export function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
}

const MAIL_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 7.5 12 13l7.5-5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/**
 * Contact — email pill (only when a real address is set in data.js), links
 * (GitHub / LinkedIn / résumé, each hidden until a real URL exists), the
 * visitor's live local clock and the footer.
 */
export function initContact() {
  const pill = document.getElementById('contactPill');
  const linksEl = document.getElementById('contactLinks');
  const clock = document.getElementById('localTime');
  const yearEl = document.getElementById('footerYear');
  const sec = document.getElementById('contact-sec');
  if (!pill || !linksEl) return;

  const { email, github, linkedin, resume } = profile;

  /* ---------------- email pill ---------------- */
  if (email) {
    pill.innerHTML = `
      <a class="contact-mail" href="mailto:${email}">
        <span class="contact-mail-label">${email}</span>
        <span class="contact-mail-icon" aria-hidden="true">${MAIL_ICON}</span>
      </a>
      <button class="contact-copy" type="button">Copy</button>`;
    const btn = pill.querySelector('.contact-copy');
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        toast('Email copied');
      } catch (err) {
        toast('Could not copy — select the address instead');
      }
    });
  }

  /* ---------------- links ---------------- */
  const links = [];
  if (github) links.push({ label: 'GitHub', href: github, ext: true });
  if (linkedin) links.push({ label: 'LinkedIn', href: linkedin, ext: true });
  if (resume) links.push({ label: 'Résumé · PDF', href: resume, ext: true });

  linksEl.innerHTML = links
    .map(
      (l) =>
        `<a href="${l.href}"${l.ext ? ' target="_blank" rel="noopener"' : ''}>${l.label} <span aria-hidden="true">↗</span></a>`
    )
    .join('');

  /* ---------------- live local clock ---------------- */
  if (clock) {
    const fmtTime = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const tick = () => {
      clock.textContent = fmtTime.format(new Date());
    };
    tick();
    setInterval(tick, 1000);
  }
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  if (sec) setAnchor('contact', () => sec.getBoundingClientRect().top + window.scrollY);
}
