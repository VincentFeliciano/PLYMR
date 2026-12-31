/* PLYMR mascot: the P with eyes.
   It drops out of the PLYMR wordmark, then tumbles down the page as you scroll,
   landing on headings, cards, photos and buttons. While it rests, its eyes follow
   the mouse (or your last tap). Uses Matter.js for the physics when it is loaded;
   without it, or with reduced motion, the P sits still on the first headline. */
{
  const doc = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = window.Matter;

  // P drawn in a 342 x 380 box, traced from V's sketch.
  const VW = 342, VH = 380;
  const EYE_CX = 120, EYE_CY = 133;
  const svgNS = 'http://www.w3.org/2000/svg';

  const css = `
  #plymr-p{position:absolute;left:0;top:0;z-index:15;pointer-events:none;will-change:transform;
    filter:drop-shadow(4px 4px 0 var(--mustard,#f8c51a))}
  #plymr-p .pin{transform-origin:0 0}
  #plymr-p svg{display:block;width:100%;height:100%;overflow:visible}
  #plymr-p .body{fill:var(--ink,#0e0d0c);stroke:var(--cream,#ede2c8);stroke-width:12;stroke-linejoin:miter}
  #plymr-p .eye{fill:var(--paper,#f7f0dd)}
  #plymr-p .happy{display:none}
  #plymr-p.joy .open{display:none}
  #plymr-p.joy .happy{display:inline}
  #plymr-p .lid,#plymr-p .mouth{fill:none;stroke:var(--paper,#f7f0dd);stroke-width:18;stroke-linecap:square;stroke-linejoin:miter}
  @media print{#plymr-p{display:none}}`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  const el = document.createElement('div');
  el.id = 'plymr-p';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="pin"><svg viewBox="0 0 ${VW} ${VH}">
    <path class="body" d="M0 0H160C292 0 342 52 342 132C342 216 290 263 196 263H122V380H0Z"/>
    <g class="eyes"><g class="open"><rect class="eye" x="58" y="86" width="45" height="95"/><rect class="eye" x="138" y="86" width="45" height="95"/></g>
      <g class="happy"><path class="lid" d="M58 150L80.5 114L103 150M138 150L160.5 114L183 150"/><path class="mouth" d="M70 194Q125 244 180 194"/></g></g>
  </svg></div>`;
  document.body.appendChild(el);
  const pin = el.querySelector('.pin');
  const eyes = el.querySelector('.eyes');

  let W = 0, H = 0, s = 0;
  const size = () => {
    W = innerWidth < 700 ? 40 : 54;
    H = W * VH / VW;
    s = W / VW;
    el.style.width = W + 'px';
    el.style.height = H + 'px';
    pin.style.width = W + 'px';
    pin.style.height = H + 'px';
  };
  size();

  // ---- where the visitor is pointing ----
  let look = null;          // {x,y,page} : client coords for a mouse, page coords for a tap
  let lastScrollDir = 1;
  addEventListener('mousemove', e => { look = { x: e.clientX, y: e.clientY, page: false }; }, { passive: true });
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') look = { x: e.clientX + scrollX, y: e.clientY + scrollY, page: true };
  }, { passive: true });
  const lookPoint = () => !look ? null : look.page ? look : { x: look.x + scrollX, y: look.y + scrollY };

  // ---- eyes ----
  const eye = { dx: 0, dy: 0, sy: 1 };
  let blinkUntil = 0, nextBlink = performance.now() + 2500;
  const blink = (t, ms = 130) => { blinkUntil = t + ms; };
  // ---- click him: he squints, smiles and hops ----
  let joyUntil = 0, hitAt = null, onJoy = null, hover = false;
  const page = e => ({ x: e.clientX + scrollX, y: e.clientY + scrollY });
  document.addEventListener('click', e => {
    if (!hitAt) return;
    const pt = page(e);
    if (!hitAt(pt.x, pt.y)) return;
    e.preventDefault();
    e.stopPropagation();
    joyUntil = performance.now() + 1200;
    if (onJoy) onJoy();
  }, true);
  addEventListener('mousemove', e => {
    const pt = page(e);
    const h = !!(hitAt && hitAt(pt.x, pt.y));
    if (h !== hover) { hover = h; doc.style.cursor = h ? 'pointer' : ''; }
  }, { passive: true });

  const drawEyes = (t, target) => {
    // target: {dx,dy,sy} wanted this frame
    const joy = t < joyUntil;
    el.classList.toggle('joy', joy);
    if (joy) target = { dx: target.dx * 0.3, dy: Math.max(-30, Math.min(6, target.dy * 0.3)), sy: 1 };
    const k = calm ? 1 : 0.2;
    eye.dx += (target.dx - eye.dx) * k;
    eye.dy += (target.dy - eye.dy) * k;
    eye.sy += (target.sy - eye.sy) * k;
    if (!calm && t > nextBlink) { blink(t); nextBlink = t + 2200 + Math.random() * 4200; }
    const sy = t < blinkUntil && !joy ? 0.08 : eye.sy;
    const cy = EYE_CY + eye.dy;
    eyes.setAttribute('transform',
      `translate(${eye.dx.toFixed(1)} ${eye.dy.toFixed(1)}) translate(0 ${cy.toFixed(1)}) scale(1 ${sy.toFixed(3)}) translate(0 ${(-cy).toFixed(1)})`);
  };
  // Turn a direction (in the P's own frame) into an eye position inside the bowl.
  const aim = (vx, vy, reach) => {
    const d = Math.hypot(vx, vy) || 1;
    const f = Math.min(1, d / reach);
    const ux = vx / d * f, uy = vy / d * f;
    return {
      dx: ux > 0 ? ux * 112 : ux * 36,
      dy: uy > 0 ? uy * 56 : uy * 60,
      sy: 1 - 0.42 * Math.max(0, uy)   // eyes squash when looking down, like the sketch
    };
  };

  // P's face centre in page coords for a body at (x,y) with angle a and top-left offset com
  const face = (x, y, a, com) => {
    const lx = EYE_CX * s - com.x, ly = EYE_CY * s - com.y;
    const c = Math.cos(a), n = Math.sin(a);
    return { x: x + lx * c - ly * n, y: y + lx * n + ly * c };
  };

  const navH = () => (document.querySelector('.nav')?.getBoundingClientRect().bottom || 0);

  // ---- still version: sits on the first headline ----
  const restStill = () => {
    let x = 40, y = 200;
    const h1 = document.querySelector('main h1');
    if (h1) {
      const r = lineRects(h1)[0] || h1.getBoundingClientRect();
      x = r.left + scrollX + Math.min(r.width - W - 8, r.width * 0.55);
      y = r.top + scrollY - H + r.height * 0.12;
    }
    const com = { x: 0, y: 0 };
    hitAt = (px, py) => px >= x && px <= x + W && py >= y && py <= y + H;
    onJoy = () => { if (!calm && pin.animate) pin.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-22px)' }, { transform: 'translateY(0)' }], { duration: 480, delay: 180, easing: 'ease-out' }); };
    el.style.transform = `translate(${x}px,${y}px)`;
    pin.style.transform = '';
    const loop = t => {
      const p = lookPoint();
      const f = face(x, y, 0, com);
      drawEyes(t, p ? aim(p.x - f.x, p.y - f.y, 260) : { dx: 0, dy: 0, sy: 1 });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  // Text lines of a heading, so the P lands on the letters and not on empty space.
  function lineRects(node) {
    const rg = document.createRange();
    rg.selectNodeContents(node);
    const out = [];
    for (const r of rg.getClientRects()) {
      if (r.width < 4 || r.height < 4) continue;
      const row = out.find(o => Math.abs(o.top - r.top) < r.height * 0.5);
      if (row) {
        const l = Math.min(row.left, r.left), rt = Math.max(row.right, r.right);
        row.left = l; row.right = rt; row.width = rt - l;
      } else out.push({ left: r.left, right: r.right, top: r.top, width: r.width, height: r.height });
    }
    return out;
  }

  if (calm || !M) { addEventListener('load', restStill); if (document.readyState === 'complete') restStill(); }
  else start();

  function start() {
    const { Engine, Bodies, Body, Composite, Bounds, Events, Query } = M;
    const engine = Engine.create({ enableSleeping: false });
    engine.gravity.y = 1;
    const world = engine.world;
    const SOLID = 0x2, GHOST = 0x4, PCAT = 0x1;

    // the P: a rounded bowl on top of a stem
    const build = () => {
      const r = 96 * s;
      const bowl = Bodies.rectangle(171 * s, 131.5 * s, 342 * s, 263 * s, { chamfer: { radius: [0, r, r, 0] }, density: 0.001 });
      const stem = Bodies.rectangle(61 * s, 321.5 * s, 122 * s, 117 * s, { density: 0.02 }); // heavy foot, so it lands upright
      const b = Body.create({
        parts: [bowl, stem], friction: 0.5, frictionStatic: 0.8, restitution: 0.32, frictionAir: 0.012,
        collisionFilter: { category: PCAT, mask: SOLID }
      });
      for (const p of b.parts) p.collisionFilter = b.collisionFilter;
      return b;
    };
    let p = build();
    let com = { x: p.position.x, y: p.position.y };
    pin.style.transformOrigin = `${com.x}px ${com.y}px`;

    // ---- the page as a set of ledges ----
    let ledges = [], walls = [], sig = '';
    // An invisible floor along the bottom of the screen, so the P never falls forever.
    const catcher = Bodies.rectangle(0, -9999, 8000, 60, { isStatic: true, friction: 0.6, restitution: 0.2, collisionFilter: { category: GHOST, mask: PCAT } });
    Composite.add(world, catcher);
    const pick = () => {
      const out = [];
      const add = (r, inset = 0) => {
        const vw = doc.clientWidth;
        const l = Math.max(0, r.left), rt = Math.min(vw, r.right);
        if (rt - l < 24 || r.height < 10) return;
        const top = r.top + r.height * inset;
        out.push({ x: l + scrollX, y: top + scrollY, w: rt - l, h: r.bottom - top });
      };
      for (const h of document.querySelectorAll('main h1, main h2, main h3, footer h2, footer h3')) {
        if (!h.offsetParent) continue;
        for (const r of lineRects(h)) add({ left: r.left, right: r.right, top: r.top, bottom: r.top + r.height, height: r.height }, 0.14);
      }
      const boxes = 'main .hub-card, main .card, main .stl, main figure, main .btn, main .tag, main .chips, main .ticker, main .socials a, main img, main video';
      for (const e of document.querySelectorAll(boxes)) {
        if (!e.offsetParent || e.closest('dialog')) continue;
        if (e.parentElement.closest('.hub-card, .card, .stl, figure, .socials a')) continue;  // one ledge per card
        const r = e.getBoundingClientRect();
        if (r.width > doc.clientWidth * 0.9 && r.height > innerHeight * 0.6) continue; // skip full-bleed blocks
        add(r);
      }
      return out;
    };
    const rebuild = () => {
      Composite.remove(world, ledges);
      Composite.remove(world, walls);
      const opt = { isStatic: true, friction: 0.6, restitution: 0.2, collisionFilter: { category: SOLID, mask: PCAT } };
      ledges = pick().map(b => {
        const body = Bodies.rectangle(b.x + b.w / 2, b.y + b.h / 2, b.w, b.h, { ...opt, collisionFilter: { category: GHOST, mask: PCAT } });
        body.top = b.y;
        return body;
      });
      const dw = doc.clientWidth, dh = doc.scrollHeight;
      walls = [
        Bodies.rectangle(-50, dh / 2, 100, dh * 2, opt),
        Bodies.rectangle(dw + 50, dh / 2, 100, dh * 2, opt),
        Bodies.rectangle(dw / 2, dh + 50, dw * 2, 100, opt)
      ];
      Composite.add(world, ledges);
      Composite.add(world, walls);
      sig = dw + 'x' + dh;
    };
    let rebuildT = 0;
    const soon = () => { clearTimeout(rebuildT); rebuildT = setTimeout(rebuild, 150); };
    addEventListener('resize', () => { size(); const pos = { ...p.position }; Composite.remove(world, p); p = build(); com = { x: p.position.x, y: p.position.y }; pin.style.transformOrigin = `${com.x}px ${com.y}px`; Body.setPosition(p, pos); if (state !== 'wait') Composite.add(world, p); soon(); });
    addEventListener('load', soon);
    addEventListener('click', soon, true);   // gallery filters and "show all" change the layout
    setInterval(() => { if (doc.clientWidth + 'x' + doc.scrollHeight !== sig) rebuild(); }, 1200);

    // Ledges above this line let the P fall through, so it keeps up with the reader.
    const line = () => scrollY + navH() + innerHeight * 0.16 * Math.min(1, scrollY / 240);

    // ---- start: pop out of the wordmark's P ----
    let state = 'wait';
    const spawn = () => {
      const logo = document.querySelector('.nav .brand img');
      const r = logo ? logo.getBoundingClientRect() : { left: 24, width: 100, bottom: 60 };
      const x = r.left + r.width * 0.2 + scrollX;
      const y = navH() + scrollY - H * 0.4;
      Body.setPosition(p, { x: x - W * 0.3 + com.x, y: y - H / 2 + com.y });
      Body.setAngle(p, 0);
      Body.setVelocity(p, { x: 1.2 + Math.random(), y: 1 });
      Body.setAngularVelocity(p, 0.02);
      Composite.add(world, p);
      state = 'live';
      el.style.visibility = '';
    };
    el.style.visibility = 'hidden';
    const go = () => { rebuild(); setTimeout(spawn, 500); };
    if (document.readyState === 'complete') go(); else addEventListener('load', go);

    // ---- scrolling ----
    let lastY = scrollY;
    addEventListener('scroll', () => {
      const y = scrollY;
      if (y !== lastY) lastScrollDir = y > lastY ? 1 : -1;
      if (state === 'live') {
        const vb = p.bounds;
        // fell behind above the screen: drop in from the top edge
        if (vb.max.y < y + navH() - 10) {
          Body.setPosition(p, { x: aimX(), y: y + navH() - H * 0.6 });
          if (p.velocity.y < 2) Body.setVelocity(p, { x: p.velocity.x, y: 2 });
        }
        // scrolled back up past it: come back down from the top
        if (lastScrollDir < 0 && vb.min.y > y + innerHeight + 40) {
          Body.setPosition(p, { x: aimX(), y: y + navH() - H * 0.6 });
          Body.setVelocity(p, { x: (Math.random() - 0.5) * 3, y: 2 });
          Body.setAngularVelocity(p, (Math.random() - 0.5) * 0.1);
        }
      }
      lastY = y;
    }, { passive: true });

    // ---- bumps ----
    // Count what the P is touching, so it only steers while in the air.
    let contacts = 0;
    const mine = pr => pr.bodyA.parent === p || pr.bodyB.parent === p;
    Events.on(engine, 'collisionEnd', ev => { for (const pr of ev.pairs) if (mine(pr)) contacts = Math.max(0, contacts - 1); });
    Events.on(engine, 'collisionStart', ev => { for (const pr of ev.pairs) if (mine(pr)) contacts++; });
    // Where to fall: under the mouse (or the last tap), else the middle of the screen.
    const aimX = () => {
      const pt = lookPoint();
      const x = pt ? pt.x : scrollX + doc.clientWidth / 2;
      return Math.min(doc.clientWidth - W, Math.max(W, x));
    };

    Events.on(engine, 'collisionStart', ev => {
      for (const pr of ev.pairs) {
        const hit = pr.bodyA.parent === p || pr.bodyB.parent === p;
        if (!hit) continue;
        if (hopping && p.velocity.y > 0) hopping = false;
        const v = Math.hypot(p.velocity.x, p.velocity.y);
        if (v > 5) {
          blink(performance.now(), 160);
          Body.setAngularVelocity(p, p.angularVelocity + (Math.random() - 0.5) * 0.08);
        }
      }
    });

    // ---- getting back on its foot: if it settles on its side, it hops upright ----
    let hopping = false, still = 0;
    const rightSelf = dt => {
      const a = Math.atan2(Math.sin(p.angle), Math.cos(p.angle));
      const sp = Math.hypot(p.velocity.x, p.velocity.y);
      if (hopping) Body.setAngularVelocity(p, -a * 0.15);
      still = sp < 0.6 && Math.abs(p.angularVelocity) < 0.03 ? still + dt : 0;
      if (still > 550 && Math.abs(a) > 0.25) {
        hopping = true; still = 0;
        Body.setVelocity(p, { x: -Math.sign(a) * 0.6, y: -6.5 });
      }
    };

    hitAt = (px, py) => state === 'live' && Query.point([p], { x: px, y: py }).length > 0;
    onJoy = () => setTimeout(() => {
      hopping = true;
      Body.setVelocity(p, { x: p.velocity.x * 0.3, y: -8 });
      Body.setAngularVelocity(p, 0);
    }, 180);

    // ---- loop ----
    let prev = performance.now();
    const frame = t => {
      requestAnimationFrame(frame);
      if (document.hidden) { prev = t; return; }
      const dt = Math.min(32, t - prev);
      prev = t;
      if (state !== 'live') { drawEyes(t, { dx: 0, dy: 0, sy: 1 }); return; }

      // switch ledges on and off around the line
      const L = line();
      const floorTop = scrollY + innerHeight - 6;
      Body.setPosition(catcher, { x: doc.clientWidth / 2, y: floorTop + 30 });
      catcher.collisionFilter.category = p.bounds.max.y <= floorTop + 4 ? SOLID : GHOST;
      for (const b of ledges) {
        const want = b.top >= L ? SOLID : GHOST;
        if (want === b.collisionFilter.category) continue;
        if (want === SOLID && Bounds.overlaps(b.bounds, p.bounds)) continue;
        b.collisionFilter.category = want;
      }

      // keep falls readable
      const vmax = 22;
      if (p.velocity.y > vmax) Body.setVelocity(p, { x: p.velocity.x, y: vmax });
      if (Math.abs(p.angularVelocity) > 0.3) Body.setAngularVelocity(p, Math.sign(p.angularVelocity) * 0.3);

      rightSelf(dt);
      // steer toward the mouse while falling, so it lands on what you're looking at
      if (contacts === 0 && !hopping) {
        const want = Math.max(-8, Math.min(8, (aimX() - p.position.x) * 0.05));
        Body.setVelocity(p, { x: p.velocity.x + (want - p.velocity.x) * 0.12, y: p.velocity.y });
      }
      const steps = 2;
      for (let i = 0; i < steps; i++) Engine.update(engine, dt / steps);

      const { x, y } = p.position, a = p.angle;
      el.style.transform = `translate(${(x - com.x).toFixed(1)}px,${(y - com.y).toFixed(1)}px)`;
      pin.style.transform = `rotate(${a.toFixed(4)}rad)`;

      // eyes
      const speed = Math.hypot(p.velocity.x, p.velocity.y);
      const c = Math.cos(-a), n = Math.sin(-a);
      const local = (vx, vy) => [vx * c - vy * n, vx * n + vy * c];
      let want;
      if (speed > 2.5) {
        const [lx, ly] = local(p.velocity.x, p.velocity.y);
        want = aim(lx, ly, 6);
        want.sy = 1.12;     // wide eyed while falling
      } else {
        const pt = lookPoint();
        const f = face(x, y, a, com);
        if (pt) { const [lx, ly] = local(pt.x - f.x, pt.y - f.y); want = aim(lx, ly, 260); }
        else { const [lx, ly] = local(0, lastScrollDir * 100); want = aim(lx, ly, 260); }
      }
      drawEyes(t, want);
    };
    requestAnimationFrame(frame);
  }
}
