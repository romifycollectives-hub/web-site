/* ===== Motion layer v4 =====
   GSAP 3.15.1 (ScrollTrigger, SplitText, DrawSVGPlugin) + Lenis 1.3.28 smooth scrolling.
   Full motion when the visitor allows it. With "reduce motion" switched on in the device settings,
   sections still fade in but nothing moves and scrolling stays native.
   If the libraries fail to load, the page shows exactly as it would without this layer. */
{
  const root = document.documentElement;
  const ready = () => root.classList.remove("gs-wait");

  if (!window.gsap || !window.ScrollTrigger) {
    ready();
  } else {
    gsap.registerPlugin(...[ScrollTrigger, window.SplitText, window.DrawSVGPlugin].filter(Boolean));
    gsap.defaults({ ease: "power3.out", duration: 0.9 });

    const $ = s => document.querySelector(s);
    const all = s => gsap.utils.toArray(s);
    // remove only what the motion layer set, so elements keep their own inline styles
    const CLEAR = "transform,translate,rotate,scale,opacity,visibility,transition";
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const hasSplit = !!window.SplitText, hasDraw = !!window.DrawSVGPlugin;
    const settled = new WeakSet(); // elements whose entrance has finished (safe to tilt)
    let introDone = false;

    /* Fade/rise groups of elements in as they enter. Jumping past a group (menu link, deep link)
       still reveals it, so nothing can stay hidden. */
    function reveal(targets, from = {}, { stagger = 0.09, start = "top 88%", duration, ease, onShow } = {}) {
      const els = all(targets);
      if (!els.length) return;
      // the start offset moves the element down, so trigger by where it will land, not where it waits
      if (from.y > 0) start = `${start}+=${from.y}`;
      const to = {};
      for (const k in from) if (!/^transform(Origin|Perspective)$/.test(k)) to[k] = /^scale/.test(k) ? 1 : 0;
      gsap.set(els, { ...from, autoAlpha: 0, transition: "none" });
      const done = new WeakSet();
      const show = batch => {
        batch = batch.filter(el => !done.has(el));
        if (!batch.length) return;
        batch.forEach(el => done.add(el));
        if (onShow) onShow(batch);
        gsap.to(batch, {
          ...to, autoAlpha: 1, duration, ease, overwrite: true, clearProps: CLEAR,
          stagger: { each: stagger, onComplete() { settled.add(this.targets()[0]); } }
        });
      };
      ScrollTrigger.batch(els, { start, onEnter: show, onLeave: show });
    }

    /* Draw stroke icons as they enter */
    function drawIcons(svgSel, start = "top 90%") {
      if (!hasDraw) return;
      const svgs = all(svgSel);
      const parts = s => s.querySelectorAll("path,circle,line,polyline,polygon,rect,ellipse");
      svgs.forEach(s => gsap.set(parts(s), { drawSVG: "0%" }));
      const done = new WeakSet();
      const go = batch => {
        batch = batch.filter(s => !done.has(s));
        batch.forEach(s => done.add(s));
        if (batch.length) gsap.to(batch.flatMap(s => [...parts(s)]), { drawSVG: "100%", duration: 1.4, stagger: 0.07, ease: "power2.inOut" });
      };
      ScrollTrigger.batch(svgs, { start, onEnter: go, onLeave: go });
    }

    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", calm: "(prefers-reduced-motion: reduce)", desk: "(min-width: 900px)" }, ctx => {
      const { motion, desk } = ctx.conditions;

      /* ---------- Reduced motion: gentle fades only ---------- */
      if (!motion) {
        reveal(".about-logo, .about-copy > *, .about-five, .about-quote, .about-values-head > *, .val, .about-close > *, .section-head > *, .adv, #journeys .trip-bar, #journeys .slider, .stats > div, .why, .offsite > div:first-child > *, #offsiteArt, .steps li, .reach-card, #planner, .finale .wrap > *, .foot-brand > *, .foot-cols > div", {}, { stagger: 0.05, duration: 0.6 });
        return;
      }

      const offs = [];
      const on = (el, type, fn, opts) => { el.addEventListener(type, fn, opts); offs.push(() => el.removeEventListener(type, fn, opts)); };
      root.classList.add("motion");
      if (finePointer) root.classList.add("tilt");

      /* ---------- Smooth scrolling (Lenis) wired into ScrollTrigger ---------- */
      let lenis = null, raf = null;
      if (window.Lenis) {
        lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), anchors: { offset: -76 }, allowNestedScroll: true });
        lenis.on("scroll", ScrollTrigger.update);
        raf = time => lenis.raf(time * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
        window.romifyScroll = el => lenis.scrollTo(el, { offset: -76 });
        window.romifyLenis = lenis;
      }

      /* ---------- Scroll progress bar + header that hides on the way down ---------- */
      gsap.to(".scroll-progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });
      const header = $(".top"), nav = $("#nav");
      const hideHeader = gsap.to(header, { yPercent: -100, duration: 0.4, ease: "power2.out", paused: true });
      ScrollTrigger.create({
        start: 0, end: "max",
        onUpdate(self) {
          const y = self.scroll();
          header.classList.toggle("is-scrolled", y > 10);
          if (y < 320 || nav.classList.contains("open")) hideHeader.reverse();
          else if (self.direction === 1) hideHeader.play(); else hideHeader.reverse();
        }
      });

      /* ---------- Hero ---------- */
      const banner = $(".banner"), h1 = $(".banner h1"), photo = $("#heroPhoto");
      const heroBtns = all(".hero-ctas .btn");
      const breathe = () => gsap.to(photo, { scale: 1.11, duration: 9, ease: "sine.inOut", repeat: -1, yoyo: true });
      if (!introDone) {
        // the swash sits outside the split so it can be drawn under the whole phrase once the letters land
        const swash = h1.querySelector(".swash");
        if (swash && hasSplit) swash.remove();
        const split = hasSplit ? SplitText.create(h1, { type: "lines,words,chars", mask: "lines", linesClass: "hl" }) : null;
        gsap.set(heroBtns, { transition: "none" });
        const intro = gsap.timeline({
          defaults: { ease: "power4.out" },
          onComplete() { introDone = true; breathe(); }
        });
        intro.fromTo(photo, { scale: 1.3 }, { scale: 1.06, duration: 2.8, ease: "power2.out" }, 0)
          .from(".banner .eyebrow", { y: 20, autoAlpha: 0, duration: 0.7 }, 0.2)
          .from(split ? split.chars : h1, { yPercent: 115, rotation: 7, duration: 1, stagger: 0.028 }, 0.3);
        if (split) intro.call(() => { split.revert(); if (swash) h1.querySelector("em").appendChild(swash); }, null, ">");
        if (swash && hasDraw) intro.fromTo(swash.querySelector("path"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.9, ease: "power2.inOut", immediateRender: false }, "<");
        intro.from(".banner-copy > p", { y: 24, autoAlpha: 0, duration: 0.8 }, "-=0.7")
          .from(heroBtns, { y: 24, autoAlpha: 0, scale: 0.94, stagger: 0.1, duration: 0.7, clearProps: CLEAR }, "-=0.55")
          .from(".quick button", { y: 16, autoAlpha: 0, stagger: 0.06, duration: 0.5 }, "-=0.45")
          .from(".coords", { autoAlpha: 0, x: 20, duration: 0.6 }, "<")
          // the compass spins and settles on north: "find your true north"
          .from(".coords svg", { rotation: -360, duration: 2, ease: "elastic.out(1, 0.4)" }, "<")
          .from(".scroll-cue", { autoAlpha: 0, y: -10, duration: 0.6 }, "<0.3")
          .from(".wa", { scale: 0, autoAlpha: 0, duration: 0.8, ease: "back.out(2)", clearProps: CLEAR }, "<");
      } else {
        gsap.set(photo, { scale: 1.06 });
        breathe();
      }
      if (finePointer) { // the photo drifts gently against the pointer
        const px = gsap.quickTo(photo, "x", { duration: 1.2, ease: "power3" });
        const py = gsap.quickTo(photo, "y", { duration: 1.2, ease: "power3" });
        on(banner, "pointermove", e => {
          const r = banner.getBoundingClientRect();
          px(((e.clientX - r.left) / r.width - 0.5) * -30);
          py(((e.clientY - r.top) / r.height - 0.5) * -20);
        });
        on(banner, "pointerleave", () => { px(0); py(0); });
      }
      const heroST = () => ({ trigger: banner, start: "top top", end: "bottom top", scrub: true });
      gsap.to("#bannerMedia", { yPercent: 22, ease: "none", scrollTrigger: heroST() });
      gsap.to(".banner .wrap", { y: -100, opacity: 0.15, ease: "none", scrollTrigger: heroST() });
      gsap.fromTo(".scroll-cue", { autoAlpha: 1 }, { autoAlpha: 0, immediateRender: false, scrollTrigger: { trigger: banner, start: "top top", end: "+=160", scrub: true } });

      /* ---------- Destinations marquee: speeds up and flips with your scroll ---------- */
      const tick = $(".ticker-track");
      if (tick) {
        const orig = tick.innerHTML;
        tick.innerHTML = orig + orig;
        offs.push(() => { tick.innerHTML = orig; });
        const loop = gsap.to(tick, { xPercent: -50, ease: "none", duration: 40, repeat: -1, paused: true });
        loop.totalTime(loop.duration() * 100); // room to run backwards
        const skew = gsap.quickTo(tick, "skewX", { duration: 0.5, ease: "power3" });
        let calm;
        ScrollTrigger.create({
          trigger: ".ticker", start: "top bottom", end: "bottom top",
          onToggle: self => self.isActive ? loop.resume() : loop.pause(),
          onUpdate(self) {
            const v = self.getVelocity(), dir = self.direction;
            gsap.to(loop, { timeScale: dir * gsap.utils.clamp(1, 7, 1 + Math.abs(v) / 250), duration: 0.2, overwrite: true });
            skew(gsap.utils.clamp(-14, 14, v / -120));
            clearTimeout(calm);
            calm = setTimeout(() => { skew(0); gsap.to(loop, { timeScale: dir, duration: 1.2, overwrite: true }); }, 140);
          }
        });
      }

      /* ---------- Headings: lines slide up from behind a mask ---------- */
      const heads = all(".section-head h2, .offsite h2, .finale h2");
      if (hasSplit) {
        heads.forEach(h => SplitText.create(h, {
          type: "lines", mask: "lines", linesClass: "ln", autoSplit: true,
          onSplit: self => gsap.from(self.lines, {
            yPercent: 115, duration: 1.1, stagger: 0.12, ease: "power4.out",
            scrollTrigger: { trigger: h, start: "top 88%", toggleActions: "play complete none none" }
          })
        }));
      } else reveal(heads, { y: 30 });
      reveal(".section-head > :not(h2)", { y: 24 });

      /* ---------- Choose your adventure: picture cards rise in, pictures drift with scroll ---------- */
      reveal(".adv", { y: 90, scale: 0.94 }, { stagger: 0.09, duration: 1.1, ease: "power4.out" });
      all(".adv img").forEach(img => gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));

      /* ---------- Trips: tickets deal in; re-dealt when you filter or sort ---------- */
      reveal("#journeys .trip-bar, #journeys .slide-ctrl, #journeys .fine", { y: 24 });
      const track = $("#track"), tabs = $("#tabs");
      const dealt = new WeakSet();
      let sliderSeen = false;
      const deal = cards => {
        cards = cards.filter(c => !dealt.has(c));
        cards.forEach(c => dealt.add(c));
        if (!cards.length) return;
        gsap.fromTo(cards, { x: 140, rotation: 4, autoAlpha: 0 }, {
          x: 0, rotation: 0, autoAlpha: 1, duration: 1, ease: "power4.out", clearProps: CLEAR,
          stagger: { each: 0.08, onComplete() { settled.add(this.targets()[0]); } }
        });
      };
      gsap.set(track.querySelectorAll(".ticket"), { autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: track, start: "top 85%",
        onEnter: () => { sliderSeen = true; deal([...track.querySelectorAll(".ticket")]); },
        onLeave: () => { sliderSeen = true; deal([...track.querySelectorAll(".ticket")]); }
      });
      const ticketObserver = new MutationObserver(() => {
        const fresh = [...track.querySelectorAll(".ticket")];
        if (sliderSeen) deal(fresh); else gsap.set(fresh, { autoAlpha: 0 });
      });
      ticketObserver.observe(track, { childList: true });
      offs.push(() => ticketObserver.disconnect());
      on($("#scope"), "click", e => {
        const b = e.target.closest("button");
        if (b) gsap.fromTo(b, { scale: 0.86 }, { scale: 1, duration: 0.6, ease: "back.out(3)", clearProps: "transform" });
      });
      on(tabs, "click", e => {
        const b = e.target.closest("button");
        if (b) gsap.fromTo(b, { scale: 0.86 }, { scale: 1, duration: 0.6, ease: "back.out(3)", clearProps: "transform" });
      });

      /* ---------- Why band: numbers count up, tiles and icons draw in ---------- */
      reveal(".stats > div", { y: 30 }, {
        stagger: 0.1,
        onShow: batch => batch.forEach(d => d.querySelectorAll("[data-count]").forEach(n =>
          gsap.fromTo(n, { textContent: 0 }, { textContent: +n.dataset.count, duration: 1.8, ease: "power2.out", snap: { textContent: 1 } })))
      });
      reveal(".why", { y: 50 });
      reveal(".why > div > h3, .why > div > p", { y: 18 }, { stagger: 0.05 });
      drawIcons(".why svg");

      /* ---------- Corporate offsites: the picture opens up, the sun rises, the fire flickers ---------- */
      reveal(".offsite > div:first-child > :not(ul):not(h2)", { y: 24 });
      reveal(".offsite li", { x: -30 }, { stagger: 0.08 });
      const art = $("#offsiteArt"), artSvg = art && art.querySelector("svg, img");
      if (artSvg) {
        const scrubArt = { trigger: art, start: "top 92%", end: "center 55%", scrub: 1 };
        gsap.fromTo(art, { clipPath: "inset(16% 12% 16% 12% round 22px)" }, { clipPath: "inset(0% 0% 0% 0% round 22px)", ease: "none", scrollTrigger: { ...scrubArt } });
        gsap.fromTo(artSvg, { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { ...scrubArt } });
        const sun = artSvg.querySelector("circle");
        if (sun) gsap.fromTo(sun, { y: 80 }, { y: -8, ease: "none", scrollTrigger: { trigger: art, start: "top bottom", end: "bottom 30%", scrub: 1 } });
        const tents = [...artSvg.querySelectorAll("polygon")].slice(-6);
        gsap.from(tents, { scale: 0, transformOrigin: "50% 100%", duration: 0.8, stagger: 0.1, ease: "back.out(2.2)", scrollTrigger: { trigger: art, start: "top 70%", toggleActions: "play complete none none" } });
        const fire = [...artSvg.querySelectorAll("path")].filter(p => /F46E64|FFB057/i.test(p.getAttribute("fill") + p.getAttribute("stroke")));
        gsap.to(fire, { scaleY: "random(0.8, 1.35)", scaleX: "random(0.85, 1.1)", transformOrigin: "50% 100%", duration: 0.14, repeat: -1, yoyo: true, repeatRefresh: true, ease: "sine.inOut" });
      }

      /* ---------- About us: the logo builds itself, five routes meet ---------- */
      const aboutLogo = $("#aboutLogo");
      if (aboutLogo) {
        const L = sel => aboutLogo.querySelectorAll(sel);
        const logoTl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        logoTl
          .from(L(".about-disc"), { scale: 0.6, autoAlpha: 0, duration: 1.1, ease: "expo.out" }, 0)
          .from(L(".lg-sun"), { y: 240, duration: 1.6, ease: "power2.out" }, 0.1)
          .from(L(".lg-mountains, .lg-streaks"), { y: 70, autoAlpha: 0, duration: 1.1 }, 0.35)
          .from(L(".lg-tri"), { y: -190, autoAlpha: 0, duration: 1, ease: "bounce.out" }, 0.8)
          .from(L(".lg-tri-in"), { scale: 0, transformOrigin: "50% 100%", duration: 0.6, ease: "back.out(2.6)" }, 1.45)
          .from(L(".lg-sand"), { scaleX: 0.2, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.9 }, 1.0)
          .from(L(".lg-river-wipe"), { attr: { width: 0 }, duration: 1.3, ease: "power2.inOut" }, 1.2)
          .from(L(".lg-grass-part"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.5, stagger: 0.012, ease: "back.out(2)" }, 1.45)
          .from(L(".lg-trees-part"), { scale: 0, transformOrigin: "50% 100%", duration: 0.65, stagger: { each: 0.035, from: "edges" }, ease: "back.out(2.2)" }, 1.5)
          .from(L(".lg-people-part"), { y: 26, autoAlpha: 0, duration: 0.55, stagger: 0.09 }, 1.85)
          .from(L(".lg-letter"), { y: 46, autoAlpha: 0, duration: 0.65, stagger: 0.07, ease: "back.out(1.8)" }, 2.0)
          .from(L(".lg-tag"), { y: 14, autoAlpha: 0, duration: 0.6 }, 2.5);
        ScrollTrigger.create({ trigger: aboutLogo, start: "top 78%", once: true, onEnter: () => logoTl.play(), onLeave: () => logoTl.progress(1) });

        // compass ring: slow constant turn, nudged by scrolling
        const ring = aboutLogo.querySelector(".about-ring");
        gsap.to(ring, { rotation: 360, duration: 90, repeat: -1, ease: "none" });
        gsap.fromTo(L(".about-disc"), { rotation: -25 }, { rotation: 25, ease: "none", scrollTrigger: { trigger: aboutLogo, start: "top bottom", end: "bottom top", scrub: 1 } });

        // after it has built: the sun breathes, the trees sway a little
        logoTl.eventCallback("onComplete", () => {
          gsap.to(L(".lg-sun"), { scale: 1.025, transformOrigin: "50% 100%", duration: 3, repeat: -1, yoyo: true, ease: "sine.inOut" });
          gsap.to(L(".lg-trees-part"), { rotation: "random(-2.5, 2.5)", transformOrigin: "50% 100%", duration: "random(2, 3.4)", repeat: -1, yoyo: true, repeatRefresh: true, ease: "sine.inOut" });
        });

        // clicking "About" replays the logo build once the page has glided there
        on(document, "click", e => {
          const a = e.target.closest && e.target.closest('a[href="#about"]');
          if (!a) return;
          gsap.killTweensOf(L(".lg-sun, .lg-trees-part"));
          gsap.set(L(".lg-sun, .lg-trees-part"), { scale: 1, rotation: 0 });
          logoTl.pause(0);
          gsap.delayedCall(0.9, () => logoTl.play(0));
        });
        // a small bounce when the logo is tapped or hovered
        on(aboutLogo, "pointerenter", () => gsap.fromTo(L(".lg-tri, .lg-tri-in"), { y: 0 }, { y: -14, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out", overwrite: "auto" }));
      }

      reveal(".about-copy > *", { y: 34 }, { stagger: 0.08 });

      const five = $(".five-map");
      if (five) {
        const lines = five.querySelectorAll(".five-line"), dots = five.querySelectorAll(".five-dots circle"), meet = five.querySelector(".five-meet");
        const fiveTl = gsap.timeline({ paused: true });
        fiveTl.from(dots, { scale: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.12, ease: "back.out(3)" }, 0);
        if (hasDraw) fiveTl.from(lines, { drawSVG: "0%", duration: 1.5, stagger: 0.15, ease: "power2.inOut" }, 0.3);
        fiveTl.from(meet, { scale: 0, transformOrigin: "50% 50%", duration: 0.7, ease: "back.out(2.4)" }, hasDraw ? 1.8 : 0.6)
              .from(".five-words b, .five-words", { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.12 }, hasDraw ? 1.9 : 0.7);
        ScrollTrigger.create({ trigger: five, start: "top 80%", once: true, onEnter: () => fiveTl.play(), onLeave: () => fiveTl.progress(1) });
        gsap.to(meet, { scale: 1.06, transformOrigin: "50% 50%", duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 3 });
      }

      reveal(".about-quote", { y: 40, scale: 0.96 });
      reveal(".about-values-head > *", { y: 24 }, { stagger: 0.08 });
      reveal(".val", { y: 50, rotationX: -25, transformPerspective: 800 }, { stagger: 0.1 });
      drawIcons(".val svg");
      reveal(".about-close > *", { y: 30 }, { stagger: 0.1 });

      /* ---------- How it works ---------- */
      const steps = all(".steps li");
      if (desk) { // pinned: the rail fills and each step lights up in turn
        gsap.set(".steps", { "--rail": 0 });
        const stepsTl = gsap.timeline({
          scrollTrigger: { trigger: $(".steps").closest("section"), start: "center center", end: "+=110%", pin: true, scrub: 1, anticipatePin: 1, refreshPriority: 1 }
        });
        stepsTl.to(".steps", { "--rail": 1, ease: "none", duration: 3 }, 0);
        steps.forEach((li, i) => stepsTl.fromTo(li, { autoAlpha: 0.25, y: 50, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: "power2.out" }, 0.1 + i));
      } else {
        reveal(steps, { y: 40 }, { stagger: 0.12 });
      }

      /* ---------- Plan with us, closing band, footer ---------- */
      reveal(".reach-card", { y: 50, rotationX: -20, transformPerspective: 800 }, { stagger: 0.08 });
      reveal("#planner", { y: 60 });
      reveal(".finale .wrap > *", { y: 40 }, { stagger: 0.1 });
      const fin = $(".finale");
      if (fin) gsap.fromTo(".finale > img", { scale: 1.25, yPercent: -8 }, { scale: 1, yPercent: 8, ease: "none", scrollTrigger: { trigger: fin, start: "top bottom", end: "bottom top", scrub: true } });
      /* ---------- Footer: logo pops, columns rise, the ROMIFY word draws itself then fills with the photo ---------- */
      reveal(".foot-brand > *, .foot-cols > div", { y: 36 }, { stagger: 0.08, start: "top 96%" });
      const fw = $("#footWord");
      if (fw) {
        const outline = fw.querySelector(".fw-outline"), fill = fw.querySelector(".fw-fill"), pan = fw.querySelector(".fw-pan");
        gsap.set(outline, { strokeDashoffset: 3200, opacity: 1 });
        gsap.set(fill, { attr: { y: 250 } });
        const wordTl = gsap.timeline({ paused: true });
        wordTl.to(outline, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" })
              .to(fill, { attr: { y: 0 }, duration: 1.6, ease: "power3.inOut" }, 1.1)
              .to(outline, { opacity: 0, duration: 0.9, ease: "power1.out" }, ">-0.2"); // the drawn outline hands over to the photo
        ScrollTrigger.create({ trigger: fw, start: "top 92%", once: true, onEnter: () => wordTl.play(), onLeave: () => wordTl.progress(1) });
        // the photo inside the letters drifts as you scroll and follows the pointer
        gsap.fromTo(pan, { y: 40 }, { y: -40, ease: "none", scrollTrigger: { trigger: fw, start: "top bottom", end: "bottom bottom", scrub: true } });
        if (finePointer) {
          const fx = gsap.quickTo(pan, "x", { duration: 1, ease: "power3" });
          on(fw, "pointermove", e => { const r = fw.getBoundingClientRect(); fx(((e.clientX - r.left) / r.width - 0.5) * -80); });
          on(fw, "pointerleave", () => fx(0));
        }
      }

      /* ---------- Pointer micro-interactions (mouse/trackpad only) ---------- */
      if (finePointer) {
        // cards tilt toward the pointer
        const tilts = new WeakMap();
        const tiltFor = el => {
          let t = tilts.get(el);
          if (!t) {
            gsap.set(el, { transformPerspective: 800 });
            const q = p => gsap.quickTo(el, p, { duration: 0.5, ease: "power3" });
            t = { rx: q("rotationX"), ry: q("rotationY"), y: q("y") };
            tilts.set(el, t);
          }
          return t;
        };
        let tilted = null;
        const untilt = () => { if (tilted && tilts.has(tilted)) { const t = tilts.get(tilted); t.rx(0); t.ry(0); t.y(0); } tilted = null; };
        on(document, "pointermove", e => {
          const el = e.target.closest ? e.target.closest(".adv, .ticket, .reach-card") : null;
          if (el !== tilted) untilt();
          if (!el || !settled.has(el)) return;
          tilted = el;
          const r = el.getBoundingClientRect(), t = tiltFor(el);
          t.ry(((e.clientX - r.left) / r.width - 0.5) * 12);
          t.rx(((e.clientY - r.top) / r.height - 0.5) * -12);
          t.y(-6);
        });
        on(document, "pointerleave", untilt);

        // magnetic buttons
        all(".btn, .arrows button, .wa").forEach(b => {
          const xTo = gsap.quickTo(b, "x", { duration: 0.6, ease: "power3" });
          const yTo = gsap.quickTo(b, "y", { duration: 0.6, ease: "power3" });
          on(b, "pointermove", e => {
            const r = b.getBoundingClientRect();
            xTo((e.clientX - r.left - r.width / 2) * 0.3);
            yTo((e.clientY - r.top - r.height / 2) * 0.4);
          });
          on(b, "pointerleave", () => { xTo(0); yTo(0); });
        });

        // soft cursor ring that grows over things you can click
        const ring = document.createElement("div");
        ring.className = "cursor";
        ring.setAttribute("aria-hidden", "true");
        document.body.appendChild(ring);
        offs.push(() => ring.remove());
        const cx = gsap.quickTo(ring, "x", { duration: 0.35, ease: "power3" });
        const cy = gsap.quickTo(ring, "y", { duration: 0.35, ease: "power3" });
        const grow = gsap.quickTo(ring, "scale", { duration: 0.35, ease: "power3" });
        let ringOn = false;
        on(window, "pointermove", e => {
          if (!ringOn) { gsap.set(ring, { x: e.clientX, y: e.clientY }); gsap.to(ring, { opacity: 1, duration: 0.3 }); ringOn = true; }
          cx(e.clientX); cy(e.clientY);
        });
        on(document, "pointerover", e => grow(e.target.closest && e.target.closest("a, button, select, input, textarea, label, .adv, .ticket, .chip") ? 1.9 : 1));
        on(document.documentElement, "pointerleave", () => { gsap.to(ring, { opacity: 0, duration: 0.3 }); ringOn = false; });
      }

      // layout depends on web fonts; recalculate trigger positions once they arrive
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());

      return () => {
        offs.forEach(off => off());
        if (lenis) { gsap.ticker.remove(raf); lenis.destroy(); gsap.ticker.lagSmoothing(500, 33); delete window.romifyScroll; delete window.romifyLenis; }
        root.classList.remove("motion", "tilt");
      };
    });

    ready();
  }
}
