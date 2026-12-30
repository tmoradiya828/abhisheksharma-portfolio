import { gsap, ScrollTrigger, $, $$, clamp, pad2, isMobile } from './lib/util.js';
import { films } from './data.js';
import { setAnchor } from './anchors.js';

/**
 * Work — the studio. Films travel along a curved reel: each one enters from
 * the right bent away from the camera, straightens in the centre, then curves
 * away to the left. Each film is mirrored on the glossy floor.
 */
export function initWork({ lenis } = {}) {
  const sec = document.getElementById('work-sec');
  const reel = document.getElementById('reel');
  const studio = document.getElementById('studio');
  if (!sec || !reel) return null;

  const N = films.length;
  const reduced = document.documentElement.classList.contains('reduced');
  const supportsReflect = CSS.supports && CSS.supports('-webkit-box-reflect', 'below 1px');
  const mobile = isMobile();

  /* ---------------- build DOM ---------------- */
  const filmEls = [];
  const videos = [];
  const mirrors = [];
  const mirrorVideos = [];

  films.forEach((f, i) => {
    const n = pad2(i + 1);
    const fig = document.createElement('figure');
    fig.className = 'film';
    fig.dataset.i = String(i);
    fig.innerHTML = `
      <video muted loop playsinline preload="metadata" poster="/media/film-${n}.webp" tabindex="-1" aria-hidden="true"
        src="/media/film-${n}${mobile ? '-m' : ''}.mp4"></video>
      <span class="film-badge">${n} · ${f.title}</span>`;
    reel.appendChild(fig);
    filmEls.push(fig);
    const v = fig.querySelector('video');
    videos.push(v);

    if (!supportsReflect) {
      const m = document.createElement('div');
      m.className = 'film-mirror';
      m.setAttribute('aria-hidden', 'true');
      m.innerHTML = `<video muted loop playsinline preload="none" tabindex="-1" src="/media/film-${n}${mobile ? '-m' : ''}.mp4"></video>`;
      reel.appendChild(m);
      mirrors.push(m);
      mirrorVideos.push(m.querySelector('video'));
    }
  });

  if (supportsReflect) {
    filmEls.forEach((el) => el.classList.add('has-reflect'));
  }

  const idxEl = document.getElementById('studioIndex');
  const kindEl = document.getElementById('studioKind');
  const titleEl = document.getElementById('studioTitle');
  const lineEl = document.getElementById('studioLine');
  const dotsEl = document.getElementById('studioDots');
  const watchBtn = document.getElementById('studioWatch');
  dotsEl.innerHTML = films.map(() => '<i></i>').join('');
  const dots = $$('i', dotsEl);

  const setText = (i, animate = true) => {
    const f = films[i];
    kindEl.textContent = f.kind;
    titleEl.innerHTML = `<span>${f.title}</span>`;
    lineEl.textContent = f.line;
    idxEl.textContent = pad2(i + 1);
    dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
    if (animate) {
      gsap.fromTo(titleEl.firstElementChild, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out' });
      gsap.fromTo([kindEl, lineEl], { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'power2.out', overwrite: true });
    }
  };

  /* ---------------- lightbox ---------------- */
  const lightbox = document.getElementById('lightbox');
  const lbVideo = document.getElementById('lightboxVideo');
  const lbKind = document.getElementById('lightboxKind');
  const lbTitle = document.getElementById('lightboxTitle');
  const lbLine = document.getElementById('lightboxLine');
  let lbOpen = false;
  let activeIndex = 0;

  function openLightbox(i) {
    const f = films[i];
    activeIndex = i;
    lbKind.textContent = f.kind;
    lbTitle.textContent = f.title;
    lbLine.textContent = f.line;
    lbVideo.src = `/media/film-${pad2(i + 1)}.mp4`;
    lbVideo.poster = `/media/film-${pad2(i + 1)}.webp`;
    lightbox.hidden = false;
    lbOpen = true;
    if (lenis) lenis.stop();
    gsap.to(lightbox, { opacity: 1, duration: 0.35, ease: 'power2.out' });
    const p = lbVideo.play();
    if (p && p.catch) p.catch(() => {});
    document.addEventListener('keydown', onLbKey);
    document.getElementById('lightboxClose').focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lbOpen) return;
    lbOpen = false;
    lbVideo.pause();
    document.removeEventListener('keydown', onLbKey);
    gsap.to(lightbox, {
      opacity: 0,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        lightbox.hidden = true;
        lbVideo.removeAttribute('src');
        lbVideo.load();
        if (lenis) lenis.start();
        if (watchBtn) watchBtn.focus({ preventScroll: true });
      },
    });
  }

  function onLbKey(e) {
    if (e.key === 'Escape') closeLightbox();
  }

  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  watchBtn.addEventListener('click', () => openLightbox(activeIndex));
  filmEls.forEach((el, i) =>
    el.addEventListener('click', () => {
      if (i === activeIndex) openLightbox(i);
    })
  );

  /* ---------------- reel layout ---------------- */
  const view = { W: 0, H: 0, filmW: 0, gapScale: 1.32 };

  function measure() {
    view.W = studio.clientWidth;
    view.H = studio.clientHeight;
    view.filmW = filmEls[0].offsetWidth || Math.min(view.W * 0.56, 1000);
  }

  function applyReel(p, animateIndex = true) {
    // p runs from -0.5 → N - 0.5 : film i rests at p = i
    const step = Math.max(view.filmW * view.gapScale, view.W * 0.68);
    for (let i = 0; i < N; i++) {
      const u = i - p; // 0 when centred; >0 right, <0 left
      const el = filmEls[i];
      const au = Math.abs(u);
      const visible = au < 1.4;
      el.style.visibility = visible ? 'visible' : 'hidden';

      if (visible) {
        const x = u * step;
        const clampU = clamp(u, -1.05, 1.05);
        const ry = clampU * 46;
        const z = -Math.min(au, 1.1) * Math.min(view.W * 0.34, 460);
        const s = 1 - Math.min(au, 1) * 0.1;
        const op = 1 - clamp((au - 0.62) / 0.62, 0, 1);
        const bright = 1 - Math.min(au, 1) * 0.42;
        el.style.transform = `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
        el.style.filter = `brightness(${bright.toFixed(3)})`;
        el.style.zIndex = String(100 - Math.round(au * 50));
        el.style.pointerEvents = au < 0.45 ? 'auto' : 'none';

        if (mirrors[i]) {
          const m = mirrors[i];
          m.style.visibility = 'visible';
          const my = view.filmW * 9 / 16;
          m.style.transform = `translate3d(${x.toFixed(1)}px, ${(-Math.min(au, 1.1) * Math.min(view.W * 0.34, 460)).toFixed(1)}px, 0) rotateY(${(-ry).toFixed(2)}deg) scale(${s.toFixed(3)}) scaleY(-1) translateY(${(-my).toFixed(1)}px)`;
          m.style.opacity = (op * 0.4).toFixed(3);
        }
      } else if (mirrors[i]) {
        mirrors[i].style.visibility = 'hidden';
      }

      // play only the films that are near the centre
      const v = videos[i];
      const wantPlay = visible && au < 1.25;
      if (wantPlay && v.paused && !lbOpen && sectionVisible) {
        const pr = v.play();
        if (pr && pr.catch) pr.catch(() => {});
      } else if (!wantPlay && !v.paused) {
        v.pause();
      }
      if (mirrorVideos[i]) {
        if (wantPlay && mirrorVideos[i].paused && !lbOpen && sectionVisible) {
          const pr = mirrorVideos[i].play();
          if (pr && pr.catch) pr.catch(() => {});
        } else if (!wantPlay && !mirrorVideos[i].paused) {
          mirrorVideos[i].pause();
        }
      }
    }

    const idx = clamp(Math.round(p), 0, N - 1);
    if (idx !== activeIndex || !animateIndex) {
      activeIndex = idx;
      setText(idx, animateIndex);
    }
  }

  let sectionVisible = false;

  /* ---------------- reduced-motion static version ---------------- */
  if (reduced) {
    measure();
    gsap.set(filmEls[0], { visibility: 'visible', opacity: 1 });
    filmEls[0].style.transform = 'none';
    filmEls[0].classList.add('has-reflect');
    if (mirrors[0]) mirrors[0].style.visibility = 'hidden';
    setText(0, false);
    dots.forEach((d, k) => d.classList.toggle('is-on', k === 0));
    setAnchor('work', () => sec.getBoundingClientRect().top + window.scrollY);
    return { destroy() {} };
  }

  measure();
  applyReel(-0.5, false);
  setText(0, false);

  const total = () => Math.round(window.innerHeight * (isMobile() ? 7 : 7.6));

  const st = ScrollTrigger.create({
    trigger: sec,
    start: 'top top',
    end: () => `+=${total()}`,
    pin: true,
    pinSpacing: true,
    scrub: 0.8,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      const p = -0.5 + self.progress * N;
      applyReel(p, true);
    },
    onToggle: (self) => {
      sectionVisible = self.isActive;
      if (!self.isActive) videos.forEach((v) => !v.paused && v.pause());
    },
  });

  setAnchor('work', () => st.start);

  // refresh fade when (re)entering the pin
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 70%',
    end: 'top top',
    onEnter: () => {
      sectionVisible = true;
    },
  });

  window.addEventListener('resize', () => {
    measure();
    const self = st;
    applyReel(-0.5 + self.progress * N, false);
  });

  return { st };
}
