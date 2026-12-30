import { gsap, ScrollTrigger, $, $$, clamp, isMobile } from './lib/util.js';
import { skillGroups } from './data.js';
import { setAnchor } from './anchors.js';

/**
 * Skills — glossy balls with a real (small) physics solver:
 * gravity, wall + floor bounce, circle-to-circle collision with 6 iterations,
 * fixed 60 Hz steps. The cursor pushes balls aside; any ball can be dragged and
 * thrown with mouse or finger. Physics runs only while the section is on screen.
 */
export function initSkills() {
  const sec = document.getElementById('skills-sec');
  const field = document.getElementById('skillsField');
  const legend = document.getElementById('skillsLegend');
  if (!sec || !field) return;

  const reduced = document.documentElement.classList.contains('reduced');

  /* ---------------- legend ---------------- */
  legend.innerHTML = Object.entries(skillGroups)
    .map(([tone, g]) => `<li data-tone="${tone}"><i></i>${g.label}</li>`)
    .join('');

  /* ---------------- balls ---------------- */
  const items = [];
  const tones = Object.keys(skillGroups); // black, blue, white
  const maxLen = Math.max(...tones.flatMap((t) => skillGroups[t].items.map((s) => s.length)));
  for (let k = 0; k < 6; k++) {
    tones.forEach((tone) => {
      const name = skillGroups[tone].items[k];
      if (name) items.push({ name, tone });
    });
  }

  const STAGGER = [0.42, 0.36, 0.28, 0.2, 0.14, 0.1, 0.06, 0.03, 0];
  const state = {
    W: 0,
    H: 0,
    scale: 1,
    balls: [],
    running: false,
    started: false,
    dropQueued: true,
    acc: 0,
    last: 0,
    ticker: null,
  };

  const pointer = { x: -9999, y: -9999, px: -9999, py: -9999, vx: 0, vy: 0, active: false, r: 64 };
  const drag = { ball: null, id: null, lastX: 0, lastY: 0, t: 0, hist: [] };

  function measure(factor = 1) {
    state.W = field.clientWidth;
    state.H = field.clientHeight;
    const s = clamp(Math.min(state.W, state.H * 1.25) / 1440, 0.48, 1.12) * factor;
    state.scale = s;
    pointer.r = 70 * s;
    state.balls.forEach((b) => {
      const r = Math.round((45 + b.name.length * 4.35) * s * (0.94 + (b.i % 3) * 0.035));
      b.r = r;
      b.el.style.width = `${r * 2}px`;
      b.el.style.height = `${r * 2}px`;
      b.el.style.fontSize = `${clamp(11, r * 0.235, 21)}px`;
      b.x = clamp(b.x, r, Math.max(r, state.W - r));
      b.y = clamp(b.y, r, Math.max(r, state.H - r));
    });
  }

  // deterministic pseudo random so the pile looks the same on every load
  let seed = 20261;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  items.forEach((it, i) => {
    const el = document.createElement('div');
    el.className = `ball ball--${it.tone}`;
    el.dataset.name = it.name;
    el.innerHTML = `<span>${it.name}</span>`;
    field.appendChild(el);
    const b = {
      i,
      name: it.name,
      tone: it.tone,
      el,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: 60,
      m: 1,
      asleep: false,
      dropped: false,
    };
    state.balls.push(b);
  });

  function scatter() {
    // start positions above the field, spread across the width
    const W = state.W;
    const H = state.H;
    const order = state.balls.map((b) => b.i);
    state.balls.forEach((b) => {
      const col = state.balls.length;
      const slot = (order.indexOf(b.i) + 0.5) / col;
      b.x = clamp(slot * W + (rnd() - 0.5) * 50, b.r, Math.max(b.r, W - b.r));
      b.y = -b.r - 40 - rnd() * H * 0.95 - (b.i % 4) * 60;
      b.vx = (rnd() - 0.5) * 60;
      b.vy = 0;
      b.asleep = false;
      b.dropped = false;
      b.el.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0)`;
    });
  }

  function placeStatic() {
    // reduced-motion / fallback: a calm pile in rows at the bottom
    const W = state.W;
    const H = state.H;
    const gap = 10 * state.scale;
    let x = gap;
    let y = H - gap;
    let rowH = 0;
    state.balls.forEach((b) => {
      const d = b.r * 2;
      if (x + d > W - gap && x > gap) {
        x = gap;
        y -= rowH + gap;
        rowH = 0;
      }
      b.x = x + b.r;
      b.y = y - b.r;
      b.vx = 0;
      b.vy = 0;
      x += d + gap;
      rowH = Math.max(rowH, d);
      b.el.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0)`;
    });
  }

  measure();
  scatter();

  if (reduced) {
    // slightly smaller balls so the whole pile fits the field as a calm grid
    measure(0.8);
    placeStatic();
    setAnchor('skills', () => sec.getBoundingClientRect().top + window.scrollY);
    return;
  }

  /* ---------------- physics ---------------- */
  const STEP = 1 / 60;
  const GRAVITY = 2500;
  const ITERATIONS = 6;
  const REST = 0.34; // ball–ball restitution
  const WALL_REST = 0.46;
  const FLOOR_REST = 0.4;

  function step(dt) {
    const { W, H, balls } = state;

    // pointer push (cursor or finger hovering through the pile)
    if (pointer.active && !drag.ball) {
      const pr = pointer.r;
      const pvx = pointer.vx;
      const pvy = pointer.vy;
      for (const b of balls) {
        const dx = b.x - pointer.x;
        const dy = b.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        const min = b.r + pr;
        if (d2 < min * min && d2 > 0.0001) {
          const d = Math.sqrt(d2);
          const nx = dx / d;
          const ny = dy / d;
          const overlap = min - d;
          b.x += nx * overlap;
          b.y += ny * overlap;
          // add the pointer's velocity plus a gentle radial shove
          const vn = b.vx * nx + b.vy * ny;
          const pvn = pvx * nx + pvy * ny;
          if (pvn > vn) {
            b.vx += nx * (pvn - vn) * 0.9;
            b.vy += ny * (pvn - vn) * 0.9;
          }
          b.vx += nx * overlap * 6;
          b.vy += ny * overlap * 6;
          b.asleep = false;
        }
      }
    }

    // integrate
    for (const b of balls) {
      if (drag.ball === b) continue;
      if (b.asleep) continue;
      b.vy += GRAVITY * dt;
      b.vx *= 0.9992;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }

    // collisions (6 iterations)
    for (let it = 0; it < ITERATIONS; it++) {
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const min = a.r + b.r;
          const d2 = dx * dx + dy * dy;
          if (d2 >= min * min || d2 === 0) continue;
          const d = Math.sqrt(d2);
          const nx = dx / d;
          const ny = dy / d;
          const overlap = min - d;

          const ma = a.m;
          const mb = b.m;
          const total = ma + mb;
          const aFixed = drag.ball === a || a.asleep;
          const bFixed = drag.ball === b || b.asleep;
          if (!aFixed && !bFixed) {
            a.x -= nx * overlap * (mb / total);
            a.y -= ny * overlap * (mb / total);
            b.x += nx * overlap * (ma / total);
            b.y += ny * overlap * (ma / total);
          } else if (!aFixed) {
            a.x -= nx * overlap;
            a.y -= ny * overlap;
          } else if (!bFixed) {
            b.x += nx * overlap;
            b.y += ny * overlap;
          }

          // impulse
          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            const imp = (-(1 + REST) * vn) / (1 / ma + 1 / mb);
            const ix = imp * nx;
            const iy = imp * ny;
            if (!aFixed) {
              a.vx -= ix / ma;
              a.vy -= iy / ma;
            }
            if (!bFixed) {
              b.vx += ix / mb;
              b.vy += iy / mb;
            }
            if (Math.abs(vn) > 60) {
              if (!aFixed) a.asleep = false;
              if (!bFixed) b.asleep = false;
            }
          }
        }
      }

      // walls
      for (const b of balls) {
        if (drag.ball === b) continue;
        if (b.x - b.r < 0) {
          b.x = b.r;
          if (b.vx < 0) b.vx = -b.vx * WALL_REST;
        } else if (b.x + b.r > W) {
          b.x = W - b.r;
          if (b.vx > 0) b.vx = -b.vx * WALL_REST;
        }
        if (b.y - b.r < -H * 3) {
          // keep runaway balls near the top of the field
          b.y = -H * 0.6;
          b.vy = 0;
        }
        if (b.y + b.r > H) {
          b.y = H - b.r;
          if (b.vy > 0) {
            b.vy = -b.vy * FLOOR_REST;
            if (Math.abs(b.vy) < 46) b.vy = 0;
            b.vx *= 0.94;
          }
        }
      }
    }

    // sleep + write transforms
    for (const b of balls) {
      if (drag.ball !== b && !b.asleep) {
        const speed2 = b.vx * b.vx + b.vy * b.vy;
        const onFloor = b.y + b.r >= H - 0.6;
        if (onFloor && speed2 < 230) {
          b.vx = 0;
          b.vy = 0;
          b.asleep = true;
        }
      }
      b.el.style.transform = `translate3d(${(b.x - b.r).toFixed(2)}px, ${(b.y - b.r).toFixed(2)}px, 0)`;
    }
  }

  function tick(time, deltaTime) {
    const dt = Math.min(deltaTime / 1000, 0.05);
    state.acc += dt;
    let guard = 0;
    while (state.acc >= STEP && guard < 5) {
      step(STEP);
      state.acc -= STEP;
      guard++;
    }
    // fade pointer velocity
    pointer.vx *= 0.82;
    pointer.vy *= 0.82;
  }

  function startPhysics() {
    if (state.started) return;
    state.started = true;
    state.acc = 0;
    gsap.ticker.add(tick);
  }

  function stopPhysics() {
    if (!state.started) return;
    gsap.ticker.remove(tick);
    state.started = false;
  }

  function dropAll() {
    scatter();
    // wake everything and give the pile a tiny horizontal push so it settles organically
    state.balls.forEach((b) => {
      b.asleep = false;
      b.el.style.opacity = '1';
    });
  }

  /* ---------------- pointer: push + drag/throw ---------------- */
  function localPoint(e) {
    const r = field.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch' && !drag.ball) return;
      const p = localPoint(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.active = p.x > -40 && p.x < state.W + 40 && p.y > -40 && p.y < state.H + 40;
    },
    { passive: true }
  );
  window.addEventListener('pointerleave', () => (pointer.active = false), { passive: true });

  function ballAt(x, y) {
    // topmost = last drawn, but any containing ball is fine; prefer the nearest centre
    let hit = null;
    let best = Infinity;
    for (const b of state.balls) {
      const dx = x - b.x;
      const dy = y - b.y;
      const d = Math.hypot(dx, dy);
      if (d <= b.r + 2 && d < best) {
        best = d;
        hit = b;
      }
    }
    return hit;
  }

  state.balls.forEach((b) => {
    b.el.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      const p = localPoint(e);
      drag.ball = b;
      drag.id = e.pointerId;
      drag.lastX = p.x;
      drag.lastY = p.y;
      drag.hist = [{ x: p.x, y: p.y, t: performance.now() }];
      b.asleep = false;
      b.vx = 0;
      b.vy = 0;
      b.el.classList.add('is-dragged');
      try {
        b.el.setPointerCapture(e.pointerId);
      } catch (err) {
        /* ignore */
      }
      pointer.active = false;
    });

    b.el.addEventListener('pointermove', (e) => {
      if (drag.ball !== b || e.pointerId !== drag.id) return;
      const p = localPoint(e);
      const now = performance.now();
      drag.hist.push({ x: p.x, y: p.y, t: now });
      while (drag.hist.length > 2 && now - drag.hist[0].t > 90) drag.hist.shift();
      b.x = p.x;
      b.y = p.y;
      b.asleep = false;
      // keep the dragged ball inside the walls
      b.x = clamp(b.x, b.r, state.W - b.r);
      b.y = clamp(b.y, b.r, state.H - b.r);
    });

    const release = (e) => {
      if (drag.ball !== b) return;
      const now = performance.now();
      const first = drag.hist[0];
      const lastP = drag.hist[drag.hist.length - 1];
      const dtms = Math.max(16, now - (first ? first.t : now));
      const k = Math.min(dtms, 100);
      b.vx = ((lastP.x - (first ? first.x : lastP.x)) / k) * 1000 * 0.9;
      b.vy = ((lastP.y - (first ? first.y : lastP.y)) / k) * 1000 * 0.9;
      // clamp wild throws
      const sp = Math.hypot(b.vx, b.vy);
      const maxSp = 5200 * state.scale;
      if (sp > maxSp) {
        b.vx = (b.vx / sp) * maxSp;
        b.vy = (b.vy / sp) * maxSp;
      }
      b.asleep = false;
      b.el.classList.remove('is-dragged');
      drag.ball = null;
      drag.id = null;
    };
    b.el.addEventListener('pointerup', release);
    b.el.addEventListener('pointercancel', release);
    b.el.addEventListener('lostpointercapture', release);
  });

  /* ---------------- pinned while the pile is in play ---------------- */
  // The section holds for a little over a screen so the balls have time to drop
  // and be pushed / thrown; the Journey arc then rises over its final screen.
  const st = ScrollTrigger.create({
    trigger: sec,
    start: 'top top',
    // the next rise's arc enters the viewport 1.26 screens before the pin ends,
    // so the pin must outlast that by roughly a screen of settled play
    end: () => `+=${Math.round(window.innerHeight * (isMobile() ? 2.15 : 1.9))}`,
    pin: true,
    pinSpacing: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onToggle: (self) => {
      state.running = self.isActive;
      if (self.isActive) {
        startPhysics();
        if (state.dropQueued) {
          state.dropQueued = false;
          dropAll();
        }
      } else {
        stopPhysics();
        pointer.active = false;
      }
    },
  });

  // When the section has been scrolled well past, queue another drop for the next visit.
  ScrollTrigger.create({
    trigger: sec,
    start: 'bottom top',
    onEnter: () => {
      state.dropQueued = true;
    },
    onLeaveBack: () => {
      // coming back from the core section: the section will re-enter, no re-drop needed
    },
  });

  // touch scroll: once the pile has settled and physics is running, drop again when
  // the user returns to the top of the section from above
  ScrollTrigger.create({
    trigger: sec,
    start: 'top bottom',
    end: 'top top',
    onEnterBack: () => {
      if (!state.running) return;
    },
  });

  // Land a hair past the pin start: at the exact start pixel the trigger is not
  // yet active, so a menu jump there would leave the balls un-dropped.
  setAnchor('skills', () => st.start + 2);

  window.addEventListener('resize', () => {
    measure();
    if (!state.running) placeStatic();
  });

  // first arrival drop
  if (st.isActive) {
    state.dropQueued = false;
    dropAll();
    startPhysics();
  }
}
