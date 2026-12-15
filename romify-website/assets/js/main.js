/* Romify Collectives — site logic: trip slider, filters, enquiry form, menu.
   Contact number for WhatsApp is set in WA below. */
(function(){
  const WA = "919656139659";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const goTo = el => window.romifyScroll ? window.romifyScroll(el) : el.scrollIntoView();

  /* Seeded random numbers, used by the painted banner fallback */
  const rng = seed => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };

  /* Trips come from assets/js/trips-data.js */
  const TRIPS = (window.ROMIFY_TRIPS || []).slice();
  const TYPES = [["all","All trips"],["group","Group trips"],["custom","Custom holidays"],["bike","Bike rides"],["trek","Trekking"],["solo","Solo trips"]];
  const LABEL = {group:"Group trip", custom:"Custom holiday", bike:"Bike ride", trek:"Trekking", solo:"Solo trip"};
  const inr = n => "₹" + n.toLocaleString("en-IN");
  const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const fmtDate = d => d ? `${Number(d.slice(8))} ${MON.at(Number(d.slice(5,7))-1)} ${d.slice(0,4)}` : "Your dates";
  document.querySelectorAll("[data-trip-count]").forEach(e => { e.textContent = TRIPS.length; e.dataset.count = TRIPS.length; });

  /* ===== Banner scene: misty Western Ghats sunrise, painted on canvas.
     Replaced automatically by a photo when one is present (img#heroPhoto). ===== */
  (function(){
    const cv = document.getElementById("sceneCanvas"); if(!cv) return;
    const ctx = cv.getContext("2d");
    function noise1(seed){ const r = rng(seed), pts = Array.from({length:65}, () => r());
      return x => { const i = Math.floor(x), f = x - i, a = pts.at(i % 64), b = pts.at((i + 1) % 64), u = f*f*(3-2*f); return a + (b - a) * u; }; }
    function fbm(n, x){ let v = 0, amp = .55, fr = 1; for(let o=0;o<5;o++){ v += amp * n(x*fr + o*7.3); amp *= .5; fr *= 2.1; } return v; }
    function draw(){
      const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
      if(!W || !H) return;
      cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
      const hz = H*.5, sunX = W*.68;
      // sky
      let g = ctx.createLinearGradient(0,0,0,hz+40);
      g.addColorStop(0,"#25304A"); g.addColorStop(.35,"#6A5C78"); g.addColorStop(.62,"#D98C76"); g.addColorStop(.85,"#F7B36E"); g.addColorStop(1,"#FFD9A0");
      ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
      // sun glow
      g = ctx.createRadialGradient(sunX,hz,0,sunX,hz,W*.55);
      g.addColorStop(0,"rgba(255,244,214,1)"); g.addColorStop(.05,"rgba(255,226,170,.95)"); g.addColorStop(.18,"rgba(255,180,110,.45)"); g.addColorStop(.5,"rgba(250,140,100,.12)"); g.addColorStop(1,"rgba(250,140,100,0)");
      ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
      // thin clouds
      const cr = rng(77);
      for(let i=0;i<14;i++){ const y = H*(.12 + cr()*.28), x = cr()*W, w = W*(.15+cr()*.3), h = 6+cr()*14;
        g = ctx.createRadialGradient(x,y,0,x,y,w/2); g.addColorStop(0,`rgba(255,${190+cr()*40|0},${160+cr()*40|0},${.16+cr()*.18})`); g.addColorStop(1,"rgba(255,200,170,0)");
        ctx.save(); ctx.translate(x,y); ctx.scale(1,h/w*2); ctx.translate(-x,-y); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x,y,w/2,0,7); ctx.fill(); ctx.restore(); }
      // light rays
      ctx.save(); ctx.globalCompositeOperation = "screen";
      for(let i=0;i<9;i++){ const a = -Math.PI/2 - .9 + i*.22 + Math.sin(i*3.1)*.05;
        g = ctx.createLinearGradient(sunX,hz,sunX+Math.cos(a)*H,hz+Math.sin(a)*H); g.addColorStop(0,"rgba(255,220,170,.10)"); g.addColorStop(1,"rgba(255,220,170,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sunX,hz); ctx.lineTo(sunX+Math.cos(a-.035)*H*1.4,hz+Math.sin(a-.035)*H*1.4); ctx.lineTo(sunX+Math.cos(a+.035)*H*1.4,hz+Math.sin(a+.035)*H*1.4); ctx.fill(); }
      ctx.restore();
      // ridges, far to near, with atmospheric haze and mist between
      const layers = [
        {y:.50, amp:.07, sc:2.2, top:"#B98F95", bot:"#C9A49A", seed:3},
        {y:.55, amp:.09, sc:2.8, top:"#8E7B8E", bot:"#A99098", seed:5},
        {y:.61, amp:.10, sc:3.2, top:"#64707F", bot:"#7E8590", seed:8},
        {y:.68, amp:.11, sc:3.6, top:"#45605F", bot:"#56706B", seed:11},
        {y:.77, amp:.10, sc:4.2, top:"#2F4E45", bot:"#3B5A4D", seed:14},
        {y:.88, amp:.09, sc:5.0, top:"#1E3A30", bot:"#24432F", seed:19}
      ];
      layers.forEach((L,li) => {
        const n = noise1(L.seed), base = H*L.y, pts = [];
        for(let x=0;x<=W+8;x+=4){ const v = fbm(n, x/W*L.sc); pts.push([x, base - v*H*L.amp*1.6 + (li===0? Math.max(0,1-Math.abs(x-sunX)/(W*.3))*0 : 0)]); }
        g = ctx.createLinearGradient(0,base-H*L.amp*1.6,0,H); g.addColorStop(0,L.top); g.addColorStop(.45,L.bot); g.addColorStop(1,L.bot);
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0,H); pts.forEach(([x,y]) => ctx.lineTo(x,y)); ctx.lineTo(W,H); ctx.fill();
        // rim light on ridge tops facing the sun
        ctx.save(); ctx.strokeStyle = `rgba(255,${200-li*12},${150-li*10},${.35-li*.05})`; ctx.lineWidth = 1.2; ctx.beginPath(); pts.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.stroke(); ctx.restore();
        // forest texture on nearer ridges
        if(li >= 3){ const tr = rng(L.seed*13); ctx.fillStyle = li===5 ? "rgba(10,30,22,.28)" : "rgba(20,45,38,.18)";
          for(let k=0;k<(li===5?1400:800);k++){ const x = tr()*W, idx = Math.min(pts.length-1, Math.round(x/4)), y0 = pts.at(idx)[1] + tr()*H*.07 + 2, r = (li===5?2:1.4) + tr()*(li===5?2.6:1.6); ctx.beginPath(); ctx.arc(x,y0,r,0,7); ctx.fill(); } }
        // tea rows on the nearest ridge
        if(li === 5){ ctx.save(); ctx.strokeStyle = "rgba(120,160,95,.22)"; ctx.lineWidth = 2;
          for(let k=0;k<14;k++){ ctx.beginPath(); for(let x=0;x<=W;x+=8){ const idx = Math.min(pts.length-1, Math.round(x/4)), y = pts.at(idx)[1] + 14 + k*9 + Math.sin(x/70+k)*3; x ? ctx.lineTo(x,y) : ctx.moveTo(x,y); } ctx.stroke(); } ctx.restore();
          // shola tree silhouettes along the near crest
          const sr = rng(91); ctx.fillStyle = "#0F241C";
          for(let k=0;k<22;k++){ const x = sr()*W, idx = Math.min(pts.length-1, Math.round(x/4)), y = pts.at(idx)[1] + 4, h = 18 + sr()*34, w = h*(.35+sr()*.25);
            ctx.beginPath(); ctx.ellipse(x, y-h*.6, w, h*.45, 0, 0, 7); ctx.fill(); ctx.fillRect(x-1.5, y-h*.3, 3, h*.35); } }
        // mist band in front of this ridge
        if(li < 5){ const my = base + H*.015, mh = H*(.05 + li*.012), mn = noise1(L.seed+40);
          for(let x=0;x<W;x+=3){ const a = .10 + fbm(mn, x/W*3)*.32;
            g = ctx.createLinearGradient(0,my-mh,0,my+mh); g.addColorStop(0,"rgba(255,236,220,0)"); g.addColorStop(.5,`rgba(255,${232-li*6},${214-li*8},${a})`); g.addColorStop(1,"rgba(255,236,220,0)");
            ctx.fillStyle = g; ctx.fillRect(x,my-mh,3.5,mh*2); } }
      });
      // film grain for a photographic finish
      const gr = rng(5), img = ctx.getImageData(0,0,cv.width,cv.height), d = img.data;
      for(let i=0;i<d.length;i+=4){ const v = (gr()-.5)*14; d[i]+=v; d[i+1]+=v; d[i+2]+=v; }
      ctx.putImageData(img,0,0);
    }
    const photo = document.getElementById("heroPhoto");
    if(photo && photo.complete && photo.naturalWidth) return;
    draw();
    let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(draw, 200); });
  })();


  const state = {type:"all", sort:"rec"};
  const tabs = document.getElementById("tabs"), track = document.getElementById("track"), sortSel = document.getElementById("sortBy");
  tabs.innerHTML = TYPES.map(([k,l]) => `<button type="button" data-type="${k}" aria-pressed="${k==='all'}">${l}<span>${k==='all'?TRIPS.length:TRIPS.filter(t=>t.type===k).length}</span></button>`).join("");

  function render(){
    let list = TRIPS.filter(t => state.type === "all" || t.type === state.type);
    const last = v => v == null ? Infinity : v;
    if(state.sort === "price") list.sort((a,b) => last(a.price) - last(b.price));
    else if(state.sort === "date") list.sort((a,b) => last(a.date && Date.parse(a.date)) - last(b.date && Date.parse(b.date)));
    else list.sort((a,b) => a.rank - b.rank);
    track.innerHTML = list.map((t,i) => `
      <article class="ticket" style="animation-delay:${Math.min(i,4)*70}ms">
        <div class="ticket-art"><img src="${t.image}" alt="${t.name}" loading="lazy" decoding="async"><span class="badge">${LABEL[t.type]}</span>${t.date ? "" : `<span class="badge alt">Any dates</span>`}</div>
        <div class="perf" aria-hidden="true"></div>
        <div class="ticket-body">
          <div class="route" aria-hidden="true"><b>${t.from}</b><i></i><span>➝</span><i></i><b>${t.to}</b></div>
          <h3>${t.name}</h3>
          <div class="fields">
            <span>Region<b>${t.region}</b></span>
            <span>Duration<b>${t.days}</b></span>
            <span>Next departure<b>${fmtDate(t.date)}</b></span>
            <span>Starts from<b>${t.from === "YOU" ? "Your city" : "Kochi"}</b></span>
          </div>
          <div class="ticket-foot">
            <div class="price"><small>${t.price ? "From, per person" : "Price"}</small>${t.price ? inr(t.price) : "On request"}</div>
            <button type="button" data-enquire="${t.name}" data-kind="${LABEL[t.type]}">Enquire</button>
          </div>
        </div>
      </article>`).join("") || `<p class="empty">No trips here yet. Message us and we'll plan one.</p>`;
    track.scrollLeft = 0;
    updateUI();
  }
  tabs.addEventListener("click", e => {
    const b = e.target.closest("button[data-type]"); if(!b) return;
    setType(b.dataset.type); userTouched();
  });
  function setType(k){
    state.type = k;
    tabs.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x.dataset.type === k));
    render();
  }
  sortSel.addEventListener("change", () => { state.sort = sortSel.value; render(); userTouched(); });

  /* slider controls */
  const prev = document.getElementById("prev"), next = document.getElementById("next"), bar = document.getElementById("bar"), play = document.getElementById("play");
  const step = () => { const c = track.querySelector(".ticket"); return c ? c.getBoundingClientRect().width + 20 : 300; };
  const maxScroll = () => track.scrollWidth - track.clientWidth;
  function updateUI(){
    const m = maxScroll();
    prev.disabled = track.scrollLeft <= 4;
    next.disabled = track.scrollLeft >= m - 4;
    const vis = track.scrollWidth ? track.clientWidth / track.scrollWidth : 1;
    bar.style.width = Math.max(vis, m > 0 ? vis + (1 - vis) * (track.scrollLeft / m) : 1) * 100 + "%";
  }
  track.addEventListener("scroll", () => requestAnimationFrame(updateUI), {passive:true});
  prev.addEventListener("click", () => { track.scrollBy({left:-step()}); userTouched(); });
  next.addEventListener("click", () => { track.scrollBy({left:step()}); userTouched(); });
  track.addEventListener("keydown", e => { if(e.key === "ArrowRight"){ track.scrollBy({left:step()}); e.preventDefault(); } if(e.key === "ArrowLeft"){ track.scrollBy({left:-step()}); e.preventDefault(); } });
  addEventListener("resize", updateUI);

  /* auto-slide: advances every 4.5s, pauses on hover/focus, stops when the visitor takes over */
  let auto = !reduce, hovering = false, timer = null;
  function setPlay(on){
    auto = on; play.setAttribute("aria-pressed", on);
    play.querySelector("span").textContent = on ? "Pause" : "Auto-play";
    play.querySelector("svg").innerHTML = on ? '<rect x="2" y="2" width="3.5" height="10" rx="1" fill="currentColor"/><rect x="8.5" y="2" width="3.5" height="10" rx="1" fill="currentColor"/>' : '<path d="M3 2l9 5-9 5z" fill="currentColor"/>';
  }
  function userTouched(){ if(auto) setPlay(false); }
  play.addEventListener("click", () => setPlay(!auto));
  const slider = track.parentElement;
  slider.addEventListener("pointerenter", () => hovering = true);
  slider.addEventListener("pointerleave", () => hovering = false);
  track.addEventListener("touchstart", userTouched, {passive:true});
  timer = setInterval(() => {
    if(!auto || hovering || document.hidden || track.contains(document.activeElement)) return;
    const r = track.getBoundingClientRect(); if(r.bottom < 0 || r.top > innerHeight) return;
    if(track.scrollLeft >= maxScroll() - 4) track.scrollTo({left:0}); else track.scrollBy({left:step()});
  }, 4500);
  setPlay(auto);

  /* jump from "ways to travel" cards and footer links to a filtered slider */
  document.querySelectorAll("[data-jump],[data-jump-link]").forEach(el => el.addEventListener("click", e => {
    e.preventDefault();
    setType(el.dataset.jump || el.dataset.jumpLink); userTouched();
    goTo(document.getElementById("trips"));
  }));

  /* offsite art */

  /* enquiry form */
  const destSel = document.getElementById("f-dest"), typeSel = document.getElementById("f-type");
  TRIPS.forEach(t => destSel.insertAdjacentHTML("beforeend", `<option>${t.name}</option>`));
  destSel.insertAdjacentHTML("beforeend", `<option>Something custom</option>`);
  track.addEventListener("click", e => {
    const b = e.target.closest("[data-enquire]"); if(!b) return;
    destSel.value = b.dataset.enquire; typeSel.value = b.dataset.kind;
    goTo(document.getElementById("contact"));
    setTimeout(() => document.getElementById("f-name").focus({preventScroll:true}), 500);
  });
  document.querySelectorAll("a[data-type]").forEach(a => a.addEventListener("click", () => { typeSel.value = a.dataset.type; destSel.value = ""; }));
  document.getElementById("enquiry").addEventListener("submit", e => {
    e.preventDefault();
    const v = id => document.getElementById(id).value.trim();
    const err = document.getElementById("f-err");
    if(!v("f-name") || !v("f-phone")){ err.hidden = false; return; }
    err.hidden = true;
    const msg = ["Hi Romify! I'd like to plan a trip.", `Name: ${v("f-name")}`, `Phone: ${v("f-phone")}`, `Trip type: ${v("f-type")}`,
      `Trip: ${v("f-dest") || "Not sure yet"}`, `When: ${v("f-when") || "Flexible"}`, `Travellers: ${v("f-size") || "-"}`,
      v("f-msg") ? `Notes: ${v("f-msg")}` : ""].filter(Boolean).join("\n");
    document.getElementById("f-text").textContent = msg;
    document.getElementById("f-wa").href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    document.getElementById("f-out").hidden = false;
  });

  /* copy buttons */
  document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => {
    const fallback = () => { const s = b.previousElementSibling.querySelector("strong"); const rg = document.createRange(); rg.selectNodeContents(s); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg); b.textContent = "Selected"; };
    try { navigator.clipboard.writeText(b.dataset.copy).then(() => { b.textContent = "Copied"; setTimeout(() => b.textContent = "Copy", 1600); }, fallback); } catch(_) { fallback(); }
  }));

  /* mobile menu */
  const mb = document.getElementById("menuBtn"), nav = document.getElementById("nav");
  mb.addEventListener("click", () => { const o = !nav.classList.contains("open"); nav.classList.toggle("open", o); mb.setAttribute("aria-expanded", o); });
  nav.addEventListener("click", e => { if(e.target.closest("a")){ nav.classList.remove("open"); mb.setAttribute("aria-expanded", false); } });

  document.getElementById("yr").textContent = new Date().getFullYear();
  render();
})();
