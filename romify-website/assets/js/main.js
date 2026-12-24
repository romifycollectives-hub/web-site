/* Romify Collectives — site logic:
   featured journeys (filters, sort, slider), "View journey" page, trip planner, menu.
   WhatsApp number and email are set in WA and EMAIL below. */
(function(){
  const WA = "919656139659";
  const EMAIL = "romifycollectives@gmail.com";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const goTo = el => window.romifyScroll ? window.romifyScroll(el) : el.scrollIntoView({behavior: reduce ? "auto" : "smooth"});
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  /* Seeded random numbers, used by the painted banner fallback */
  const rng = seed => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };

  /* Journeys come from assets/js/trips-data.js */
  const TRIPS = (window.ROMIFY_TRIPS || []).slice();
  const DEF = window.ROMIFY_DEFAULTS || {includes: [], excludes: []};
  const KINDS = {
    bike:      {tab: "Motorcycle Expeditions", one: "Motorcycle Expedition"},
    trek:      {tab: "Trekking & Nature",      one: "Trekking & Nature"},
    group:     {tab: "Group Adventures",       one: "Group Adventure"},
    solo:      {tab: "Solo Travel",            one: "Solo Travel"},
    custom:    {tab: "Custom Holidays",        one: "Custom Holiday"},
    corporate: {tab: "Corporate Journeys",     one: "Corporate Journey"}
  };
  const START = {COK: "Kochi", YOU: "Your city", BAG: "Bagdogra"};
  const inr = n => "₹" + n.toLocaleString("en-IN");
  const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  // a departure date that has already passed shows "New dates soon" and is ignored when sorting by date
  const today = new Date(); today.setHours(0, 0, 0, 0);
  TRIPS.forEach(t => { if (t.date && Date.parse(t.date) < today.getTime()) { t.pastDate = t.date; t.date = null; t.soon = true; } });
  const fmtDate = (d, t) => d ? `${Number(d.slice(8))} ${MON.at(Number(d.slice(5,7))-1)} ${d.slice(0,4)}` : (t && t.soon ? "New dates soon" : "Your dates");
  const monthOf = d => d ? `${MONTHS.at(Number(d.slice(5,7))-1)} ${d.slice(0,4)}` : "";
  $$("[data-trip-count]").forEach(e => { e.textContent = TRIPS.length; e.dataset.count = TRIPS.length; });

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


  /* =====================================================================
     FEATURED JOURNEYS: type tabs + Domestic/International + sort + slider
     ===================================================================== */
  const state = {type: "all", scope: "all", sort: "rec"};
  const tabs = $("#tabs"), scopeBox = $("#scope"), track = $("#track"), sortSel = $("#sortBy"), countEl = $("#journeyCount");
  const TAB_ORDER = ["all", "bike", "trek", "group", "solo", "custom"];
  function drawTabs(){
    const inScope = TRIPS.filter(t => state.scope === "all" || t.scope === state.scope);
    tabs.innerHTML = TAB_ORDER.map(k => {
      const n = k === "all" ? inScope.length : inScope.filter(t => t.type === k).length;
      return `<button type="button" data-type="${k}" aria-pressed="${k === state.type}"${n ? "" : " disabled"}>${k === "all" ? "All journeys" : KINDS[k].tab}<span>${n}</span></button>`;
    }).join("");
  }
  function card(t){
    const intl = t.scope === "international";
    return `
      <article class="ticket" data-name="${esc(t.name)}">
        <button class="ticket-art" type="button" data-view="${esc(t.name)}" aria-label="View journey: ${esc(t.name)}">
          <img src="${esc(t.image)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">
          <span class="badge">${KINDS[t.type].one}</span>${intl ? `<span class="badge alt">International</span>` : (t.date || t.soon ? "" : `<span class="badge alt">Any dates</span>`)}
        </button>
        <div class="perf" aria-hidden="true"></div>
        <div class="ticket-body">
          <div class="route" aria-hidden="true"><b>${esc(t.from)}</b><i></i><span>➝</span><i></i><b>${esc(t.to)}</b></div>
          <h3>${esc(t.name)}</h3>
          <p class="loc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="2.4" fill="currentColor"/></svg>${esc(t.region)}</p>
          <div class="fields">
            <span>Duration<b>${esc(t.days)}</b></span>
            <span>Activity<b>${esc(t.activity || KINDS[t.type].one)}</b></span>
            <span>Next departure<b>${fmtDate(t.date, t)}</b></span>
            <span>Starts from<b>${START[t.from] || esc(t.from)}</b></span>
          </div>
          <div class="ticket-foot">
            <div class="price"><small>${t.price ? "From, per person" : "Price"}</small>${t.price ? inr(t.price) : "On request"}</div>
            <button type="button" class="view-btn" data-view="${esc(t.name)}">View journey <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </article>`;
  }
  function render(){
    let list = TRIPS.filter(t => (state.type === "all" || t.type === state.type) && (state.scope === "all" || t.scope === state.scope));
    const last = v => v == null ? Infinity : v;
    if(state.sort === "price") list.sort((a,b) => last(a.price) - last(b.price));
    else if(state.sort === "date") list.sort((a,b) => last(a.date && Date.parse(a.date)) - last(b.date && Date.parse(b.date)));
    else list.sort((a,b) => a.rank - b.rank);
    track.innerHTML = list.map(card).join("") || `<div class="empty"><p>No ${state.type === "all" ? "" : KINDS[state.type].tab.toLowerCase() + " "}journeys here yet.</p><button type="button" class="btn btn-line" data-plan="${state.type === "all" ? "custom" : state.type}">Ask us to plan one</button></div>`;
    if (countEl) countEl.textContent = `${list.length} ${list.length === 1 ? "journey" : "journeys"}`;
    track.scrollLeft = 0;
    updateUI();
  }
  function setType(k){ state.type = TAB_ORDER.includes(k) ? k : "all"; drawTabs(); render(); }
  function setScope(s){
    state.scope = s;
    $$("button", scopeBox).forEach(b => b.setAttribute("aria-pressed", b.dataset.scope === s));
    if (state.type !== "all" && !TRIPS.some(t => t.type === state.type && (s === "all" || t.scope === s))) state.type = "all";
    drawTabs(); render();
  }
  tabs.addEventListener("click", e => { const b = e.target.closest("button[data-type]"); if (b && !b.disabled) { setType(b.dataset.type); userTouched(); } });
  scopeBox.addEventListener("click", e => { const b = e.target.closest("button[data-scope]"); if (b) { setScope(b.dataset.scope); userTouched(); } });
  sortSel.addEventListener("change", () => { state.sort = sortSel.value; render(); userTouched(); });

  /* slider controls */
  const prev = $("#prev"), next = $("#next"), bar = $("#bar"), play = $("#play");
  const step = () => { const c = $(".ticket", track); return c ? c.getBoundingClientRect().width + 20 : 300; };
  const maxScroll = () => track.scrollWidth - track.clientWidth;
  function updateUI(){
    const m = maxScroll();
    prev.disabled = track.scrollLeft <= 4;
    next.disabled = track.scrollLeft >= m - 4;
    const vis = track.scrollWidth ? track.clientWidth / track.scrollWidth : 1;
    bar.style.width = Math.max(vis, m > 0 ? vis + (1 - vis) * (track.scrollLeft / m) : 1) * 100 + "%";
  }
  track.addEventListener("scroll", () => requestAnimationFrame(updateUI), {passive: true});
  prev.addEventListener("click", () => { track.scrollBy({left: -step()}); userTouched(); });
  next.addEventListener("click", () => { track.scrollBy({left: step()}); userTouched(); });
  track.addEventListener("keydown", e => { if(e.key === "ArrowRight"){ track.scrollBy({left: step()}); e.preventDefault(); } if(e.key === "ArrowLeft"){ track.scrollBy({left: -step()}); e.preventDefault(); } });
  addEventListener("resize", updateUI);

  /* auto-slide: advances every 4.5 s, pauses on hover/focus, stops when the visitor takes over */
  let auto = !reduce, hovering = false;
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
  track.addEventListener("touchstart", userTouched, {passive: true});
  setInterval(() => {
    if(!auto || hovering || document.hidden || track.contains(document.activeElement) || dlg.open) return;
    const r = track.getBoundingClientRect(); if(r.bottom < 0 || r.top > innerHeight) return;
    if(track.scrollLeft >= maxScroll() - 4) track.scrollTo({left: 0}); else track.scrollBy({left: step()});
  }, 4500);
  setPlay(auto);

  /* menu items, hero chips, adventure cards and footer links that open a filtered view */
  function showJourneys({type = "all", scope = "all"} = {}){
    state.scope = scope; $$("button", scopeBox).forEach(b => b.setAttribute("aria-pressed", b.dataset.scope === scope));
    setType(type); userTouched();
    goTo($("#journeys"));
  }
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-jump],[data-jump-scope]");
    if (!el) return;
    e.preventDefault();
    showJourneys({type: el.dataset.jump || "all", scope: el.dataset.jumpScope || "all"});
  });

  /* =====================================================================
     JOURNEY PAGE (opens over the site when "View journey" is pressed)
     ===================================================================== */
  const dlg = $("#journeyDialog"), dlgBody = $("#journeyBody");
  let lastFocus = null;
  function openJourney(name){
    const t = TRIPS.find(x => x.name === name); if (!t) return;
    const kindDef = DEF[t.type] || {};
    const inc = t.includes || kindDef.includes || DEF.includes, exc = t.excludes || kindDef.excludes || DEF.excludes;
    const waText = encodeURIComponent(`Hi ROMIFY! I'm interested in "${t.name}"${t.date ? ` (departure ${fmtDate(t.date)})` : ""}. Can you share details?`);
    dlgBody.innerHTML = `
      <div class="jd-hero">
        <img src="${esc(t.image)}" alt="" onerror="this.remove()">
        <div class="jd-hero-text">
          <div class="jd-badges"><span class="badge">${KINDS[t.type].one}</span><span class="badge alt">${t.scope === "international" ? "International" : "Domestic"}</span></div>
          <h2 id="jdTitle">${esc(t.name)}</h2>
          <p>${esc(t.region)}</p>
        </div>
      </div>
      <div class="jd-content">
        <dl class="jd-facts">
          <div><dt>Duration</dt><dd>${esc(t.days)}</dd></div>
          <div><dt>Next departure</dt><dd>${fmtDate(t.date, t)}</dd></div>
          <div><dt>Starts from</dt><dd>${START[t.from] || esc(t.from)}</dd></div>
          <div><dt>Group</dt><dd>${esc(t.group || "Small group")}</dd></div>
          <div><dt>Activity</dt><dd>${esc(t.activity || KINDS[t.type].one)}</dd></div>
          <div class="jd-price"><dt>${t.price ? "From, per person" : "Price"}</dt><dd>${t.price ? inr(t.price) : "On request"}</dd></div>
        </dl>
        ${t.overview ? `<p class="jd-overview">${esc(t.overview)}</p>` : ""}
        ${t.highlights && t.highlights.length ? `<h3>Highlights</h3><ul class="jd-high">${t.highlights.map(h => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}
        ${t.itinerary && t.itinerary.length ? `<h3>Day by day</h3><ol class="jd-days">${t.itinerary.map(([title, text], i) => `<li><details${i === 0 ? " open" : ""}><summary><span class="jd-day">Day ${i + 1}</span>${esc(title)}</summary><p>${esc(text)}</p></details></li>`).join("")}</ol>` : ""}
        <div class="jd-incl">
          <div><h3>Included</h3><ul class="yes">${inc.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
          <div><h3>Not included</h3><ul class="no">${exc.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
        </div>
        <p class="jd-note">This is a sample plan. Your final itinerary, price and inclusions come with your quote.</p>
      </div>
      <div class="jd-actions">
        <button type="button" class="btn btn-sun" data-plan-trip="${esc(t.name)}">Plan this journey</button>
        <a class="btn btn-wa" href="https://wa.me/${WA}?text=${waText}" target="_blank" rel="noopener">Ask on WhatsApp</a>
      </div>`;
    lastFocus = document.activeElement;
    if (window.romifyLenis) window.romifyLenis.stop();
    document.documentElement.classList.add("dialog-open");
    dlg.showModal();
    dlgBody.scrollTop = 0;
    $(".jd-close", dlg).focus();
  }
  function released(){
    if (window.romifyLenis) window.romifyLenis.start();
    document.documentElement.classList.remove("dialog-open");
  }
  function closeJourney(restoreFocus = true){
    if (!dlg.open) return;
    dlg.close(); released();
    if (restoreFocus && lastFocus && lastFocus.focus) lastFocus.focus({preventScroll: true});
  }
  dlg.addEventListener("close", () => { if (document.documentElement.classList.contains("dialog-open")) { released(); if (lastFocus && lastFocus.focus) lastFocus.focus({preventScroll: true}); } });
  dlg.addEventListener("click", e => { if (e.target === dlg) closeJourney(); });
  dlg.addEventListener("cancel", e => { e.preventDefault(); closeJourney(); });
  $(".jd-close", dlg).addEventListener("click", () => closeJourney());
  document.addEventListener("click", e => {
    const v = e.target.closest("[data-view]"); if (v) { userTouched(); openJourney(v.dataset.view); }
  });

  /* =====================================================================
     TRIP PLANNER: a friendly 5-step form that ends in WhatsApp or email
     ===================================================================== */
  const form = $("#planner");
  const steps = $$(".pl-step", form);
  const dots = $$(".pl-progress li", form);
  const backBtn = $("#plBack"), nextBtn = $("#plNext");
  const DRAFT = "romify-planner-v1";
  const blank = () => ({type: "", trip: "", tripOther: "", region: "either", month: "", duration: "", travellers: 2, who: "", bike: "", company: "", budget: "", name: "", phone: "", email: "", via: "WhatsApp", notes: ""});
  let P = blank(), cur = 0;
  try { const saved = JSON.parse(localStorage.getItem(DRAFT) || "null"); if (saved && typeof saved === "object") P = {...P, ...saved}; } catch (_) {}
  const save = () => { try { localStorage.setItem(DRAFT, JSON.stringify(P)); } catch (_) {} };

  // month chips: the next 8 months + flexible
  const now = new Date();
  const monthChips = Array.from({length: 8}, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() + i, 1); return `${MONTHS.at(d.getMonth())} ${d.getFullYear()}`; });
  $("#plMonths").innerHTML = monthChips.map(m => `<button type="button" class="chip" data-set="month" data-val="${m}">${m.replace(/ (\d{4})$/, "<small> $1</small>")}</button>`).join("") + `<button type="button" class="chip" data-set="month" data-val="Flexible">I'm flexible</button>`;

  function tripChoices(){
    const list = TRIPS.filter(t => !P.type || P.type === "corporate" ? false : t.type === P.type)
      .filter(t => P.region === "either" || t.scope === P.region);
    const box = $("#plTrips");
    if (P.type === "corporate") {
      box.innerHTML = ["Munnar", "Wayanad", "Coorg", "Vagamon", "Alleppey"].map(p => `<button type="button" class="chip" data-set="trip" data-val="Offsite in ${p}">${p}</button>`).join("") +
        `<button type="button" class="chip" data-set="trip" data-val="Suggest a place">Suggest a place for us</button>`;
    } else {
      box.innerHTML = list.map(t => `<button type="button" class="chip chip-trip" data-set="trip" data-val="${esc(t.name)}"><b>${esc(t.name)}</b><small>${esc(t.days)} · ${t.date ? fmtDate(t.date) : "your dates"}</small></button>`).join("") +
        `<button type="button" class="chip" data-set="trip" data-val="Suggest something">Suggest something for me</button>` +
        `<button type="button" class="chip" data-set="trip" data-val="Somewhere else">Somewhere else…</button>`;
    }
    $("#plTripLabel").textContent = P.type === "corporate" ? "Where would the team like to go?" : P.type === "custom" ? "Pick an idea, or tell us your own" : "Pick a journey";
  }
  /* how many people can go, for each kind of trip */
  function sizeRule(){
    if (P.type === "solo") return {min: 1, max: 1, locked: true, note: "Solo Travel is just you. You'll travel with a small group of like-minded people."};
    if (P.who === "Solo") return {min: 1, max: 1, locked: true, note: "Travelling solo means one person. Choose Couple, Friends or Family to add more people."};
    if (P.type === "corporate") return {min: 10, max: 150, hint: "Team journeys are for 10 to 150 people."};
    if (P.who === "Couple") return {min: 2, max: 2, hint: "A couple is 2 people. Choose Friends or Family to add more."};
    if (P.who === "Friends" || P.who === "Family") return {min: 2, max: 40, hint: "Between 2 and 40 people. Bigger group? Choose Corporate Journey or tell us in the notes."};
    return {min: 1, max: 40, hint: "Up to 40 people. Bigger group? Tell us in the notes."};
  }
  function clampSize(){ const r = sizeRule(); P.travellers = Math.max(r.min, Math.min(r.max, Number(P.travellers) || r.min)); }

  /* field checks: each returns "" when fine, or what to fix */
  function phoneMsg(v){
    const t = v.trim();
    if (!t) return "Add your phone or WhatsApp number.";
    if (/[^\d+\s()-]/.test(t)) return "Use digits only, with an optional + for the country code.";
    const d = t.replace(/\D/g, "");
    if (t.startsWith("+")) {
      if (d.startsWith("91")) return /^91[6-9]\d{9}$/.test(d) ? "" : "Indian mobile numbers have 10 digits after +91 and start with 6, 7, 8 or 9.";
      return d.length >= 8 && d.length <= 15 ? "" : "International numbers need 8 to 15 digits including the country code.";
    }
    return /^[6-9]\d{9}$/.test(d.replace(/^0/, "")) ? "" : "Enter a 10-digit mobile number starting with 6, 7, 8 or 9, or add your country code with +.";
  }
  const RULES = {
    name: v => !v.trim() ? "Add your name so we know who to reply to." : v.trim().length < 2 ? "Your name needs at least 2 letters." : !/^[\p{L}][\p{L}\p{M} .'-]*$/u.test(v.trim()) ? "Use letters only (spaces, dots and hyphens are fine)." : v.trim().length > 60 ? "That's a bit long. Use up to 60 characters." : "",
    phone: phoneMsg,
    email: v => !v.trim() ? (P.via === "Email" ? "Add your email, since you'd like us to reply by email." : "") : !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) ? "That email doesn't look right. Example: name@gmail.com" : "",
    company: v => v.length > 80 ? "Use up to 80 characters." : "",
    notes: v => v.length > 600 ? `Please keep it under 600 characters (${v.length} now).` : ""
  };
  const touched = new Set();
  function checkField(k, show = true){
    const el = $("#pl-" + k); if (!el) return true;
    const msg = RULES[k](P[k] || "");
    const box = el.closest(".pl-field"), out = $("#pl-" + k + "-msg");
    if (show) {
      box.classList.toggle("bad", !!msg);
      box.classList.toggle("ok", !msg && !!String(P[k] || "").trim());
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (out) { out.textContent = msg; out.hidden = !msg; }
    }
    return !msg;
  }

  function syncUI(){
    $$("[data-set]", form).forEach(b => { const on = String(P[b.dataset.set]) === b.dataset.val; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $$("input[name=pl-type]", form).forEach(r => r.checked = r.value === P.type);
    $("#plOtherWrap").hidden = P.trip !== "Somewhere else";
    $("#plOther").value = P.tripOther;
    clampSize();
    const r = sizeRule();
    $("#plCount").textContent = P.travellers;
    $("#plStepper").hidden = !!r.locked;
    $("#plSoloNote").hidden = !r.locked;
    $("#plSoloText").textContent = r.note || "";
    $("#plSwitchGroup").hidden = P.type !== "solo";
    $("#plCountHint").textContent = r.hint || "";
    $("#plCountHint").hidden = !!r.locked;
    $$("#plStepper [data-count]").forEach(b => { const n = +b.dataset.count; b.disabled = n < 0 ? P.travellers <= r.min : P.travellers >= r.max; });
    $("#pl-email-req").textContent = P.via === "Email" ? "required" : "optional";
    $("#plNotesCount").textContent = `${(P.notes || "").length} / 600`;
    $("#plNotesCount").classList.toggle("over", (P.notes || "").length > 600);
    $("#plBikeWrap").hidden = P.type !== "bike";
    $("#plCompanyWrap").hidden = P.type !== "corporate";
    $("#plWhoWrap").hidden = P.type === "corporate" || P.type === "solo";
    $("#plCountLabel").textContent = P.type === "corporate" ? "Team size" : "Travellers";
    ["name", "phone", "email", "notes", "company"].forEach(k => { const el = $("#pl-" + k); if (el && el !== document.activeElement) el.value = P[k]; });
    $("#pl-notes").placeholder = {bike: "Your riding experience, bike you'll ride, starting city…", corporate: "Goals for the offsite, activities, budget range…", custom: "Places you love, pace, hotels you prefer, special occasions…"}[P.type] || "Anything we should know: starting city, interests, food preferences…";
    const kind = P.type ? KINDS[P.type].one : "";
    const bits = [kind, P.trip === "Somewhere else" ? P.tripOther : P.trip, P.month, P.type ? `${P.travellers} ${P.type === "corporate" ? "people" : P.travellers === 1 ? "traveller" : "travellers"}` : ""].filter(Boolean);
    $("#plSummary").innerHTML = bits.length ? bits.map(b => `<span>${esc(b)}</span>`).join("") : `<span class="muted">Your trip will build up here as you go</span>`;
  }
  function showStep(i, focus = true){
    cur = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach((s, k) => { s.hidden = k !== cur; s.classList.toggle("enter", k === cur); });
    dots.forEach((d, k) => { d.classList.toggle("done", k < cur); d.classList.toggle("now", k === cur); d.querySelector("button").setAttribute("aria-current", k === cur ? "step" : "false"); });
    form.style.setProperty("--pl-progress", cur / (steps.length - 1));
    backBtn.hidden = cur === 0;
    nextBtn.hidden = cur === steps.length - 1;
    nextBtn.querySelector("span").textContent = cur === steps.length - 2 ? "Review my trip" : "Continue";
    $("#plStepNo").textContent = `Step ${cur + 1} of ${steps.length}`;
    if (cur === 1) tripChoices();
    if (cur === steps.length - 1) buildReview();
    syncUI();
    if (focus) {
      const h = $("h3", steps[cur]); if (h) { h.setAttribute("tabindex", "-1"); h.focus({preventScroll: true}); }
      if (form.getBoundingClientRect().top < 0) goTo(form); // keep the new step in view on small screens
    }
  }
  function err(stepEl, msg){
    const box = $(".pl-err", stepEl);
    box.textContent = msg; box.hidden = !msg;
    if (msg) { box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake"); }
    return !msg;
  }
  function valid(i, show = true){
    const s = steps[i];
    const say = msg => show ? err(s, msg) : !msg;
    if (i === 0) return say(P.type ? "" : "Choose the kind of journey you'd like.");
    if (i === 1) {
      if (!P.trip) return say(P.type === "corporate" ? "Pick a place, or choose “Suggest a place for us”." : "Pick a journey, or choose “Suggest something for me”.");
      if (P.trip === "Somewhere else") {
        const o = P.tripOther.trim();
        const wrap = $("#plOtherWrap"); if (show) wrap.classList.toggle("bad", o.length < 2);
        if (o.length < 2) { if (show) $("#plOther").focus(); return say("Tell us where you'd like to go (at least 2 letters)."); }
      }
      if (!P.month) return say("Choose a month, or “I'm flexible”.");
      return say("");
    }
    if (i === 2) {
      const r = sizeRule();
      if (P.travellers < r.min || P.travellers > r.max) return say(r.hint || "Check the number of travellers.");
      if (P.type === "bike" && !P.bike) return say("Tell us about your bike: your own, a rental, or riding pillion.");
      return say("");
    }
    if (i === 3) {
      const keys = ["name", "phone", "email", "notes"].concat(P.type === "corporate" ? ["company"] : []);
      const bad = keys.filter(k => !checkField(k, show));
      if (bad.length && show) { keys.forEach(k => touched.add(k)); $("#pl-" + bad[0]).focus(); }
      return say(bad.length ? (bad.length === 1 ? "Please fix the highlighted field." : `Please fix the ${bad.length} highlighted fields.`) : "");
    }
    return true;
  }
  function message(){
    const lines = [
      "Hi ROMIFY! I'd like to plan a journey.",
      "",
      `Journey: ${P.type ? KINDS[P.type].one : "-"}`,
      `Trip: ${P.trip === "Somewhere else" ? P.tripOther : P.trip || "-"}`,
      P.type !== "corporate" && P.region !== "either" ? `Region: ${P.region === "international" ? "International" : "Domestic"}` : "",
      `When: ${P.month || "-"}${P.duration ? `, ${P.duration}` : ""}`,
      `${P.type === "corporate" ? "Team size" : "Travellers"}: ${P.travellers}${P.who ? ` (${P.who})` : ""}`,
      P.type === "corporate" && P.company ? `Company: ${P.company}` : "",
      P.type === "bike" && P.bike ? `Bike: ${P.bike}` : "",
      P.budget ? `Budget per person: ${P.budget}` : "",
      "",
      `Name: ${P.name}`,
      `Phone: ${P.phone}`,
      P.email ? `Email: ${P.email}` : "",
      `Best way to reach me: ${P.via}`,
      P.notes ? `Notes: ${P.notes}` : ""
    ];
    return lines.filter((l, i) => l !== "" || (lines[i - 1] && lines[i - 1] !== "")).join("\n").trim();
  }
  function buildReview(){
    const rows = [
      ["Journey", P.type ? KINDS[P.type].one : "", 0],
      ["Trip", P.trip === "Somewhere else" ? P.tripOther : P.trip, 1],
      ["When", [P.month, P.duration].filter(Boolean).join(", "), 1],
      [P.type === "corporate" ? "Team" : "Travellers", `${P.travellers}${P.who ? ` · ${P.who}` : ""}${P.company ? ` · ${P.company}` : ""}${P.bike ? ` · ${P.bike}` : ""}`, 2],
      ["Budget", P.budget || "Not set", 2],
      ["You", [P.name, P.phone, P.email].filter(Boolean).join(" · "), 3],
      ["Reply by", P.via, 3]
    ];
    $("#plReview").innerHTML = rows.map(([k, v, s]) => `<div><dt>${k}</dt><dd>${esc(v || "-")}</dd><button type="button" class="pl-edit" data-goto="${s}">Edit</button></div>`).join("") +
      (P.notes ? `<div><dt>Notes</dt><dd>${esc(P.notes)}</dd><button type="button" class="pl-edit" data-goto="3">Edit</button></div>` : "");
    const msg = message();
    $("#plWa").href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    $("#plMail").href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Journey enquiry: ${P.trip === "Somewhere else" ? P.tripOther : P.trip || (P.type ? KINDS[P.type].one : "")}`)}&body=${encodeURIComponent(msg)}`;
    $("#plMsg").textContent = msg;
  }

  form.addEventListener("click", e => {
    const b = e.target.closest("[data-set]");
    if (b) {
      const k = b.dataset.set, v = b.dataset.val;
      P[k] = (P[k] === v && ["duration", "who", "bike", "budget"].includes(k)) ? "" : v; // optional chips toggle off
      if (k === "region") tripChoices();
      if (k === "who") { if (P.who === "Couple") P.travellers = 2; else if ((P.who === "Friends" || P.who === "Family") && P.travellers < 2) P.travellers = 2; clampSize(); }
      if (k === "via" && touched.has("email")) checkField("email");
      save(); syncUI(); err(steps[cur], "");
      if (k === "trip" && v === "Somewhere else") setTimeout(() => $("#plOther").focus(), 30);
      return;
    }
    const g = e.target.closest("[data-goto]"); if (g) { showStep(+g.dataset.goto); return; }
    const d = e.target.closest(".pl-progress button");
    if (d) {
      const i = +d.dataset.i;
      if (i <= cur) { showStep(i); return; }
      const firstBad = [...Array(i).keys()].find(k => !valid(k, false));
      if (firstBad === undefined) showStep(i); else { showStep(firstBad); valid(firstBad); }
      return;
    }
    const c = e.target.closest("[data-count]");
    if (c) {
      const r = sizeRule(), want = P.travellers + +c.dataset.count;
      P.travellers = Math.max(r.min, Math.min(r.max, want));
      if (want !== P.travellers) { const h = $("#plCountHint"); h.classList.remove("shake"); void h.offsetWidth; h.classList.add("shake"); }
      save(); syncUI(); err(steps[cur], ""); return;
    }
    if (e.target.closest("#plSwitchGroup")) {
      P.type = "group"; P.who = "Friends"; P.travellers = Math.max(2, P.travellers); P.trip = ""; save(); showStep(1); return;
    }
  });
  form.addEventListener("change", e => {
    if (e.target.name === "pl-type") {
      if (P.type !== e.target.value) { P.trip = ""; P.tripOther = ""; P.bike = ""; }
      P.type = e.target.value;
      if (P.type === "solo") { P.travellers = 1; P.who = ""; }
      else { if (P.who === "Solo") P.who = ""; if (P.travellers === 1 && P.type !== "custom") P.travellers = 2; }
      if (P.type === "corporate") { P.who = ""; if (P.travellers < 10) P.travellers = 20; }
      clampSize();
      save(); syncUI(); err(steps[0], "");
      setTimeout(() => showStep(1), reduce ? 0 : 280); // move on by itself after a choice
    }
  });
  form.addEventListener("input", e => {
    const id = e.target.id;
    if (id === "plOther") P.tripOther = e.target.value;
    else if (id && id.startsWith("pl-")) P[id.slice(3)] = e.target.value;
    if (id === "pl-phone") { const clean = e.target.value.replace(/[^\d+\s()-]/g, ""); if (clean !== e.target.value) { e.target.value = clean; P.phone = clean; } }
    save();
    if (id === "plOther") { syncUI(); if (P.tripOther.trim().length >= 2) $("#plOtherWrap").classList.remove("bad"); }
    if (id === "pl-notes") { $("#plNotesCount").textContent = `${P.notes.length} / 600`; $("#plNotesCount").classList.toggle("over", P.notes.length > 600); }
    const k = id && id.slice(3);
    if (RULES[k] && touched.has(k)) checkField(k); // once a field has been left, re-check it as you type
  });
  form.addEventListener("focusout", e => {
    const k = e.target.id && e.target.id.startsWith("pl-") && e.target.id.slice(3);
    if (k && RULES[k] && String(P[k] || "").trim()) { touched.add(k); checkField(k); }
  });
  form.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); nextBtn.click(); }
  });
  nextBtn.addEventListener("click", () => { if (valid(cur)) showStep(cur + 1); });
  backBtn.addEventListener("click", () => showStep(cur - 1));
  form.addEventListener("submit", e => e.preventDefault());
  $("#plReset").addEventListener("click", () => {
    P = blank(); save(); touched.clear();
    $$(".pl-field", form).forEach(f => f.classList.remove("bad", "ok"));
    $$(".pl-msg", form).forEach(m => { m.textContent = ""; m.hidden = true; });
    $$(".pl-err", form).forEach(m => m.hidden = true);
    showStep(0);
  });
  $("#plCopy").addEventListener("click", ev => {
    const b = ev.currentTarget, msg = message();
    const done = t => { b.textContent = t; setTimeout(() => b.textContent = "Copy details", 1800); };
    try { navigator.clipboard.writeText(msg).then(() => done("Copied"), () => { const r = document.createRange(); r.selectNodeContents($("#plMsg")); getSelection().removeAllRanges(); getSelection().addRange(r); done("Selected"); }); }
    catch (_) { done("Select and copy below"); }
  });
  $$("#plWa, #plMail", form).forEach(a => a.addEventListener("click", () => { $("#plSent").hidden = false; }));

  // other parts of the page start the planner with choices already made
  function plan({type = "", trip = ""} = {}){
    if (type) { if (P.type !== type) { P.trip = ""; P.tripOther = ""; } P.type = type; if (type === "corporate" && P.travellers < 10) P.travellers = 20; if (type === "solo") { P.travellers = 1; P.who = ""; } clampSize(); }
    if (trip) { const t = TRIPS.find(x => x.name === trip); P.trip = trip; if (t) { P.type = t.type; if (t.date) P.month = monthOf(t.date); P.region = t.scope; if (t.type === "solo") { P.travellers = 1; P.who = ""; } clampSize(); } }
    save();
    closeJourney(false);
    showStep(trip ? 2 : type ? 1 : 0, false);
    requestAnimationFrame(() => goTo($("#planner")));
  }
  window.romifyPlan = plan;
  document.addEventListener("click", e => {
    const p = e.target.closest("[data-plan],[data-plan-trip]");
    if (!p) return;
    e.preventDefault();
    plan({type: p.dataset.plan || "", trip: p.dataset.planTrip || ""});
  });

  showStep(P.type ? (P.name ? 3 : 1) : 0, false);

  /* copy buttons on the contact cards */
  $$("[data-copy]").forEach(b => b.addEventListener("click", () => {
    const label = b.textContent;
    const done = t => { b.textContent = t; setTimeout(() => b.textContent = label, 1600); };
    try { navigator.clipboard.writeText(b.dataset.copy).then(() => done("Copied"), () => done("Copy failed")); } catch (_) { done("Copy failed"); }
  }));

  /* mobile menu */
  const mb = $("#menuBtn"), nav = $("#nav");
  mb.addEventListener("click", () => { const o = !nav.classList.contains("open"); nav.classList.toggle("open", o); mb.setAttribute("aria-expanded", o); });
  nav.addEventListener("click", e => { if(e.target.closest("a")){ nav.classList.remove("open"); mb.setAttribute("aria-expanded", false); } });

  /* footer: fill the big ROMIFY word with the banner photo (re-uses the already-loaded image) */
  const fwImg = $("#footWord .fw-img"), hero = $("#heroPhoto");
  if (fwImg) {
    const setImg = () => fwImg.setAttribute("href", (hero && (hero.currentSrc || hero.src)) || fwImg.dataset.src);
    if (hero && !hero.complete) hero.addEventListener("load", setImg, {once: true});
    setImg();
  }

  $("#yr").textContent = new Date().getFullYear();
  drawTabs();
  render();
})();
