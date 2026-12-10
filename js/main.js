/* Hem Kamli — cinematic 3D portfolio */
(() => {
  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---- markup helpers (run in every mode) ---- */
  $$('.key').forEach(k => {
    k.dataset.label = k.textContent.trim();
    k.setAttribute('aria-label', k.dataset.label);
    k.appendChild(document.createElement('i'));
  });
  $$('[data-slabs]').forEach(d => {
    // fewer, thicker layers: same visual depth, far less 3D sorting work
    const depth = +d.dataset.slabs * 2.2;
    const n = 3;
    for (let i = 1; i <= n; i++) {
      const s = document.createElement('i');
      s.className = 'slab';
      s.style.setProperty('--k', (i / n).toFixed(3));
      s.style.transform = `translateZ(${-(depth * i / n).toFixed(1)}px)`;
      d.prepend(s);
    }
  });
  $$('[data-split]').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) {
    html.classList.add('static');
    return;
  }
  html.classList.remove('static');
  gsap.registerPlugin(ScrollTrigger);

  /* ---- smooth scroll ---- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: .95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('[data-link]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(target, { duration: 1.6 }) : (target === 0 ? scrollTo(0, 0) : target.scrollIntoView());
  }));

  /* ---- pointer: cursor, spotlight, glare ---- */
  const cursor = $('.cursor');
  const spot = $('.env-spot');
  const cx = gsap.quickTo(cursor, 'x', { duration: .25, ease: 'power3' });
  const cy = gsap.quickTo(cursor, 'y', { duration: .25, ease: 'power3' });
  const sx = gsap.quickTo(spot, 'x', { duration: 1.2, ease: 'power3' });
  const sy = gsap.quickTo(spot, 'y', { duration: 1.2, ease: 'power3' });
  const heroTilt = $('.rig-tilt');
  const tX = gsap.quickTo(heroTilt, 'rotationX', { duration: 1.1, ease: 'power3' });
  const tY = gsap.quickTo(heroTilt, 'rotationY', { duration: 1.1, ease: 'power3' });
  let heroLive = true;

  // only glares on screen get updated, and at most once per frame
  const visibleGlares = new Set();
  const glareIO = new IntersectionObserver(entries => entries.forEach(en => en.isIntersecting ? visibleGlares.add(en.target) : visibleGlares.delete(en.target)));
  $$('.glare').forEach(g => glareIO.observe(g));
  let px = 0, py = 0, ptrQueued = false;
  const onFrame = () => {
    ptrQueued = false;
    const nx = px / innerWidth * 2 - 1, ny = py / innerHeight * 2 - 1;
    cx(px); cy(py); sx(px); sy(py);
    if (heroLive && fine) { tY(nx * 9); tX(-ny * 6); }
    const rects = [];
    visibleGlares.forEach(g => rects.push([g, g.getBoundingClientRect()]));   // read all…
    rects.forEach(([g, r]) => {                                                 // …then write all
      g.style.setProperty('--gx', ((px - r.left) / r.width * 100).toFixed(1) + '%');
      g.style.setProperty('--gy', ((py - r.top) / r.height * 100).toFixed(1) + '%');
    });
  };
  addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY;
    if (!ptrQueued) { ptrQueued = true; cursor.classList.add('is-on'); requestAnimationFrame(onFrame); }
  }, { passive: true });
  document.addEventListener('pointerover', e => {
    cursor.classList.toggle('is-hover', !!e.target.closest('a, button, .key, .cred'));
  });
  if (!fine) gsap.to(heroTilt, { rotationY: 5, rotationX: -3, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  /* ---- intro (no loader): the screen lifts off the floor, then its headline rises line by line ---- */
  const rig = $('.rig');
  const heroLeaves = $$('.device--hero > *');
  const heroChips = $$('.hero .chip');
  const heroGround =$$('.hero .floor, .hero .floor-spill, .hero-stage > .floor-shadow, .hero .hero-meta');
  const ROT0 = { rotationX: 9, rotationY: -12, rotationZ: 1.2 };   // resting camera angle on the hero
  // Intro owns: .rig transform, --in, chip --s, text offsets, backdrop letters.
  // Scroll (renderHero) owns: .rig-scroll, --out, chip --fly, .hero-backdrop. No property is shared,
  // so scrolling back can never resurrect a half-finished intro state.
  gsap.set(rig, { rotationX: 62, y: '16vh', z: -380 });
  gsap.set([...heroLeaves, ...heroChips, ...heroGround], { '--in': 0 });
  gsap.set(heroChips, { '--s': .8 });
  gsap.set('.hs-title .ln > span', { yPercent: 112 });
  gsap.set(['.hs-eyebrow', '.hs-sub', '.hs-actions', '.hs-stats', '.hs-portrait'], { opacity: 0, y: 16 });
  gsap.set('.hero-backdrop span', { yPercent: 40, opacity: 0 });

  const fontsReady = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise(r => setTimeout(r, 700))]);
  fontsReady.then(() => {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to(rig, { rotationX: 0, y: 0, z: 0, duration: 2.2 })
      .to(heroLeaves, { '--in': 1, duration: 1.1, ease: 'power2.out' }, .05)
      .to('.hs-eyebrow', { opacity: 1, y: 0, duration: 1 }, .45)
      .to('.hs-title .ln > span', { yPercent: 0, duration: 1.3, stagger: .09 }, .5)
      .to(['.hs-sub', '.hs-actions', '.hs-stats'], { opacity: 1, y: 0, duration: 1.1, stagger: .08 }, .8)
      .to('.hs-portrait', { opacity: 1, y: 0, duration: 1.4 }, .6)
      .to(heroGround, { '--in': 1, duration: 1.6, ease: 'power1.out' }, .4)
      .to('.hero-backdrop span', { yPercent: 0, opacity: 1, stagger: .1, duration: 1.8 }, .3)
      .to(heroChips, { '--in': 1, '--s': 1, stagger: .09, duration: 1.2 }, 1);
  });

  /* ---- magnetic buttons ---- */
  if (fine) $$('[data-magnetic]').forEach(b => {
    const mx = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3' });
    const my = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3' });
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * .3); my((e.clientY - r.top - r.height / 2) * .4);
    });
    b.addEventListener('pointerleave', () => { mx(0); my(0); });
  });

  /* ---- nav gets a solid backing once content scrolls under it ---- */
  const nav = $('.nav');
  ScrollTrigger.create({ start: 40, end: 'max', onToggle: s => nav.classList.toggle('is-scrolled', s.isActive) });

  /* ---- nav progress ---- */
  gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 861px)', mob: '(max-width: 860px)' }, ctx => {
    const { desk } = ctx.conditions;

    /* ===== HERO: camera swings round to face the screen, then dollies into it ===== */
    const device = $('.device--hero');
    let fillS = 1;
    const measureFill = () => { fillS = Math.max(innerWidth / device.offsetWidth, innerHeight / device.offsetHeight) * 1.3; };
    measureFill();
    // Every hero style is a pure function of scroll progress p (0..1): scrolling back to any
    // point reproduces exactly the frame you saw there on the way down.
    const rigScroll = $('.rig-scroll'), backdrop = $('.hero-backdrop');
    const seg = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
    const e2io = gsap.parseEase('power2.inOut'), e2i = gsap.parseEase('power2.in'), e3i = gsap.parseEase('power3.in');
    const e1o = gsap.parseEase('power1.out'), e1i = gsap.parseEase('power1.in');
    const hp = { p: 0 };
    const setOut = (el, v) => el.style.setProperty('--out', v.toFixed(3));
    const renderHero = () => {
      const p = hp.p;
      const r = 1 - e2io(seg(p, 0, .4));                         // camera swings square-on
      const s = 1 + (fillS - 1) * e3i(seg(p, .4, 1));            // then dollies in until the screen fills the view
      rigScroll.style.transform = `rotateZ(${(ROT0.rotationZ * r).toFixed(3)}deg) rotateY(${(ROT0.rotationY * r).toFixed(3)}deg) rotateX(${(ROT0.rotationX * r).toFixed(3)}deg) scale(${s.toFixed(4)})`;
      heroChips.forEach((c, i) => {                               // chips fly past the lens, one after another
        const t = e2i(seg(p, i * .025, i * .025 + .35));
        c.style.setProperty('--fly', (t * (700 + i * 160)).toFixed(1) + 'px');
        setOut(c, 1 - t);
      });
      const b = e1o(seg(p, 0, .4));
      backdrop.style.opacity = (1 - b).toFixed(3);
      backdrop.style.transform = `scale(${(1 + .15 * b).toFixed(4)})`;
      const g = e1o(seg(p, .1, .4));
      heroGround.forEach(el => setOut(el, 1 - g));
      const l = e1i(seg(p, .78, 1));
      heroLeaves.forEach(el => setOut(el, 1 - l));
    };
    renderHero();
    gsap.to(hp, {
      p: 1, ease: 'none', onUpdate: renderHero,
      scrollTrigger: {
        trigger: '#hero', start: 'top top', end: '+=170%', pin: true, scrub: .5,
        onRefresh: () => { measureFill(); renderHero(); },
        onUpdate: self => {
          const live = self.progress < .08;
          if (live !== heroLive) { heroLive = live; if (!live) { tX(0); tY(0); } }
        }
      }
    });

    /* ===== ABOUT: words light up, metric cluster orbits ===== */
    const words = $$('.statement .w');
    const metrics = $$('.metric');
    const aboutTl = gsap.timeline({
      scrollTrigger: desk
        ? { trigger: '#about', start: 'top top', end: '+=130%', pin: true, scrub: .5 }
        : { trigger: '#about', start: 'top 70%', end: 'bottom 70%', scrub: .5 }
    });
    aboutTl.to(words, { opacity: 1, stagger: .02, duration: .2, ease: 'none' }, 0);
    if (desk) {
      // gentle orbit that ends square-on, so the numbers are readable when the text finishes
      metrics.forEach(m => gsap.set(m, { z: +m.dataset.z * .2 }));
      aboutTl
        .fromTo('.cluster', { rotationY: -18, rotationX: 10 }, { rotationY: 0, rotationX: 0, duration: .8, ease: 'power1.out' }, 0)
        .to(metrics, { z: i => +metrics[i].dataset.z, duration: .7, ease: 'power2.out' }, 0);
    } else {
      gsap.from(metrics, { y: 40, opacity: 0, stagger: .08, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: '.cluster', start: 'top 85%' } });
    }
    if (desk) {
      gsap.from('.about-copy', { opacity: 0, y: 40, duration: 1, scrollTrigger: { trigger: '#about', start: 'top 75%' } });
    }

    /* ===== RIBBONS ===== */
    gsap.fromTo('.ribbon--a .ribbon-track', { xPercent: 0 }, { xPercent: -40, ease: 'none', scrollTrigger: { trigger: '.ribbons', start: 'top bottom', end: 'bottom top', scrub: .6 } });
    gsap.fromTo('.ribbon--b .ribbon-track', { xPercent: -40 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.ribbons', start: 'top bottom', end: 'bottom top', scrub: .6 } });

    /* ===== EXPERIENCE: camera walks down a corridor ===== */
    const slabs = $$('.slab-card');
    const SP = desk ? 1500 : 1300;
    const floor = $('.corridor-floor');
    const yearEl = $('.work-year span');
    const cam = { t: 0 };
    let yearIdx = -1;
    const clamp01 = v => Math.max(0, Math.min(1, v));
    const smooth = v => v * v * (3 - 2 * v);           // smoothstep for softer arrivals
    const renderCorridor = () => {
      // grid cell = 160px, so shifting by t mod 160 loops forever with no repaint
      floor.style.transform = `translateY(340px) rotateX(90deg) translateY(${(cam.t % 160).toFixed(1)}px)`;
      const swing = desk ? 300 : 40, exitX = desk ? 900 : 520;
      slabs.forEach((s, i) => {
        const side = i % 2 ? 1 : -1;
        const d = (cam.t - i * SP) / SP;                 // 0 = reading spot, <0 = still ahead, >0 = passed
        let x, z, ry, o;
        if (d <= 0) {                                    // approaching: swings in from its side, flattens on arrival
          const a = smooth(clamp01(-d));
          x = side * a * swing;
          z = d * SP;
          ry = -side * a * (desk ? 18 : 6);
          o = 1 - smooth(clamp01((-d - .08) / .45)) * .88;   // stays faint until the current card has left
        } else {                                         // leaving: slides out sideways instead of flying at the lens
          const a = smooth(clamp01(d / .6));
          x = -side * a * exitX;
          z = d * 260;
          ry = side * a * 22;
          o = 1 - smooth(clamp01(d / .32));
        }
        s.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
        s.style.opacity = o.toFixed(3);
        s.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
        s.style.pointerEvents = o > .8 ? 'auto' : 'none';
        s.style.visibility = o <= 0.01 ? 'hidden' : 'visible';
      });
      const idx = Math.max(0, Math.min(slabs.length - 1, Math.round(cam.t / SP)));
      if (idx !== yearIdx) {
        yearIdx = idx;
        gsap.fromTo(yearEl, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: 'expo.out', onStart: () => { yearEl.textContent = slabs[idx].dataset.year; } });
      }
    };
    const workTl = gsap.timeline({
      scrollTrigger: { trigger: '#work', start: 'top top', end: () => '+=' + slabs.length * 100 + '%', pin: true, scrub: .5, invalidateOnRefresh: true },
      onUpdate: renderCorridor
    });
    // long holds at each reading spot, eased travel between them, no overshoot at the end
    workTl.to(cam, { t: 0, duration: .6 });
    slabs.forEach((_, i) => { if (i) workTl.to(cam, { t: i * SP, duration: 1, ease: 'power2.inOut' }).to(cam, { t: i * SP, duration: .8 }); });
    renderCorridor();
    gsap.from('.work-head', { opacity: 0, y: 30, duration: 1, scrollTrigger: { trigger: '#work', start: 'top 60%' } });

    /* ===== PROJECTS: orbit a ring of screens ===== */
    const panels = $$('.panel');
    const ring = $('.ring');
    const details = $$('.proj-detail');
    const pcCur = $('.pc-cur');
    const pcLine = $('.pc-line i');
    // Neighbours must not cut through the front screen: radius > (width/2)·cot(step/2), plus margin
    const STEP = desk ? 40 : 48;
    const st = { a: 0 };
    let R = 0, active = -1;
    const layoutRing = () => {
      const w = panels[0].offsetWidth;
      R = (w / 2) / Math.tan((STEP / 2) * Math.PI / 180) * 1.3;
      panels.forEach((p, i) => { p.style.transform = `rotateY(${i * STEP}deg) translateZ(${R}px)`; });
    };
    const renderRing = () => {
      ring.style.transform = `translateZ(${-R}px) rotateY(${st.a}deg)`;
      panels.forEach((p, i) => {
        const rel = Math.abs(i * STEP + st.a) / STEP;
        p.querySelector('.panel-dim').style.opacity = Math.min(.85, rel * .7).toFixed(3);
        const vis = Math.max(0, Math.min(1, 1.9 - rel)).toFixed(3);
        p.querySelectorAll(':scope > *').forEach(el => { el.style.opacity = vis; });
      });
      const idx = Math.max(0, Math.min(panels.length - 1, Math.round(-st.a / STEP)));
      if (idx !== active) {
        active = idx;
        details.forEach((d, i) => d.classList.toggle('is-active', i === idx));
        pcCur.textContent = String(idx + 1).padStart(2, '0');
        gsap.to(pcLine, { scaleX: (idx + 1) / panels.length, duration: .5, ease: 'expo.out' });
      }
    };
    layoutRing(); renderRing();
    const projTl = gsap.timeline({
      scrollTrigger: { trigger: '#projects', start: 'top top', end: () => '+=' + panels.length * 90 + '%', pin: true, scrub: .5, invalidateOnRefresh: true, onRefresh: () => { layoutRing(); renderRing(); } },
      onUpdate: renderRing
    });
    projTl.to(st, { a: 0, duration: .5 });
    panels.forEach((_, i) => { if (i) projTl.to(st, { a: -i * STEP, duration: 1, ease: 'power2.inOut' }).to(st, { a: -i * STEP, duration: .7 }); });
    gsap.from('.ring-stage', { y: 220, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#projects', start: 'top bottom', end: 'top top', scrub: 1 } });

    /* ===== LIVE BUILDS: horizontal cover-flow — cards turn to face you as they reach the centre ===== */
    const track = $('.builds-track');
    const builds = $$('.build');
    const bProg = $('.builds-progress i');
    const bs = { x: 0 };
    const travel = () => Math.max(0, track.scrollWidth - innerWidth);
    const flow = () => {
      track.style.transform = `translate3d(${bs.x.toFixed(1)}px,0,0)`;
      const mid = innerWidth / 2, span = innerWidth * (desk ? .5 : .8);
      builds.forEach(b => {
        const c = b.offsetLeft + b.offsetWidth / 2 + bs.x;
        const d = gsap.utils.clamp(-1.6, 1.6, (c - mid) / span);
        const ad = Math.abs(d);
        b.style.transform = `translate3d(0,${(ad * ad * 12).toFixed(1)}px,${(-ad * 240).toFixed(1)}px) rotateY(${(-d * 34).toFixed(2)}deg)`;
        b.style.opacity = (1 - Math.max(0, ad - .9) * 1.1).toFixed(3);
      });
    };
    gsap.to(bs, {
      x: () => -travel(), ease: 'none', onUpdate: flow,
      scrollTrigger: {
        trigger: '#builds', start: 'top top', end: () => '+=' + travel() * (desk ? 1.1 : 1.4), pin: true, scrub: .6, invalidateOnRefresh: true,
        onUpdate: s => { bProg.style.transform = `scaleX(${s.progress.toFixed(3)})`; },
        onRefresh: flow
      }
    });
    flow();
    gsap.from('.builds-head > *', { y: 30, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#builds', start: 'top 70%' } });

    /* ===== STACK: keyboard tilts toward you, keys rise ===== */
    // tilts toward you and settles nearly square (readable) when the board reaches mid-screen
    gsap.fromTo('.kb', { rotationX: desk ? 62 : 54, rotationZ: -9, y: 60 }, { rotationX: desk ? 26 : 24, rotationZ: 0, y: 0, ease: 'power1.out', scrollTrigger: { trigger: '.kb-stage', start: 'top bottom', end: 'center 55%', scrub: .5 } });
    const keys = $$('.key');
    ScrollTrigger.create({
      trigger: '.kb-stage', start: 'top 75%', once: true,
      onEnter: () => gsap.to(keys, { '--lift': desk ? '16px' : '10px', duration: .7, ease: 'back.out(2.2)', stagger: { each: .018, from: 'random' } })
    });
    let typer = null;
    ScrollTrigger.create({
      trigger: '.kb-stage', start: 'top 80%', end: 'bottom 10%',
      onToggle: self => {
        clearInterval(typer);
        if (self.isActive) typer = setInterval(() => {
          const k = keys[(Math.random() * keys.length) | 0];
          k.classList.add('is-typed');
          setTimeout(() => k.classList.remove('is-typed'), 150);
        }, 240);
      }
    });

    /* ===== CREDENTIALS: cards drop in from depth ===== */
    /* scroll-linked (reverses when scrolling back up); motion lives on the wrapper so the
       card itself stays free for the pointer tilt */
    $$('.cred-fly').forEach((w, i) => {
      gsap.fromTo(w, { z: -420, rotationX: 32, y: 90, opacity: 0 }, {
        z: 0, rotationX: 0, y: 0, opacity: 1, ease: 'power2.out',
        scrollTrigger: { trigger: w, start: 'top bottom', end: `top ${desk ? 62 - i * 5 : 70}%`, scrub: .6 }
      });
    });

    /* ===== CONTACT: the screen rises from the floor ===== */
    gsap.fromTo('.c-rig', { rotationX: 62, y: 160, scale: .86 }, { rotationX: 0, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 10%', scrub: 1 } });
    gsap.fromTo('.floor-shadow--c', { opacity: 0, scaleX: .6 }, { opacity: 1, scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top 70%', end: 'top 10%', scrub: 1 } });

    /* section headings */
    $$('.stack-head, .creds-head').forEach(h => gsap.from(h.children, { y: 40, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } }));

    return () => { clearInterval(typer); };
  });

  /* ---- credential cards: pointer tilt + foil ---- */
  if (fine) $$('.cred').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.classList.add('is-tilting');
      c.style.setProperty('--ry', ((px - .5) * 16).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((.5 - py) * 12).toFixed(2) + 'deg');
      c.style.setProperty('--fx', (px * 100).toFixed(1) + '%');
      c.style.setProperty('--fy', (py * 100).toFixed(1) + '%');
    });
    c.addEventListener('pointerleave', () => {
      c.classList.remove('is-tilting');
      c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg');
    });
  });

  /* ---- active nav link ---- */
  const links = $$('.nav-links a');
  links.forEach(a => {
    const sec = $(a.getAttribute('href'));
    if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: s => a.classList.toggle('is-active', s.isActive) });
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
