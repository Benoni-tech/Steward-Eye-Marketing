/* Steward Eye: services page behaviour. Generated from the approved design; edit with care. */
;(function(){
(function(){
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // marquee + tools
  const brands = ['Scout FX','NikimanFX','Doresa','Strictly CFC','Move Abroad GH'];
  if ($('mq')) $('mq').innerHTML = [...brands,...brands,...brands,...brands].map(b => `<span>${b}</span>`).join('');
  const T = [['Meta','<path d="M3 15c0-5 3-9 5.5-9 3 0 4.5 5 6.5 8s3 4 4.5 4 2.5-1.5 2.5-4-2-7-4.5-7C15 7 13 11 12 13s-3 5-5 5-4-1-4-3z"/>'],['TikTok','<path d="M15 3c.4 2.3 1.8 3.7 4 3.9v3.2c-1.4 0-2.8-.4-4-1.2v6a5.5 5.5 0 1 1-5.5-5.5v3.2a2.4 2.4 0 1 0 2.4 2.4V3z"/>'],['Google Ads','<path d="M4 18l6-12M12 6l6 12"/><circle cx="6" cy="18" r="2"/>'],['YouTube','<rect x="2.5" y="6" width="19" height="12" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/>'],['WhatsApp','<path d="M4 20l1.3-4A8 8 0 1 1 8 19z"/>'],['Canva','<circle cx="12" cy="12" r="9"/><path d="M15 9.5a3.5 3.5 0 1 0 0 5"/>'],['CapCut','<path d="M4 7l16 10M4 17L20 7"/><rect x="3" y="5" width="18" height="14" rx="3"/>'],['Figma','<rect x="7" y="3" width="10" height="6" rx="3"/><rect x="7" y="9" width="10" height="6" rx="3"/><circle cx="14" cy="18" r="3"/>'],['Claude','<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>'],['Analytics','<path d="M5 20v-6M12 20V8M19 20V4"/>']];
  if ($('tools')) $('tools').innerHTML = T.map(t => `<span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t[1]}</svg>${t[0]}</span>`).join('');

  // mega menu
  const svcBtn = $('svcBtn'), mega = $('mega');
  const setMega = on => { mega.classList.toggle('on', on); svcBtn.setAttribute('aria-expanded', on); };
  svcBtn.addEventListener('click', () => setMega(!mega.classList.contains('on')));
  let mt; const nav = svcBtn.parentNode;
  [svcBtn, mega].forEach(el => { el.addEventListener('mouseenter', () => { clearTimeout(mt); if (matchMedia('(hover:hover)').matches) setMega(true); }); el.addEventListener('mouseleave', () => { mt = setTimeout(() => setMega(false), 180); }); });
  mega.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMega(false)));
  document.addEventListener('click', e => { if (!mega.contains(e.target) && e.target !== svcBtn && !svcBtn.contains(e.target)) setMega(false); });

  // mobile menu
  const mm = $('mm'), burger = $('burger');
  const openMM = () => { mm.classList.add('on'); mm.setAttribute('aria-hidden','false'); burger.setAttribute('aria-expanded','true'); document.body.style.overflow='hidden'; mm.querySelectorAll('li a').forEach((a,i) => a.style.transitionDelay = (reduce ? 0 : 60 + i*45) + 'ms'); setTimeout(() => $('mmClose').focus(), 60); };
  const closeMM = () => { mm.classList.remove('on'); mm.setAttribute('aria-hidden','true'); burger.setAttribute('aria-expanded','false'); document.body.style.overflow=''; mm.querySelectorAll('li a').forEach(a => a.style.transitionDelay = '0ms'); };
  burger.addEventListener('click', openMM); $('mmClose').addEventListener('click', () => { closeMM(); burger.focus(); });
  mm.querySelectorAll('[data-close]').forEach(a => a.addEventListener('click', closeMM));
  addEventListener('keydown', e => { if (e.key === 'Escape'){ if (mm.classList.contains('on')){ closeMM(); burger.focus(); } setMega(false); } });
  // mark current section in the mobile menu
  const secMap = [['top','#top'],['services','#services'],['work','#work'],['plans','#plans'],['stories','#stories'],['story','#story']];

  // ===== booking: Ghana time (GMT, no daylight saving) =====
  const HOURS = {1:[[9,10]],2:[[9,10]],3:[[9,10]],4:[[9,10]],5:[[9,10]],6:[[11,18]]};
  [1,2,3,4,5].forEach(d => HOURS[d] = [[9,10],[15,16],[18,19]]);
  const now = () => new Date(); // Ghana = UTC, so UTC getters give Ghana wall time
  const dayKey = d => d.toISOString().slice(0,10);
  const LIMIT_DAYS = 45;
  function slotsFor(date){
    const wd = date.getUTCDay(), out = [], cut = now().getTime() + 3600e3;
    (HOURS[wd] || []).forEach(([a,b]) => { for (let m = a*60; m < b*60; m += 15){ const s = new Date(date.getTime() + m*60e3); if (s.getTime() >= cut) out.push(s); } });
    return out;
  }
  const today0 = () => { const n = now(); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate())); };
  const lastDay = () => new Date(today0().getTime() + LIMIT_DAYS*864e5);
  let fmt24 = false, view = today0(), sel = null, selSlot = null;
  view = new Date(Date.UTC(view.getUTCFullYear(), view.getUTCMonth(), 1));
  const MN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DN = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const tfmt = d => { const h = d.getUTCHours(), m = String(d.getUTCMinutes()).padStart(2,'0'); return fmt24 ? `${String(h).padStart(2,'0')}:${m}` : `${(h % 12) || 12}:${m}${h < 12 ? 'am' : 'pm'}`; };
  const ord = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

  function firstAvailable(){
    for (let i = 0; i <= LIMIT_DAYS; i++){ const d = new Date(today0().getTime() + i*864e5); if (slotsFor(d).length) return d; }
    return null;
  }
  function renderMonth(){
    const y = view.getUTCFullYear(), m = view.getUTCMonth();
    $('mTitle').innerHTML = `${MN[m]} <span>${y}</span>`;
    const first = new Date(Date.UTC(y, m, 1)), lead = (first.getUTCDay() + 6) % 7, nd = new Date(Date.UTC(y, m+1, 0)).getUTCDate();
    let h = ''; for (let i = 0; i < lead; i++) h += '<span aria-hidden="true"></span>';
    const t0 = today0().getTime(), last = lastDay().getTime();
    for (let d = 1; d <= nd; d++){
      const dt = new Date(Date.UTC(y, m, d)), ok = dt.getTime() >= t0 && dt.getTime() <= last && slotsFor(dt).length > 0;
      const isToday = dt.getTime() === t0 ? ' today' : '';
      h += ok ? `<button type="button" class="${isToday}" data-d="${dayKey(dt)}" aria-pressed="${sel && dayKey(sel) === dayKey(dt)}" aria-label="${DN[dt.getUTCDay()]} ${ord(d)} ${MN[m]}">${d}</button>` : `<span class="${isToday}">${d}</span>`;
    }
    $('days').innerHTML = h;
    const vT = view.getTime(), curM = Date.UTC(today0().getUTCFullYear(), today0().getUTCMonth(), 1);
    $('mPrev').disabled = vT <= curM;
    $('mNext').disabled = Date.UTC(y, m+1, 1) > last;
  }
  function renderSlots(){
    if (!sel){ $('sTitle').textContent = 'Pick a day'; $('slots').innerHTML = '<p class="empty">Choose a day to see open times.</p>'; return; }
    $('sTitle').innerHTML = `${DN[sel.getUTCDay()]} <span>${ord(sel.getUTCDate())}</span>`;
    const S = slotsFor(sel).filter(s => !SE.taken.has(s.getTime())); let h = '', lastG = '';
    S.forEach(s => {
      const hr = s.getUTCHours(), g = sel.getUTCDay() === 6 ? '' : hr < 12 ? 'Morning' : hr < 17 ? 'Afternoon' : 'Evening';
      if (g && g !== lastG){ h += `<span class="sgroup">${g}</span>`; lastG = g; }
      const on = selSlot && selSlot.getTime() === s.getTime();
      h += `<div class="slot${on ? ' on' : ''}"><button type="button" class="t" data-s="${s.getTime()}" aria-pressed="${on}">${tfmt(s)}</button><button type="button" class="go" data-go="${s.getTime()}">Next</button></div>`;
    });
    $('slots').innerHTML = h || '<p class="empty">No times left on this day. Try another.</p>';
  }
  $('days').addEventListener('click', e => {
    const b = e.target.closest('button[data-d]'); if (!b) return;
    sel = new Date(b.dataset.d + 'T00:00:00Z'); selSlot = null; renderMonth(); renderSlots(); SE.loadTaken(b.dataset.d).then(renderSlots);
    if (innerWidth < 761) $('slotsCol').scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'start'});
  });
  $('slots').addEventListener('click', e => {
    const t = e.target.closest('button[data-s]'), g = e.target.closest('button[data-go]');
    if (t){ selSlot = new Date(+t.dataset.s); renderSlots(); }
    if (g){ selSlot = new Date(+g.dataset.go); toForm(); }
  });
  $('mPrev').addEventListener('click', () => { view = new Date(Date.UTC(view.getUTCFullYear(), view.getUTCMonth()-1, 1)); renderMonth(); });
  $('mNext').addEventListener('click', () => { view = new Date(Date.UTC(view.getUTCFullYear(), view.getUTCMonth()+1, 1)); renderMonth(); });
  document.querySelectorAll('.fmt button').forEach(b => b.addEventListener('click', () => { fmt24 = b.dataset.f === '24'; document.querySelectorAll('.fmt button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderSlots(); }));
  const cal = $('cal');
  const pickedText = () => `${DN[selSlot.getUTCDay()]} ${ord(selSlot.getUTCDate())} ${MN[selSlot.getUTCMonth()]}, ${tfmt(selSlot)} Ghana time`;
  function toForm(){ cal.classList.add('step2'); $('pickedTx').textContent = pickedText(); setTimeout(() => $('fName').focus({preventScroll:true}), 50); cal.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'start'}); }
  $('changeT').addEventListener('click', () => { cal.classList.remove('step2'); renderSlots(); });

  // form validation (front end; the server must check again)
  const normPhone = v => { let d = v.replace(/[\s\-()]/g,''); if (d.startsWith('+233')) d = '0' + d.slice(4); else if (d.startsWith('233') && d.length === 12) d = '0' + d.slice(3); return d; };
  const rules = {
    fName: v => v.trim().length < 2 ? 'Enter your name so we know who to ask for.' : !/^[\p{L}\p{M}' .-]+$/u.test(v.trim()) ? 'Use letters only in your name.' : '',
    fPhone: v => { const d = normPhone(v); return !/^0[235]\d{8}$/.test(d) ? 'Enter a Ghana number with 10 digits, like 024 123 4567.' : ''; },
    fBiz: v => v.trim().length < 2 ? 'Enter your business name.' : ''
  };
  const errId = {fName:'eName', fPhone:'ePhone', fBiz:'eBiz'};
  const check = id => { const msg = rules[id]($(id).value); $(errId[id]).textContent = msg; $(id).setAttribute('aria-invalid', !!msg); return !msg; };
  Object.keys(rules).forEach(id => $(id).addEventListener('blur', () => { if ($(id).value) check(id); }));
  $('bform').addEventListener('submit', e => {
    e.preventDefault();
    const okAll = Object.keys(rules).map(check).every(Boolean);
    if (!okAll){ const bad = Object.keys(rules).find(id => $(id).getAttribute('aria-invalid') === 'true'); $(bad).focus(); return; }
    if (selSlot.getTime() < now().getTime() + 3600e3){ cal.classList.remove('step2'); selSlot = null; renderSlots(); return; }
    const p = normPhone($('fPhone').value);
    const btn = $('bform').querySelector('[type=submit]'); btn.disabled = true; $('eForm').textContent = '';
    const topic = $('fTopic').value, first = $('fName').value.trim().split(' ')[0], when = pickedText();
    SE.post('/api/bookings', { name:$('fName').value.trim(), phone:p, business:$('fBiz').value.trim(), topic, startsAt:selSlot.toISOString(), website:$('fWebsite').value, startedAt:SE.formStart, health:SE.lastHealth() }).then(r => {
      btn.disabled = false;
      if (!r.ok){
        if (r.status === 409){ $('eForm').textContent = 'Someone just booked that time. Please pick another one.'; cal.classList.remove('step2'); selSlot = null; SE.loadTaken(dayKey(sel)).then(renderSlots); return; }
        $('eForm').textContent = r.error || 'Something went wrong. Please call or WhatsApp 053 380 6791.'; return;
      }
      $('doneTx').textContent = `We'll call ${first} on ${p.slice(0,3)} ${p.slice(3,6)} ${p.slice(6)} on ${when}, about ${topic.toLowerCase()}. A reminder goes out by SMS before the call.`;
      cal.classList.remove('step2'); cal.classList.add('step3');
    });
  });
  $('again').addEventListener('click', () => { cal.classList.remove('step3'); selSlot = null; $('bform').reset(); renderSlots(); });

  sel = firstAvailable(); if (sel) SE.loadTaken(dayKey(sel)).then(() => renderSlots());
  if (sel) view = new Date(Date.UTC(sel.getUTCFullYear(), sel.getUTCMonth(), 1));
  renderMonth(); renderSlots();


  // ===== reveal sections as you scroll =====
  if (!reduce && 'IntersectionObserver' in window){
    const groups = ['#waiting h2', '.bento > .bc', '.b-src', '#meet .sv-head', '.mrow', '#process h2', '.step', '#services .sv-head', '.sv > a', '.bk-head', '#cal', '.pl-head', '.pc', '.pwide', '.cmp-note', '.faq > div:first-child', '.qa details', '#stories .sv-head', '.post', '.svh-l', '.w-sep', '.w-pkg', '.why3 > div', '.w-honest', '#worth h2'];
    const rio = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; const el = en.target; el.classList.add('rv-in'); rio.unobserve(el); setTimeout(() => { el.classList.remove('rv', 'rv-in'); el.style.removeProperty('--rd'); }, 1400); }), { threshold:.12, rootMargin:'0px 0px -6% 0px' });
    groups.forEach(sel => document.querySelectorAll(sel).forEach(el => {
      const sib = [...el.parentElement.children].filter(c => c.matches(sel)); const i = Math.max(0, sib.indexOf(el));
      el.classList.add('rv'); el.style.setProperty('--rd', Math.min(i, 6) * 90 + 'ms'); rio.observe(el);
    }));
  }
  // ===== motion =====
  function drawMesh(c, t, bright, n){
    const dpr = Math.min(2, devicePixelRatio||1), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    if (c.width !== Math.round(w*dpr)){ c.width = Math.round(w*dpr); c.height = Math.round(h*dpr); }
    const x = c.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,w,h);
    const seed = 9, cx = w/2, cy = h/2, R = Math.min(w,h)*0.46, N = n||26;
    for (let i=0;i<N;i++){
      const k = i/(N-1); x.beginPath();
      for (let j=0;j<=140;j++){
        const a = j/140*Math.PI*2;
        const v = Math.sin(a*2 + t*1.4 + seed + k*2.2)*0.22 + Math.sin(a*3 - t*0.9 + k*4 + seed*2)*0.12 + Math.cos(a*5 + t*0.6 + seed)*0.05;
        const r = R*(0.35 + 0.65*k)*(1+v);
        const px = cx + Math.cos(a)*r*1.15, py = cy + Math.sin(a)*r*0.72 + (k-0.5)*h*0.3;
        j ? x.lineTo(px,py) : x.moveTo(px,py);
      }
      x.strokeStyle = 'rgba(255,255,255,' + ((bright ? 0.1 : 0.05) + (bright ? 0.4 : 0.18)*Math.sin(k*Math.PI)).toFixed(3) + ')';
      x.lineWidth = bright ? 1 : 0.8; x.stroke();
    }
  }
  const hm = $('heroMesh'), fm = $('footMesh'), chromeW = $('chromeW');

  // ===== hero scene: sunset sky behind the building =====
  let HS = null, HW = 0;
  function initHero(w){ let sd = 11; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; HS = { clouds:Array.from({ length:7 }, (_, i) => ({ x:r(), y:.08 + r() * .45, s:.18 + r() * .22, sp:.004 + r() * .006, d:i % 3 === 0 })) }; HW = w; }
  function drawHero(t){
    const c = hm, dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)){ c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    if (!HS || HW !== w) initHero(w);
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalCompositeOperation = 'source-over';
    let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3E5266'); g.addColorStop(.38, '#7D8A98'); g.addColorStop(.66, '#C9A388'); g.addColorStop(.84, '#E9AE7C'); g.addColorStop(1, '#F2B27A'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const sx = w * .14, sy = h * .8; let sg = x.createRadialGradient(sx, sy, 0, sx, sy, Math.max(w, h) * .55); sg.addColorStop(0, 'rgba(255,214,160,.75)'); sg.addColorStop(.25, 'rgba(255,180,120,.28)'); sg.addColorStop(1, 'rgba(255,180,120,0)'); x.fillStyle = sg; x.fillRect(0, 0, w, h);
    for (const cl of HS.clouds){
      const X = ((cl.x + t * cl.sp) % 1.4 - .2) * w, Y = cl.y * h, R = cl.s * w;
      x.save(); x.translate(X, Y); x.scale(1, .22); const cg = x.createRadialGradient(0, 0, 0, 0, 0, R);
      cg.addColorStop(0, cl.d ? 'rgba(70,82,100,.38)' : 'rgba(255,226,205,.32)'); cg.addColorStop(1, cl.d ? 'rgba(70,82,100,0)' : 'rgba(255,226,205,0)');
      x.fillStyle = cg; x.fillRect(-R, -R, R * 2, R * 2); x.restore();
    }
    x.fillStyle = 'rgba(58,56,66,.75)'; x.beginPath(); x.moveTo(0, h * .8); x.bezierCurveTo(w * .12, h * .72, w * .22, h * .74, w * .34, h * .8); x.bezierCurveTo(w * .42, h * .84, w * .5, h * .82, w * .6, h * .86); x.lineTo(w * .6, h); x.lineTo(0, h); x.fill();
    x.fillStyle = 'rgba(30,26,24,.9)'; x.fillRect(0, h * .94, w, h * .06);
    const v = x.createRadialGradient(w * .4, h * .5, Math.min(w, h) * .4, w * .5, h * .5, Math.max(w, h) * .85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(8,11,16,.3)'; x.fillRect(0, 0, w, h);
    const dk = x.createLinearGradient(0, 0, w * .7, h * .6); dk.addColorStop(0, 'rgba(6,9,14,.45)'); dk.addColorStop(1, 'rgba(6,9,14,0)'); x.fillStyle = dk; x.fillRect(0, 0, w, h);
  }
  // people in the building, each on a phone, some asking to buy
  (function(){
    const NS = 'http://www.w3.org/2000/svg', svgEl = $('bldSvg'); if (!svgEl) return;
    [['mul1',140,440,700,120,70],['mul2',230,312,610,108,61],['mul3',340,190,500,100,62.5]].forEach(([id,x0,y0,w0,h0,st]) => { const g = $(id); for (let x = x0 + st; x < x0 + w0; x += st){ const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', x); l.setAttribute('x2', x); l.setAttribute('y1', y0); l.setAttribute('y2', y0 + h0); g.appendChild(l); } });
    const P = [[380,290,'s',1],[520,290,'t',1],[650,290,'s',-1],[770,290,'s',-1],[270,420,'s',1],[400,420,'t',-1],[515,420,'s',-1],[610,420,'s',1],[715,420,'t',1],[800,420,'s',-1],[205,560,'s',1],[330,560,'s',-1],[470,560,'t',1],[565,560,'s',1],[690,560,'s',-1],[785,560,'t',-1],[60,560,'s',1]];
    const col = '#1C1411';
    const sit = `<rect x="-14" y="-24" width="30" height="5" rx="2" fill="#2A1E19"/><rect x="-14" y="-46" width="5" height="26" rx="2" fill="#2A1E19"/><rect x="-12" y="-20" width="3" height="20" fill="#2A1E19"/><rect x="12" y="-20" width="3" height="20" fill="#2A1E19"/><rect x="-7" y="-50" width="15" height="28" rx="7" fill="${col}"/><rect x="0" y="-28" width="22" height="8" rx="4" fill="${col}"/><rect x="16" y="-28" width="7" height="28" rx="3.5" fill="${col}"/><circle cx="2" cy="-58" r="8" fill="${col}"/><rect x="4" y="-46" width="16" height="5" rx="2.5" transform="rotate(-38 4 -44)" fill="${col}"/>`;
    const stand = `<rect x="-6" y="-30" width="12" height="30" rx="5" fill="${col}"/><rect x="-7" y="-64" width="15" height="36" rx="7" fill="${col}"/><circle cx="1" cy="-72" r="8" fill="${col}"/><rect x="4" y="-58" width="16" height="5" rx="2.5" transform="rotate(-40 4 -56)" fill="${col}"/>`;
    const people = [];
    P.forEach(([px,py,k,dir], i) => {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${px},${py}) scale(${dir},1)`);
      const ph = k === 's' ? [17,-60] : [16,-74];
      g.innerHTML = (k === 's' ? sit : stand) + `<circle class="ph-g" style="animation-delay:${(i * .37) % 3.4}s" cx="${ph[0]}" cy="${ph[1]}" r="17" fill="url(#pg)"/><rect x="${ph[0] - 3}" y="${ph[1] - 5}" width="6" height="10" rx="1.5" fill="#E6F4FF"/>`;
      $('ppl').appendChild(g); people.push({ x:px, y:py - (k === 's' ? 70 : 84) });
    });
    const MSG = ['Do you deliver to Tema?','How much is it?','Can I pay with MoMo?','Who sells this near me?','Is it still available?','Send me the price please','Are you open today?','Do you have it in black?'];
    const bub = $('bub'), busy = new Set(); let mi = 0;
    function pop(){
      if (document.hidden || busy.size >= 3) return;
      const free = people.map((p, i) => i).filter(i => !busy.has(i)); const i = free[Math.floor(Math.random() * free.length)], p = people[i];
      const k = innerWidth < 700 ? 1.8 : 1, msg = MSG[mi++ % MSG.length], tw = (msg.length * 7.6 + 26) * k, lo = k > 1 ? 100 : 4, hi = k > 1 ? 830 : 996, bx = Math.min(hi - tw, Math.max(lo, p.x - tw / 2));
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'bub');
      g.innerHTML = `<rect x="${bx}" y="${p.y - 9 - 32 * k}" width="${tw}" height="${32 * k}" rx="${10 * k}" fill="#fff"/><path d="M${p.x - 7} ${p.y - 10}l7 9 7-9z" fill="#fff"/><text x="${bx + tw / 2}" y="${p.y - 9 - 11 * k}" text-anchor="middle" font-family="Urbanist,Arial,sans-serif" font-size="${14 * k}" font-weight="700" fill="#111">${msg}</text>`;
      bub.appendChild(g); busy.add(i); setTimeout(() => { g.remove(); busy.delete(i); }, 3400);
    }
    if (!reduce){ pop(); setInterval(pop, 1500); } else { pop(); }
  })();

  // reveal: report ring + bars when seen
  const io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return;
    if (en.target.dataset.count) countUp(en.target);
    if (en.target.classList.contains('pre')){ en.target.classList.remove('pre'); en.target.classList.add('go'); }
    io.unobserve(en.target); }), {threshold:.4});
  function countUp(el){
    const to = +el.dataset.count, dec = +(el.dataset.dec || 0), em = el.querySelector('em'), emH = em ? em.outerHTML : '';
    if (reduce) return;
    const t0 = performance.now(), D = 1400;
    const step = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.innerHTML = (to * e).toFixed(dec) + emH; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  document.querySelectorAll('[data-count]').forEach(el => io.observe(el));
  if (!reduce) document.querySelectorAll('.gauge, .mbars, .rbars').forEach(el => { el.classList.add('pre'); io.observe(el); });
  // bars start low and grow, but stay visible if the observer never fires

  // mobile book bar: after the hero, hidden while the booking section is on screen
  const mbar = $('mbar'); let bookVis = false;
  new IntersectionObserver(es => { bookVis = es[0].isIntersecting; tick(); }, {threshold:.05}).observe($('book'));
  const tick = () => mbar.classList.toggle('on', scrollY > innerHeight*.7 && !bookVis);
  addEventListener('scroll', tick, {passive:true});

  // header hides on scroll down, returns on scroll up
  let lastY = 0; const head = $('head');
  const setHead = () => head.classList.toggle('clear', scrollY < 24 && !mega.classList.contains('on'));
  addEventListener('scroll', setHead, {passive:true}); setHead();
  new MutationObserver(setHead).observe(mega, { attributes:true, attributeFilter:['class'] });

  // cursor glow (desktop)
  const cur = $('cur');
  if (!reduce && matchMedia('(hover:hover)').matches){
    addEventListener('pointermove', e => { cur.style.opacity = 1; cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, {passive:true});
  }

  if (reduce){ drawMesh(hm, 0, 0); drawMesh(fm, 0, 1, 34); return; }
  function frame(ms){
    const t = ms/1000;
    const hr = hm.getBoundingClientRect(); if (hr.bottom > 0) drawMesh(hm, t*.6, 0);
    const fr = fm.getBoundingClientRect(); if (fr.top < innerHeight && fr.bottom > 0){ drawMesh(fm, t*.9, 1, 34); chromeW.setAttribute('gradientTransform', 'translate(' + (Math.sin(t*.5)*120).toFixed(1) + ' 0)'); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

// ===== services: one page per service, switched by the address bar (#web, #social, #ads, #branding) =====
(function(){
  const $ = id => document.getElementById(id);
  const DIAL = '<i aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24"><path d="M21 3 3 10.5l7.6 2.9L13.5 21z" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" transform="scale(-1,1) translate(-24,0)"/></svg></i>';
  const CTA = (h, l, c = 'cta-w', x = '') => `<a class="${c}" href="${h}"${x}><span>${l}</span>${DIAL}</a>`;
  const ARROW = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  const CHK = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#E4572E"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#120500" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const NO = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#EDECE8"/><path d="M8 12h8" stroke="#B5B2AB" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const PLUS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>';
  const fmt = n => 'GH₵' + Math.round(n).toLocaleString('en-GB');
  const TERMS = [[1,0,'Monthly'],[3,.10,'3 months'],[6,.15,'6 months'],[12,.20,'12 months']];
  const ORDER = [['web','Website design'],['social','Social media'],['ads','Ads'],['branding','Branding'],['sms','SMS and email']];

  const VIS = {
    web: "<div class=\"svh-r\" aria-hidden=\"true\">\n        <div class=\"bwm\">\n          <div class=\"bwm-bar\"><i></i><i></i><i></i><span>amasbakery.com.gh</span></div>\n          <div class=\"bwm-site\">\n            <div class=\"ms-nav\"><b>Ama's Bakery</b><span>Menu</span><span>About</span><span>Order</span></div>\n            <div class=\"ms-hero\"><div><small>ACCRA</small><h4>Fresh bread, delivered warm.</h4><span class=\"ms-btn\">Order on WhatsApp</span></div></div>\n            <div class=\"ms-tiles\"><i></i><i></i><i></i></div>\n          </div>\n        </div>\n        <div class=\"fl-card c1\"><small>Google</small><b>Ama's Bakery</b><span class=\"u\">amasbakery.com.gh</span><span>Bakery in Accra \u00b7 Open now</span></div>\n        <div class=\"fl-card c2\"><span class=\"pin\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"#E4572E\" aria-hidden=\"true\"><path d=\"M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z\"/></svg></span><div><b>On Google Maps</b><span>Directions \u00b7 Call \u00b7 Website</span></div></div>\n        <div class=\"fl-card c3\"><small>WhatsApp</small><b>Do you deliver today?</b></div>\n        <div class=\"fl-card c4\"><small>MoMo</small><b>Payment received GH\u20b5120</b></div>\n      </div>\n",
    social: `<div class="svh-r" aria-hidden="true">
      <div class="phm"><div class="phm-top"><b>amasbakery</b><span>Posts</span></div>
        <div class="phm-grid"><i class="g1"></i><i class="g2 v"></i><i class="g3"></i><i class="g4 v"></i><i class="g5"></i><i class="g6"></i><i class="g7"></i><i class="g8 v"></i><i class="g9"></i></div></div>
      <div class="fl-card c1 dk"><small>This month</small><b>16 graphics, 8 videos</b></div>
      <div class="fl-card c2"><small>Instagram message</small><b>Is the cake ready Saturday?</b></div>
      <div class="fl-card c3"><small>Reel posted</small><b>Fresh bread at 7am</b></div>
      <div class="fl-card c4 dk"><small>Meta credit</small><b>$20 boost applied</b></div></div>`,
    ads: `<div class="svh-r" aria-hidden="true">
      <div class="adm"><div class="adm-h"><span class="av">AB</span><div><b>Ama's Bakery</b><small>Sponsored</small></div></div>
        <div class="adm-img"><span>Christmas cakes</span><b>Order yours now</b></div>
        <div class="adm-cta"><span>Delivery across Accra and Tema</span><b>Send WhatsApp message</b></div></div>
      <div class="fl-card c1"><small>New lead · Instant form</small><b>Efua wants a 2-tier cake</b></div>
      <div class="fl-card c2"><small>WhatsApp</small><b>Chat started from your ad</b></div>
      <div class="fl-card c3"><small>SMS follow-up</small><b>Thanks! We'll call you shortly.</b></div>
      <div class="fl-card c4 dk"><small>Meta credit</small><b>$45 on us this month</b></div></div>`,
    branding: `<div class="svh-r" aria-hidden="true">
      <div class="bbm">
        <div class="bb-logo"><span>ama</span></div>
        <div class="bb-sw"><i style="background:#E4572E"><small>#E4572E</small></i><i style="background:#2A1A10"><small>#2A1A10</small></i><i style="background:#F3E2CF"><small>#F3E2CF</small></i></div>
        <div class="bb-type"><b>Aa</b><span>Urbanist<br>Bold, Regular</span></div>
        <div class="bb-card"><b>ama</b><span>Ama Owusu<br>Owner</span></div>
      </div>
      <div class="fl-card c1"><small>Logo</small><b>Approved</b></div>
      <div class="fl-card c2"><small>Brand kit</small><b>Ready to download</b></div>
      <div class="fl-card c3"><small>Templates</small><b>6 social posts</b></div>
      <div class="fl-card c4 dk"><small>Meta credit</small><b>$20 to launch it</b></div></div>`
  };

  const SV = {
    web:{ topic:'Website design', h1:'Beat your competitors with <b>the right website package.</b>',
      p:'We build it, host it for up to 4 years, put you on Google Maps, write the articles that bring searches in and run your first ads, so it starts working from day one.',
      pkHead:'One payment covers your website, hosting and domain, <br>plus a launch that brings the first people in.', billing:'once',
      cards:[
        { name:'1 year', sub:'Website, hosting and domain for 1 year.<br>Renews at GH₵900 a year after that.', price:3900, per:'one<br>payment', mo:'About GH₵325 a month over 1 year',
          items:[[1,'Website design and build'],[1,'Free domain for 1 year'],[1,'Free hosting for 1 year'],[1,'Google Business Profile set up'],[1,'SEO set up with 5 researched articles'],[1,'1 month of free maintenance'],[0,'Meta ad credit for your launch']] },
        { name:'2 years', sub:'Website, hosting and domain for 2 years.<br>Renews at GH₵900 a year after that.', price:4400, per:'one<br>payment', mo:'About GH₵183 a month over 2 years',
          items:[[1,'Website design and build'],[1,'Free domain for 2 years'],[1,'Free hosting for 2 years'],[1,'Google Business Profile set up'],[1,'SEO set up with 10 researched articles'],[1,'2 months of free maintenance'],[1,'$25 Meta ad credit for your launch']] },
        { name:'4 years', tag:'Best value', sub:'Website, hosting and domain for 4 years.<br>Renews at GH₵900 a year after that.', price:5000, per:'one<br>payment', mo:'About GH₵104 a month over 4 years',
          items:[[1,'Website design and build'],[1,'Free domain for 4 years'],[1,'Free hosting for 4 years'],[1,'Google Business Profile set up'],[1,'SEO set up with 20 researched articles'],[1,'3 months of free maintenance'],[1,'$50 Meta ad credit for your launch']] }],
      wide:{ h:'Need more than a standard site?', p:'Online stores, booking systems, payments and member areas.', list:['Online stores','Booking and payments','Member areas'] },
      note:'Every package includes GH₵3,000 workmanship for a standard business site of up to 8 pages. Some industries need more, so we confirm the price after a free call. After the free maintenance, care is optional at GH₵250 a month.',
      worth:{ items:[['Website design and build','GH₵3,000'],['Domain for 4 years','GH₵1,000'],['Hosting for 4 years','GH₵2,400'],['Google Business Profile set up','GH₵500'],['20 researched SEO articles','GH₵4,000'],['3 months of maintenance','GH₵750'],['Meta ad credit','$50']], total:'GH₵11,650 + $50', pkg:'The 4-year package', price:'GH₵5,000', keep:'You keep <b>GH₵6,650</b> and get the <b>$50</b> ad credit on top.',
        reasons:[['Buyers search first.','26.3 million people in Ghana are online. Before they visit or call, most of them look you up.'],['Maps brings people to your door.','Your Google Business Profile puts you on Search and Maps with your hours, photos, directions and a call button.'],['Articles keep working.','Each article answers a question your buyers type into Google, so the site keeps getting found long after launch.']],
        honest:'We can\'t promise a number of sales. We promise a site that\'s built well, easy to find and looked after.' },
      faqs:[['What does “depending on industry” mean?','GH₵3,000 workmanship covers a standard business site of up to 8 pages, like home, about, services, gallery, contact and blog. Online stores, booking systems, payments and member areas take more work, so we price those after a free call.'],
        ['What happens when the free hosting ends?','Your hosting and domain renew at GH₵900 a year. We remind you a month before. If you leave, we help you move the site and domain wherever you want.'],
        ['Do I own the website and the domain?','Yes. The domain is registered in your business name and the website is yours. You get all the logins when we launch.'],
        ['Who writes the articles?','We do. We research what people in your industry and city type into Google, then write and publish the articles over your first months, about one a week.'],
        ['How does the Meta ad credit work?','We pay for your first Facebook and Instagram ads up to the credit amount and set them up to send people to your new site or WhatsApp.'],
        ['How long does it take?','Two to four weeks for most sites once we have your logo, photos and details. Online stores take longer.'],
        ['Can I pay in parts?','Yes. Pay 60% to start and 40% at launch, by MoMo or bank transfer.']] },

    social:{ topic:'Social media', h1:'Beat your competitors with <b>the right social media package.</b>',
      p:'Graphics and short videos made for your business every month, posted on time, with messages answered and a Meta ad credit to push your best posts further.',
      pkHead:'Graphics and videos every month, plus Meta ad credit. <br>Pay for longer and save.', billing:'terms',
      cards:[
        { name:'Starter', sub:'For pages that need to come alive.<br>Facebook and Instagram.', base:1800,
          items:[[1,'12 graphics a month'],[1,'4 short videos a month'],[1,'Captions and hashtags written'],[1,'Daily check on messages'],[1,'Monthly report'],[1,'$10 Meta ad credit every month']] },
        { name:'Growth', tag:'Most picked', sub:'For businesses ready to sell more.<br>Facebook, Instagram and TikTok.', base:3200,
          items:[[1,'16 graphics a month'],[1,'8 short videos a month'],[1,'Content plan you approve'],[1,'Same-day replies to messages'],[1,'Weekly report'],[1,'$20 Meta ad credit every month']] },
        { name:'Pro', sub:'For brands that want to own their space.<br>Every channel, including YouTube Shorts.', base:4800,
          items:[[1,'20 graphics a month'],[1,'12 short videos a month'],[1,'One content shoot a month'],[1,'Replies 7 days a week'],[1,'Weekly numbers call'],[1,'$30 Meta ad credit every month']] }],
      wide:{ h:'Running a launch or an event?', p:'Campaign content for openings, promos and events, quoted after a call.', list:['Launch campaigns','Event coverage','Influencer posts'] },
      note:'Prices are per month. Pay for 3, 6 or 12 months upfront and save. Ad spend beyond your monthly credit is paid straight to Meta or TikTok.',
      worth:{ items:[['16 graphics','GH₵1,600'],['8 short videos','GH₵2,000'],['Daily page management and replies','GH₵800'],['Monthly content plan','GH₵300'],['Weekly reports','GH₵300'],['Meta ad credit','$20']], total:'GH₵5,000 + $20', pkg:'Growth, per month', price:'GH₵3,200', keep:'You keep <b>GH₵1,800</b> a month and get the <b>$20</b> ad credit on top.',
        reasons:[['People are already scrolling.','Facebook ads alone can reach 8.4 million people in Ghana. Your page should be there when they scroll.'],['Video shows, photos tell.','Short videos show your product in use, how it\'s made and who\'s behind it. That\'s what makes people message.'],['Replies close sales.','Most buyers ask before they pay. A fast, friendly reply keeps them from buying next door.']],
        honest:'We can\'t promise a number of followers or sales. We promise content every week, replies on time and honest numbers.' },
      faqs:[['Do I have to create the content?','No. Send us photos and short clips from your phone. We design the graphics, edit the videos, write the captions and post them. Pro includes one content shoot a month.'],
        ['Which platforms do you cover?','Starter covers Facebook and Instagram. Growth adds TikTok. Pro covers every channel you need, including YouTube Shorts and LinkedIn.'],
        ['How does the Meta ad credit work?','Every month we use the credit to boost your best post so more people in your area see it. You can add your own budget on top.'],
        ['Do I approve posts before they go out?','Yes. You get the month\'s plan to approve, and you can ask for changes before anything is posted.'],
        ['Is there a contract?','Monthly plans run month to month. If you pay for 3, 6 or 12 months upfront, you get the discount for that period.']] },

    ads:{ topic:'Ads', h1:'Beat your competitors with <b>the right ads package.</b>',
      p:'We make the ad graphics and videos, run them on Facebook, Instagram and TikTok, follow up every lead by SMS and add Meta ad credit every month.',
      pkHead:'Ad graphics and videos every month, plus Meta ad credit. <br>Pay for longer and save.', billing:'terms',
      cards:[
        { name:'Starter', sub:'For your first steady stream of leads.<br>Facebook and Instagram.', base:1000,
          items:[[1,'4 ad graphics a month'],[1,'2 ad videos a month'],[1,'Leads to Instant Form or WhatsApp'],[1,'Weekly check and tweaks'],[1,'Monthly report'],[1,'$20 Meta ad credit every month']] },
        { name:'Growth', tag:'Most picked', sub:'For businesses ready to scale up.<br>Facebook, Instagram and TikTok.', base:1800,
          items:[[1,'6 ad graphics a month'],[1,'4 ad videos a month'],[1,'SMS follow-up to every lead'],[1,'Twice-weekly optimisation'],[1,'Weekly report'],[1,'$45 Meta ad credit every month']] },
        { name:'Pro', sub:'For brands running ads everywhere.<br>Adds Google and YouTube ads.', base:2400,
          items:[[1,'10 ad graphics a month'],[1,'6 ad videos a month'],[1,'SMS and email follow-up'],[1,'Daily checks'],[1,'Weekly numbers call'],[1,'$55 Meta ad credit every month']] }],
      wide:{ h:'Big budget or many locations?', p:'Multi-branch and high-spend campaigns, quoted after a call.', list:['Several branches','Bigger budgets','Seasonal campaigns'] },
      note:'Prices are our management fee per month. Pay for 3, 6 or 12 months upfront and save. Ad spend beyond your monthly credit is paid straight to Meta, TikTok or Google.',
      worth:{ items:[['6 ad graphics','GH₵600'],['4 ad videos','GH₵1,000'],['Campaign set up and targeting','GH₵600'],['Twice-weekly optimisation','GH₵800'],['SMS follow-up set up','GH₵300'],['Meta ad credit','$45']], total:'GH₵3,300 + $45', pkg:'Growth, per month', price:'GH₵1,800', keep:'You keep <b>GH₵1,500</b> a month and get the <b>$45</b> ad credit on top.',
        reasons:[['Reach people who don\'t follow you yet.','Facebook ads can reach 8.4 million people in Ghana and YouTube ads 8.59 million. Ads put you in front of them.'],['Leads land where you already sell.','Every ad sends people to an Instant Form or straight to your WhatsApp, so you can answer them right away.'],['Follow-up turns interest into sales.','An SMS goes to every lead within minutes, so they remember you when you call.']],
        honest:'We can\'t promise a number of leads or sales. We promise ads that are watched closely, tested often and reported honestly.' },
      faqs:[['Is ad spend included?','Your monthly Meta credit is included. Anything above that is paid straight to Meta, TikTok or Google from your own card or account, so you always see exactly what was spent.'],
        ['Do you make the ads?','Yes. Every package includes ad graphics and short ad videos made for your business each month.'],
        ['What is SMS follow-up?','When someone fills your form, they get an SMS from your business name within minutes, thanking them and telling them what happens next.'],
        ['How soon will I see leads?','Most campaigns start bringing leads in the first week. We spend the first two weeks testing to find what works best.'],
        ['Is there a contract?','Monthly plans run month to month. If you pay for 3, 6 or 12 months upfront, you get the discount for that period.']] },

    branding:{ topic:'Branding', h1:'Beat your competitors with <b>the right branding package.</b>',
      p:'Logo, colours, fonts and ready-to-use graphics and video templates, so every post, flyer and profile looks like you. Plus Meta ad credit to launch it.',
      pkHead:'One payment for a brand you can use everywhere, <br>plus Meta ad credit to announce it.', billing:'once',
      cards:[
        { name:'Logo', sub:'For new businesses.<br>A logo you can use anywhere.', price:1200, per:'one<br>payment', mo:'Delivered in about 1 week',
          items:[[1,'3 logo ideas to choose from'],[1,'2 rounds of changes'],[1,'Profile picture and cover photo'],[1,'All file types'],[0,'Social media templates'],[1,'$10 Meta ad credit to announce it']] },
        { name:'Brand kit', tag:'Most picked', sub:'For businesses ready to look consistent.<br>Logo plus everything around it.', price:2500, per:'one<br>payment', mo:'Delivered in about 2 weeks',
          items:[[1,'Logo, colours and fonts'],[1,'Business card design'],[1,'Flyer template'],[1,'6 social media graphic templates'],[1,'Animated logo video'],[1,'$20 Meta ad credit to launch it']] },
        { name:'Full identity', sub:'For brands going big.<br>Guidelines your whole team can follow.', price:4500, per:'one<br>payment', mo:'Delivered in about 3 weeks',
          items:[[1,'Everything in Brand kit'],[1,'Brand guidelines document'],[1,'Letterhead, invoice and receipt'],[1,'Signage and uniform mock-ups'],[1,'3 video templates for reels'],[1,'$30 Meta ad credit to launch it']] }],
      wide:{ h:'Rebranding an established business?', p:'New look for a business people already know, done without losing them.', list:['Rebrands','Packaging','Shop signage'] },
      note:'Pay once, or 60% to start and 40% on delivery. You own every file we make for you.',
      worth:{ items:[['Logo design','GH₵1,500'],['Colours and fonts','GH₵400'],['Business card design','GH₵300'],['Flyer template','GH₵300'],['6 social media templates','GH₵600'],['Animated logo video','GH₵600'],['Meta ad credit','$20']], total:'GH₵3,700 + $20', pkg:'Brand kit', price:'GH₵2,500', keep:'You keep <b>GH₵1,200</b> and get the <b>$20</b> ad credit on top.',
        reasons:[['People judge before they read.','A clean logo and colours tell people you\'re serious before they read a word.'],['Same look, more trust.','When every post, flyer and receipt looks the same, people remember you and trust you faster.'],['Your launch gets seen.','The Meta ad credit puts your new look in front of people in your area from day one.']],
        honest:'We can\'t promise how people will feel. We promise a brand that\'s thought through, consistent and easy for you to use.' },
      faqs:[['How many changes can I ask for?','Two rounds of changes on every package. Most people are happy after the first.'],
        ['Do I own the files?','Yes. You get every file in every format, and the rights to use them however you want.'],
        ['I already have a logo. Can you refresh it?','Yes. We can tidy up your current logo and build the brand kit around it. Ask on a free call.'],
        ['How does the launch credit work?','We run a Facebook and Instagram ad announcing your new look, paid for with your Meta credit.'],
        ['Can I pay in parts?','Yes. Pay 60% to start and 40% on delivery, by MoMo or bank transfer.']] },

    sms:{ topic:'SMS and email', h1:'Beat your competitors with <b>the right SMS and email package.</b>',
      p:'Messages that bring buyers back: offers, reminders and thank-yous by SMS from your business name, plus email newsletters, all written and sent for you.',
      pkHead:'SMS credits, messages written for you and follow-ups that run on their own. <br>Pay for longer and save.', billing:'terms',
      cards:[
        { name:'Starter', sub:'For businesses with a customer list to wake up.<br>SMS only.', base:600,
          items:[[1,'1,500 SMS a month included'],[1,'Sender ID in your business name'],[1,'2 offer campaigns a month'],[1,'Customer list cleaned and sorted'],[1,'Monthly report'],[0,'Email newsletters']] },
        { name:'Growth', tag:'Most picked', sub:'For businesses ready to bring buyers back.<br>SMS and email.', base:1200,
          items:[[1,'4,000 SMS a month included'],[1,'4 SMS campaigns a month'],[1,'2 email newsletters a month'],[1,'Automatic follow-up for new leads'],[1,'Birthday and thank-you messages'],[1,'Weekly report']] },
        { name:'Pro', sub:'For brands that sell to their list every week.<br>Everything automated.', base:2000,
          items:[[1,'8,000 SMS a month included'],[1,'Weekly SMS campaigns'],[1,'4 email newsletters a month'],[1,'Payment and booking reminders'],[1,'Lists split by what people buy'],[1,'Weekly numbers call']] }],
      wide:{ h:'Big list or many branches?', p:'Large lists, several sender IDs and custom automations, quoted after a call.', list:['Lists above 20,000','Several branches','Custom automations'] },
      note:'Prices are per month and include the SMS credits listed. Extra SMS cost about GH₵0.04 each. Pay for 3, 6 or 12 months upfront and save. Sender IDs need about a week to be approved by the networks.',
      worth:{ items:[['4,000 SMS credits','GH₵160'],['4 SMS campaigns written and sent','GH₵600'],['2 email newsletters designed and sent','GH₵700'],['Lead follow-up set up','GH₵300'],['Birthday and thank-you messages','GH₵200'],['Weekly reports','GH₵300']], total:'GH₵2,260', pkg:'Growth, per month', price:'GH₵1,200', keep:'You keep <b>GH₵1,060</b> a month.',
        reasons:[['Your old buyers are your cheapest sales.','People who bought once already trust you. A short message at the right time brings many of them back.'],['SMS gets read.','An SMS from your business name lands on every kind of phone, with or without data, and most people read it within minutes.'],['Follow-ups shouldn\'t depend on memory.','Thank-yous, reminders and offers go out on their own, so no lead is left waiting.']],
        honest:'We can\'t promise a number of sales. We promise messages that are written well, sent on time and reported honestly.' },
      faqs:[['Where do the phone numbers come from?','From your own customers: past buyers, people who messaged you and people who filled your forms. We never buy lists, and every message has a way to stop receiving them.'],
        ['What is a sender ID?','The name that shows instead of a number, like AMASBAKERY. We register it with the networks for you. Approval takes about a week.'],
        ['What happens if I use up my SMS?','We tell you before you run out. Extra SMS cost about GH₵0.04 each, paid by MoMo.'],
        ['Do you write the messages?','Yes. You approve every campaign before it goes out.'],
        ['Is there a contract?','Monthly plans run month to month. If you pay for 3, 6 or 12 months upfront, you get the discount for that period.']] }
  };

  // ===== hero visual: stacked layers that drop in, Flinta-style, on black =====
  const ICON = {
    all:'<path d="M2 9c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-1"/><path d="M2 14c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-1"/><path d="M2 19c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-1"/>',
    web:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
    social:'<path d="M12 20s-7-4.3-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.7 12 20 12 20z"/>',
    ads:'<path d="M4 10v4h3l7 4V6L7 10H4z"/><path d="M17.5 9a4 4 0 0 1 0 6M7 14l1.5 5h3"/>',
    branding:'<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',
    sms:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5 12 13l8.5-6.5"/>',
    work:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>'
  };
  const rh = (cx, cy, w, h) => `${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}`;
  function iso(k){ return '';
    const cx = 210, W = 300, H = 172, ys = [262, 232, 202, 160], fills = ['rgba(255,255,255,.05)','rgba(255,255,255,.09)','rgba(255,255,255,.14)','#F4F3F0'];
    const layers = ys.map((y, i) => `<g class="ly-f" style="--a:${(i + 1) * 3}px;--fd:${i * .25}s"><g class="ly" style="--d:${.15 + (ys.length - 1 - i) * .14}s">
        <polygon points="${rh(cx, y, W, H)}" fill="${fills[i]}" stroke="${fills[i]}" stroke-width="36" stroke-linejoin="round"/>
        ${i === ys.length - 1 ? `
        <clipPath id="topClip"><polygon points="${rh(cx, y, W + 30, H + 18)}"/></clipPath>
        ${k === 'all' ? `<g clip-path="url(#topClip)" class="rip">${[0, 1, 2, 3].map(r => `<ellipse cx="${cx}" cy="${y}" rx="170" ry="98" style="--rd:${r * 1.1}s"/>`).join('')}</g>` : `<g clip-path="url(#topClip)" class="sheen"><polygon points="${rh(cx - 260, y, 120, 400)}" fill="rgba(228,87,46,.10)"/></g>`}
        <polygon points="${rh(cx, y, 104, 60)}" fill="#E4572E" stroke="#E4572E" stroke-width="18" stroke-linejoin="round"/>
        <g transform="translate(${cx},${y}) matrix(1.25,.62,-1.25,.62,0,0) translate(-12,-12)" fill="none" stroke="#120500" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</g>` : ''}
      </g></g>`).join('');
    return `<div class="svh-r iso-wrap" aria-hidden="true"><svg class="iso" viewBox="0 0 420 340">${layers}</svg></div>`;
  }
  // ===== portfolio =====
  const WORK = [
    { id:'fb', client:'Facebook pages we manage', what:'Strictly CFC and the pages we run every week', svc:['social'], mk:'fb', imgs:['fb-cfc','fb-pages1','fb-pages2'] },
    { id:'nova', client:'Nova City Hotel', what:'Logo and brand guidelines', svc:['branding'], mk:'slides', imgs:['nova-1','nova-3','nova-4','nova-5','nova-6','nova-7','nova-logo'] },
    { id:'lasting', client:'Lasting Eats', what:'Valentine packages and cupcake ads', svc:['social','ads'], mk:'phones', imgs:['valentine','cupcakes'] },
    { id:'mint', client:'MintStack', what:'Brand identity and guidelines', svc:['branding'], mk:'board', imgs:['mint'] },
    { id:'hpc', client:'His Praise Chorale', what:'Event flyer and livestream overlay', svc:['social'], mk:'stack', imgs:['beach','hire'] },
    { id:'bd', client:'Black Descent Trading', what:'Company profile', svc:['branding'], mk:'pages', imgs:['bd-01','bd-02','bd-06','bd-07','bd-08','bd-09'] },
    { id:'iron', client:'Church of Christ, Iron City', what:'Singles seminar flyer', svc:['social','ads'], mk:'poster', imgs:['iron'] },
    { id:'crypto', client:'Crypto Trading Conference', what:'Conference flyer', svc:['social','ads'], mk:'phone', imgs:['crypto'] },
    { id:'doresa', client:'Doresa', what:'Online perfume and jewellery store', svc:['web'], mk:'scroll', imgs:['site-doresa'], url:'https://shopdoresa.com', tint:'#3a2414', dur:46 },
    { id:'cfc', client:'Strictly CFC', what:'Chelsea news site, 262K Google impressions', svc:['web'], mk:'scroll', imgs:['site-cfc'], url:'https://strictlycfc.com', tint:'#12205e', dur:38 },
    { id:'move', client:'Move Abroad GH', what:'Scholarships, visas and study abroad news', svc:['web'], mk:'scroll', imgs:['site-move'], url:'https://moveabroadgh.com', tint:'#4a1018', dur:24 },
    { id:'scout', client:'Scout FX', what:'Trading education and seminars', svc:['web'], mk:'scroll', imgs:['site-scout'], url:'https://scoutsfx.com', tint:'#2a2a06', dur:18 },
    { id:'luda', client:'LUDA', what:'Website for a party official', svc:['web'], mk:'scroll', imgs:['site-luda'], url:'https://luda-site.netlify.app', tint:'#3a0a10', dur:16 },
    { id:'book', client:'Steward Book', what:'Record-book web app for shops', svc:['web'], mk:'device', imgs:['sb-desk','sb-phone'] },
    { id:'tools', client:'Steward Eye free tools', what:'Invoice, receipt, QR and branding tools', svc:['web'], mk:'browsers', imgs:['tools-landing','tools-invoice'] },
    { id:'admin', client:'Steward Eye admin', what:'Analytics, bookings and blog dashboard', svc:['web'], mk:'browser', imgs:['admin'] }
  ];
  const SVNAME = { web:'Website design', social:'Social media', ads:'Ads', branding:'Branding', sms:'SMS and email' };
  const im = (n, cls = '') => `<img class="${cls}" src="/img/work/${n}.jpg" alt="" loading="lazy" decoding="async">`;
  const MK = {
    slides:w => `<div class="mk mk-slides">${w.imgs.slice(0, 4).reverse().map((n, i) => `<div class="sl" style="--i:${i}">${im(n)}</div>`).join('')}</div>`,
    phones:w => `<div class="mk mk-phones"><div class="phn p1">${im(w.imgs[1])}</div><div class="phn p2">${im(w.imgs[0])}</div></div>`,
    board:w => `<div class="mk mk-board"><div class="bd-frame">${im(w.imgs[0], 'pan')}</div></div>`,
    stack:w => `<div class="mk mk-stack"><div class="cd c2">${im(w.imgs[1])}</div><div class="cd c1">${im(w.imgs[0])}</div></div>`,
    pages:w => `<div class="mk mk-pages">${[2, 1, 0].map(i => `<div class="pg g${i}">${im(w.imgs[i])}</div>`).join('')}</div>`,
    poster:w => `<div class="mk mk-poster"><div class="pst">${im(w.imgs[0])}</div></div>`,
    phone:w => `<div class="mk mk-phone"><div class="phn p1">${im(w.imgs[0])}</div></div>`,
    device:w => `<div class="mk mk-device"><div class="brw"><div class="bar"><i></i><i></i><i></i></div>${im(w.imgs[0])}</div><div class="phn p1">${im(w.imgs[1])}</div></div>`,
    browsers:w => `<div class="mk mk-browsers"><div class="brw b2"><div class="bar"><i></i><i></i><i></i></div>${im(w.imgs[1])}</div><div class="brw b1"><div class="bar"><i></i><i></i><i></i></div>${im(w.imgs[0])}</div></div>`,
    fb:w => `<div class="mk mk-fb"><div class="brw f3"><div class="bar"><i></i><i></i><i></i></div>${im(w.imgs[2])}</div><div class="brw f2"><div class="bar"><i></i><i></i><i></i></div>${im(w.imgs[1])}</div><div class="brw f1"><div class="bar"><i></i><i></i><i></i></div>${im(w.imgs[0])}</div></div>`,
    scroll:w => `<div class="mk mk-scroll" style="--tint:${w.tint}"><div class="sp"><div class="sp-scr" style="background-image:url(/img/work/${w.imgs[0]}.jpg);--dur:${w.dur}s"></div></div></div>`,
    browser:w => `<div class="mk mk-browser"><div class="brw"><div class="bar"><i></i><i></i><i></i></div>${im(w.imgs[0])}</div></div>`
  };
  const wcard = (w, big) => w.url ? `<a class="wk ${big ? 'big' : ''}" href="${w.url}" target="_blank" rel="noopener" aria-label="Visit ${w.client}, ${w.what} (opens in a new tab)">
      <span class="wk-stage">${MK[w.mk](w)}</span>
      <span class="wk-txt"><b>${w.client}</b><span>${w.what}</span><small>Visit site ↗</small></span></a>` : `<button type="button" class="wk ${big ? 'big' : ''}" data-work="${w.id}" aria-label="View ${w.client}, ${w.what}">
      <span class="wk-stage">${MK[w.mk](w)}</span>
      <span class="wk-txt"><b>${w.client}</b><span>${w.what}</span><small>${w.svc.map(s => SVNAME[s]).join(' · ')}</small></span></button>`;
  const PAGES = [['Strictly CFC','Chelsea fan news, 169K followers'],['Scout FX','Forex education'],['Nikimanfx','Forex training'],['Black Descent Trading','Construction and trading'],['Lasting Eats','Food and catering'],['Krossover Transport Agency','Transport'],['Chelsea Talk','Football'],['The Real Arsenal','Football'],['Epic stories','Entertainment'],['The Movie Guys','Movies'],['Midnight Between Us','Stories'],['WYNIH',''],['Steward Eye','Our own page']];
  const PCOL = ['#E4572E','#1E3A8A','#7C2D12','#B8860B','#0F5132','#5B21B6','#9F1239','#0E7490','#374151'];
  let WF = 'all';
  // fill every row: widen 0, 1 or 2 cards so the 3-column grid has no gaps
  const wide = (n, i) => { const w = (3 - n % 3) % 3; return (w >= 1 && i === 0) || (w === 2 && i === n - 1); };
  function workSection(k){
    if (k === 'work'){
      const grid = ids => { const list = WORK.filter(w => ids.includes(w.id)); return `<div class="wk-grid">${list.map((w, i) => wcard(w, wide(list.length, i))).join('')}</div>`; };
      const rows = PAGES.map(([n, c], i) => `<li><span class="pav" style="background:${PCOL[i % PCOL.length]}">${n.replace(/^The /, '').split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase()}</span><span class="pnm"><b>${n}</b>${c ? `<small>${c}</small>` : ''}</span></li>`).join('');
      $('svWork').innerHTML = `
        <div class="ws">
          <div class="ws-head"><span class="ws-n">01</span><h2 class="big">Social media</h2><a class="more" href="#social">Social media packages →</a></div>
          <div class="pgx">
            <div class="pgx-stats">
              <div class="pgx-s"><b data-count="20">20</b><span>Facebook pages we run every week</span></div>
              <div class="pgx-s o"><b>169K</b><span>followers on Strictly CFC, one of the pages we manage</span></div>
              <div class="pgx-s"><b>7</b><span>industries, from football and forex to food, transport and construction</span></div>
            </div>
            <div class="pgx-panel" aria-label="Some of the pages we manage">
              <div class="pgx-top"><b>Pages we run</b><span>${PAGES.length} of 20 shown</span></div>
              <div class="pgx-list"><ul>${rows}</ul><ul aria-hidden="true">${rows}</ul></div>
            </div>
          </div>
          <h3 class="ws-sub">Inside the pages, and the graphics we made for them</h3>
          ${grid(['fb','lasting','hpc','iron','crypto'])}
        </div>
        <div class="ws">
          <div class="ws-head"><span class="ws-n">02</span><h2 class="big">Branding</h2><a class="more" href="#branding">Branding packages →</a></div>
          ${grid(['nova','mint','bd'])}
        </div>
        <div class="ws">
          <div class="ws-head"><span class="ws-n">03</span><h2 class="big">Websites</h2><a class="more" href="#web">Website packages →</a></div>
          <div class="ws-gsc"><div><b>2.9K</b><span>clicks from Google</span></div><div class="o"><b>275K</b><span>times shown in search</span></div><div><b>5</b><span>live sites, from stores to news</span></div></div>
          ${grid(['doresa','cfc','move','scout','luda','book','tools','admin'])}
        </div>`;
      return;
    }
    const list = k === 'all' ? WORK.filter(w => ['doresa','nova','lasting','cfc','mint','crypto'].includes(w.id)) : WORK.filter(w => w.svc.includes(k === 'sms' ? 'ads' : k)).slice(0, 6);
    $('svWork').innerHTML = `<div class="sv-head"><h2 class="big hl" style="max-width:15ch">${k === 'all' ? 'Proof, <b>not promises.</b>' : 'Work that <b>wins customers.</b>'}<span class="sub">Real clients, real pages, real results.</span></h2><a class="more" href="#work" data-wfilter="${k === 'all' ? 'all' : k}">See all work →</a></div>
      <div class="wk-grid">${list.map((w, i) => wcard(w, wide(list.length, i))).join('')}</div>`;
  }
  // lightbox
  const lb = document.createElement('div'); lb.className = 'lb'; lb.id = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.hidden = true; document.body.appendChild(lb);
  let LW = null, LI = 0, lastF = null;
  function lbShow(){
    const w = LW;
    lb.innerHTML = `<div class="lb-top"><div><b>${w.client}</b><span>${w.what}</span></div><span class="lb-n">${LI + 1} / ${w.imgs.length}</span><button type="button" class="lb-x" data-lb="x" aria-label="Close">×</button></div>
      <div class="lb-stage">${w.imgs.length > 1 ? '<button type="button" class="lb-nav prev" data-lb="p" aria-label="Previous">‹</button>' : ''}<img src="/img/work/${w.imgs[LI]}.jpg" alt="${w.client}, ${w.what}, image ${LI + 1}">${w.imgs.length > 1 ? '<button type="button" class="lb-nav next" data-lb="n" aria-label="Next">›</button>' : ''}</div>
      ${w.imgs.length > 1 ? `<div class="lb-th">${w.imgs.map((n, i) => `<button type="button" data-lbi="${i}" aria-label="Image ${i + 1}" aria-current="${i === LI}">${im(n)}</button>`).join('')}</div>` : ''}`;
  }
  function lbOpen(id){ LW = WORK.find(w => w.id === id); LI = 0; lastF = document.activeElement; lbShow(); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus(); }
  function lbClose(){ lb.hidden = true; document.body.style.overflow = ''; lastF && lastF.focus && lastF.focus(); }
  lb.addEventListener('click', e => {
    if (e.target === lb){ lbClose(); return; }
    const b = e.target.closest('[data-lb]'); if (b){ const a = b.dataset.lb; if (a === 'x') return lbClose(); LI = (LI + (a === 'n' ? 1 : -1) + LW.imgs.length) % LW.imgs.length; lbShow(); return; }
    const t = e.target.closest('[data-lbi]'); if (t){ LI = +t.dataset.lbi; lbShow(); }
  });
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') lbClose(); if (LW && LW.imgs.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')){ LI = (LI + (e.key === 'ArrowRight' ? 1 : -1) + LW.imgs.length) % LW.imgs.length; lbShow(); } });
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-work]'); if (c){ lbOpen(c.dataset.work); return; }
    const f = e.target.closest('[data-wf]'); if (f){ WF = f.dataset.wf; workSection('work'); return; }
    const l = e.target.closest('[data-wfilter]'); if (l){ WF = l.dataset.wfilter; }
  }, true);
  let cur = 'web', term = 0;
  const priceFor = c => { const [n, d] = TERMS[term]; const pm = Math.round(c.base * (1 - d) / 10) * 10; return { pm, total:pm * n, save:(c.base - pm) * n, n }; };
  // "Get started" opens WhatsApp with the package written in (se.js fills the message); a free call is the second choice
  const planActs = (s, c, cost) => {
    const ref = (s.topic + '-' + c.name).toUpperCase().replace(/[^A-Z0-9]+/g, '-');
    return `<div class="pc-acts">${CTA('https://wa.me/233533806791', 'Get started', 'cta-w sm', ` target="_blank" rel="noopener" data-wa="${s.topic}, ${c.name} package (${cost})" data-ref="${ref}" data-track="WhatsApp: ${s.topic}, ${c.name}"`)}<a class="pc-link" href="#book" data-jump>or book a free call</a></div>`;
  };
  function cardHTML(c, s){
    let price, per, mo, cost;
    if (s.billing === 'terms'){ const p = priceFor(c); price = fmt(p.pm); per = '/ month'; mo = p.n === 1 ? 'Billed monthly' : `${fmt(p.total)} every ${p.n} months · save ${fmt(p.save)}`; cost = p.n === 1 ? `${price} a month` : `${price} a month, paying for ${p.n} months`; }
    else { price = fmt(c.price); per = c.per; mo = c.mo; cost = `${price}, one payment`; }
    return `<article class="pc">
      <div class="pc-top"><h3>${c.name}</h3>${c.tag ? `<span class="pc-tag">${c.tag}</span>` : ''}</div>
      <p class="pc-sub">${c.sub}</p>
      <div class="pc-price"><b>${price}</b><span>${per}</span></div>
      <p class="pc-mo">${mo}</p>
      <ul>${c.items.map(([ok, t]) => `<li class="${ok ? '' : 'off'}">${ok ? CHK : NO}${t}</li>`).join('')}</ul>
      ${planActs(s, c, cost)}</article>`;
  }
  function renderCards(){ const s = SV[cur]; $('svCards').innerHTML = s.cards.map(c => cardHTML(c, s)).join(''); document.querySelectorAll('[data-term]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.term === term)); }
  // "Why you need it", shown before the packages: the gaps competitors use, in the buyer's own words
  const NEED = {
    web:{ h:'Why am I losing customers <b>who search for me?</b>', sub:'They looked you up. What they found decided the sale.', rows:[
      ['Not on Google or Maps', 'They type what you sell and your area into Google. If you aren\'t there with photos, hours and reviews, the call goes to the business that is.', 'Google Search, Maps'],
      ['A page that looks abandoned', 'An old Facebook page or a broken link makes people wonder if you\'re still open. A clean site tells them you\'re serious before you say a word.', 'Your website'],
      ['No price, no way to pay', 'If it takes ten messages to find the price or your MoMo number, many people give up. Show the price and let them pay in seconds.', 'MoMo, Paystack, WhatsApp'],
      ['Slow on their phone', 'Most of your buyers are on mobile data. A site that takes ages to load loses them before the first picture shows.', 'Phones, mobile data']] },
    social:{ h:'Why isn\'t my page <b>bringing in sales?</b>', sub:'Posting isn\'t the problem. What you post, and when, is.', rows:[
      ['Posts that hide what you sell', 'Pretty flyers that don\'t show the product or the price get a like, not a message. Every post should make it obvious what you sell and how to buy.', 'Facebook, Instagram'],
      ['Posting when you remember', 'A page that goes quiet for weeks looks closed. A steady plan keeps you in front of people on the day they\'re ready to buy.', 'Monthly content plan'],
      ['No short videos', 'Short videos reach far more people than flyers, especially on TikTok and Reels. Post only flyers, and most people never see you.', 'TikTok, Reels, Shorts'],
      ['Messages left on read', 'Comments and DMs are buyers asking questions. Answer late, and they\'ve already bought from whoever answered first.', 'DMs, comments, WhatsApp']] },
    ads:{ h:'Why are my ads <b>not bringing buyers?</b>', sub:'Boosting a post isn\'t the same as running ads.', rows:[
      ['Boosting instead of targeting', 'The boost button shows your post to whoever Facebook picks. Proper ads choose the area, age and interests of the people most likely to buy.', 'Meta Ads Manager'],
      ['Ads that lead nowhere', 'Likes don\'t pay the bills. Ads should send people straight to your WhatsApp or website, where they can ask and buy.', 'WhatsApp, your website'],
      ['One ad, run until it dies', 'People stop noticing the same ad after a while. Fresh graphics and videos, tested against each other, keep the cost of each buyer down.', 'Facebook, Instagram, TikTok'],
      ['No follow-up', 'Plenty of people who message from an ad don\'t buy that day. An SMS a few days later brings many of them back.', 'SMS, WhatsApp']] },
    branding:{ h:'Why do customers <b>trust them over me?</b>', sub:'People judge how you look before they hear what you charge.', rows:[
      ['A different look everywhere', 'A new logo, colour and font on every flyer makes a business look small. The same look everywhere makes you look established.', 'Flyers, posts, signboard'],
      ['A logo that fails small', 'Your logo has to read on a profile picture, a sticker and a shop front. Many only work big, so they vanish where it counts.', 'Profile pictures, packaging'],
      ['Every design from scratch', 'Without templates, every post takes too long and looks a little off. A brand kit makes good-looking posts quick.', 'Templates'],
      ['Premium prices, cheap look', 'If your prices are high and your look isn\'t, people walk away. A strong brand makes your price feel fair.', 'Everywhere customers see you']] },
    sms:{ h:'Why don\'t customers <b>come back?</b>', sub:'They liked you. They just forgot you.', rows:[
      ['No list of past buyers', 'Most businesses never keep their customers\' numbers. Without a list, every sale is a one-off.', 'Your customer list'],
      ['Asked, but didn\'t buy', 'Lots of people ask the price and go quiet. A friendly SMS a day or two later brings many of them back.', 'SMS, WhatsApp'],
      ['Messages from a strange number', 'An SMS from an unknown number looks like a scam. Sent from your business name, it gets read.', 'SMS sender name'],
      ['Offers nobody hears about', 'A sale only works if people know about it. One message to your list on the right day can fill the shop.', 'SMS, email']] }
  };
  // the black row walks down the list while it's on screen, like the home page
  let needTimer = null, needI = 0, needHold = false;
  const needRows = () => [...document.querySelectorAll('#svNeed .mrow')];
  const needSet = k => needRows().forEach((r, j) => r.classList.toggle('on', j === k));
  const needSee = new IntersectionObserver(es => {
    if (es[0].isIntersecting && !matchMedia('(prefers-reduced-motion: reduce)').matches){ if (!needTimer) needTimer = setInterval(() => { const n = needRows().length; if (needHold || document.hidden || !n) return; needI = (needI + 1) % n; needSet(needI); }, 2600); }
    else { clearInterval(needTimer); needTimer = null; }
  }, { threshold:.3 });
  needSee.observe($('svNeed'));
  function renderNeed(k){
    const n = NEED[k];
    $('svNeedIn').innerHTML = `<div class="sv-head"><h2 class="big hl" style="max-width:17ch">${n.h}<span class="sub">${n.sub}</span></h2><a class="more" href="#packages">See the packages →</a></div>
      <div class="meet">${n.rows.map(([h, p, w], i) => `<div class="mrow"><span class="n">0${i + 1}</span><h3>${h}</h3><p>${p}</p><span class="w">${w}</span></div>`).join('')}</div>`;
    needI = 0; needSet(0);
    needRows().forEach((r, j) => { r.addEventListener('mouseenter', () => { needHold = true; needI = j; needSet(j); }); r.addEventListener('mouseleave', () => { needHold = false; }); });
  }
  function render(k){
    cur = SV[k] ? k : 'web'; const s = SV[cur];
    $('svHero').innerHTML = `<div class="svh-l">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="#all">Services</a><span>›</span><span aria-current="page">${ORDER.find(o => o[0] === cur)[1]}</span></nav>
        <h1>${s.h1}</h1>
        <div class="acts">${CTA('#packages', 'See packages', 'cta-w anim', ' data-jump')}</div>
      </div>${iso(cur)}`;
    $('svPk').innerHTML = `<div class="pl-head"><h2 class="big hl" style="max-width:15ch">Pick your package. <b>Start this week.</b><span class="sub">${s.pkHead.replace('<br>', '')}</span></h2><div class="pl-r">${s.billing === 'terms' ? `<div class="terms" role="group" aria-label="How long to pay for">${TERMS.map(([n, d, l], i) => `<button type="button" data-term="${i}" aria-pressed="${i === term}">${l}${d ? `<small>save ${d * 100}%</small>` : ''}</button>`).join('')}</div>` : ''}</div></div>
      <div class="pcards" id="svCards"></div>
      <article class="pwide"><div><h3>${s.wide.h}</h3><p>${s.wide.p}</p></div><div class="pw-price"><b>Quoted</b><span>after a free call</span></div><ul>${s.wide.list.map(t => `<li>${CHK}${t}</li>`).join('')}</ul>${CTA('#book', 'Get a quote', 'cta-w sm', ' data-jump')}</article>
      <p class="cmp-note">${s.note}</p>`;
    renderCards();
    renderNeed(cur);
    const w = s.worth;
    $('svWorth').innerHTML = `<h2 class="big hl" style="max-width:15ch">Is it worth it? <b>Do the maths.</b><span class="sub">Bought one by one, the same work costs far more.</span></h2>
      <div class="worth"><article class="w-sep"><h3>Bought one by one</h3><ul>${w.items.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul><div class="w-tot"><span>Total</span><b>${w.total}</b></div></article>
        <article class="w-pkg"><h3>${w.pkg}</h3><b class="w-big">${w.price}</b><p>${w.keep}</p>${CTA('#packages', 'See the packages', 'cta-w sm', ' data-jump')}</article></div>
      <div class="why3">${w.reasons.map(([h, p], i) => `<div><span class="n">0${i + 1}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
      <p class="w-honest">${w.honest}</p>`;
    $('svFaq').innerHTML = `<div><span class="eyebrow">FAQ</span><h2 class="big hl" style="margin-top:18px">Still thinking? <b>Your competitor isn't.</b><span class="sub">${s.topic} questions, answered straight.</span></h2></div>
      <div class="qa">${s.faqs.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}<i>${PLUS}</i></summary><p>${a}</p></details>`).join('')}</div>`;
    const sel = $('fTopic'); if (sel) [...sel.options].forEach(o => o.selected = o.text === s.topic);
    document.title = `${ORDER.find(o => o[0] === cur)[1]} · Steward Eye`;
    document.querySelectorAll('.mega .it, .fc a').forEach(a => { const h = a.getAttribute('href'); if (h === '#' + cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const m = document.querySelector('main'); m.classList.remove('swap'); void m.offsetWidth; m.classList.add('swap');
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-term]'); if (t){ term = +t.dataset.term; renderCards(); return; }
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const h = a.getAttribute('href').slice(1);
    if (SV[h] || h === 'all' || h === 'work'){ e.preventDefault(); if (h !== cur || h === 'work'){ history.pushState(null, '', '#' + h); route(h); } scrollTo({ top:0, behavior:'auto' }); return; }
    const el = h && document.getElementById(h);
    if (el && (a.hasAttribute('data-jump') || ['packages','book','faq','worth','top','bundle','svWorkSec'].includes(h))){ e.preventDefault(); el.scrollIntoView({ behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  });
  // ===== all services: hero, bundle builder, most popular =====
  const ALLHERO = { h1:'Beat your competitors with <b>the right package.</b>', p:'Website, social media, ads and branding from one team that talks to each other. Pick what you need, drop what you don\'t, and watch the price change as you go.' };
  const TILES = [['web','Website design','Get found on Google and Maps','<span class="t-web"><i></i><i></i><i></i></span>'],['social','Social media','Graphics and videos every month','<span class="t-soc"><i></i><i></i><i></i><i></i><i></i><i></i></span>'],['ads','Ads','Leads straight to your WhatsApp','<span class="t-ads"><i></i><b></b></span>'],['branding','Branding','A look people trust on sight','<span class="t-brd"><i></i><i></i><i></i></span>']];
  const BT = [{ m:3, l:'3 months', d:.10, site:0 },{ m:6, l:'6 months', d:.15, site:0 },{ m:12, l:'1 year', d:.20, site:0 },{ m:24, l:'2 years', d:.25, site:1 }];
  const BUNDLE_OFF = [0, 0, .05, .10, .15];
  const B = { on:{ web:true, social:true, ads:true, branding:true }, tier:{ social:1, ads:1, branding:1 }, t:2 };
  const SITE = [{ price:3900, host:'1 year', cr:0 },{ price:4400, host:'2 years', cr:25 }];
  const MONTHLY = { social:SV.social.cards, ads:SV.ads.cards };
  const CREDIT = { social:[10,20,30], ads:[20,45,55], branding:[10,20,30] };
  function calc(){
    const t = BT[B.t], lines = []; let full = 0, sub = 0, credit = 0, n = 0;
    ['web','social','ads','branding'].forEach(k => {
      if (!B.on[k]) return; n++;
      if (k === 'web'){ const s = SITE[t.site]; lines.push([`Website design`, `${s.host} hosting and domain, one payment`, s.price]); full += s.price; sub += s.price; credit += s.cr; }
      else if (k === 'branding'){ const c = SV.branding.cards[B.tier.branding]; lines.push([`Branding, ${c.name}`, 'One payment', c.price]); full += c.price; sub += c.price; credit += CREDIT.branding[B.tier.branding]; }
      else { const c = MONTHLY[k][B.tier[k]], pm = Math.round(c.base * (1 - t.d) / 10) * 10; lines.push([`${k === 'social' ? 'Social media' : 'Ads'}, ${c.name}`, `${fmt(pm)} a month × ${t.m}`, pm * t.m]); full += c.base * t.m; sub += pm * t.m; credit += CREDIT[k][B.tier[k]] * t.m; }
    });
    const off = BUNDLE_OFF[n], disc = Math.round(sub * off / 10) * 10, total = sub - disc;
    return { t, lines, n, off, disc, total, save:full - total, credit, pm:total / t.m };
  }
  function renderBundle(){
    const r = calc(), rowTiers = k => k === 'branding' ? SV.branding.cards.map(c => c.name) : MONTHLY[k].map(c => c.name);
    const rows = [['web','Website design','Site, hosting and domain, Google Business Profile, SEO articles'],['social','Social media','Graphics and short videos every month, replies handled'],['ads','Ads','Ad graphics and videos, leads to WhatsApp, SMS follow-up'],['branding','Branding','Logo, colours, templates and an animated logo']];
    $('bxRows').innerHTML = rows.map(([k, name, sub]) => {
      const on = B.on[k];
      let price = '';
      if (k === 'web') price = `${fmt(SITE[r.t.site].price)}<small>one payment</small>`;
      else if (k === 'branding') price = `${fmt(SV.branding.cards[B.tier.branding].price)}<small>one payment</small>`;
      else price = `${fmt(MONTHLY[k][B.tier[k]].base)}<small>a month</small>`;
      return `<div class="bx-row ${on ? 'on' : ''}">
        <label class="bx-sw"><input type="checkbox" data-bon="${k}" ${on ? 'checked' : ''} aria-label="Include ${name}"><span></span></label>
        <div class="bx-main"><b>${name}</b><small>${sub}</small>
          ${k === 'web' ? `<span class="bx-note">Hosting and domain for ${SITE[r.t.site].host}, to match your plan</span>` : `<div class="bx-tiers" role="group" aria-label="${name} package">${rowTiers(k).map((t, i) => `<button type="button" data-btier="${k}:${i}" aria-pressed="${B.tier[k] === i}" ${on ? '' : 'disabled'}>${t}</button>`).join('')}</div>`}</div>
        <div class="bx-price">${price}</div></div>`;
    }).join('');
    $('bxSum').innerHTML = `<div class="bx-terms" role="group" aria-label="Plan length">${BT.map((t, i) => `<button type="button" data-bt="${i}" aria-pressed="${B.t === i}">${t.l}<small>save ${t.d * 100}%</small></button>`).join('')}</div>
      ${r.n ? `<ul class="bx-lines">${r.lines.map(([a, b, v]) => `<li><span><b>${a}</b><small>${b}</small></span><em>${fmt(v)}</em></li>`).join('')}
        ${r.disc ? `<li class="disc"><span><b>Bundle discount</b><small>${r.n} services together, ${r.off * 100}% off</small></span><em>−${fmt(r.disc)}</em></li>` : `<li class="disc mute"><span><b>Bundle discount</b><small>Add another service to save 5%</small></span><em>${fmt(0)}</em></li>`}</ul>
        <div class="bx-total"><span>Total for ${r.t.l}</span><b>${fmt(r.total)}</b></div>
        <p class="bx-pm">About <b>${fmt(r.pm)}</b> a month · you save <b>${fmt(r.save)}</b></p>
        <p class="bx-cr">Includes <b>$${r.credit}</b> in Meta ad credit${r.n === 4 ? ', plus a monthly strategy call' : ''}.</p>
        ${CTA('#book', 'Get this bundle', 'cta-w bx-go', ' data-jump')}
        <p class="bx-fine">Pay once, or split into 2 payments by MoMo or bank. Ad spend beyond your credit is paid straight to Meta, TikTok or Google.</p>`
      : '<p class="bx-empty">Switch on at least one service to see your price.</p>'}`;
  }
  const POP = [['web', 2, 'Website design, 4 years'],['social', 1, 'Social media, Growth'],['ads', 1, 'Ads, Growth'],['branding', 1, 'Branding, Brand kit']];
  function renderAll(){
    cur = 'all';
    $('svHero').innerHTML = `<div class="svh-l">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><span aria-current="page">Services</span></nav>
        <h1>${ALLHERO.h1}</h1>
        <div class="acts">${CTA('#bundle', 'Build your bundle', 'cta-w anim', ' data-jump')}</div>
      </div>
      ${iso('all')}`;
    renderBundle();
    $('svPop').innerHTML = `<div class="sv-head"><h2 class="big hl" style="max-width:15ch">Most popular, <b>one service at a time.</b><span class="sub">Where most businesses start closing the gap.</span></h2></div>
      <div class="pcards pop4">${POP.map(([k, i, label]) => { const s = SV[k], c = Object.assign({}, s.cards[i], { tag:'Most popular' }); const saved = term; term = 0; const h = cardHTML(c, s).replace(/<a class="pc-link" href="#book" data-jump>[^<]*<\/a>/, `<a class="pc-link" href="#${k}">See all packages</a>`).replace(`<h3>${c.name}</h3>`, `<h3>${label}</h3>`); term = saved; return h; }).join('')}</div>`;
    $('svFaq').innerHTML = `<div><span class="eyebrow">FAQ</span><h2 class="big hl" style="margin-top:18px">Still thinking? <b>Your competitor isn't.</b><span class="sub">Straight answers, so you can decide today.</span></h2></div>
      <div class="qa">${[['Can I change my bundle later?','Yes. You can add or drop a service at the end of any month. We adjust your price from the next month.'],['Why is a bundle cheaper?','One team runs everything, so the website, posts, ads and brand all use the same plan, photos and messages. That saves us time, and we pass it on.'],['How does the Meta ad credit work in a bundle?','Every service adds its own credit. We pool it and spend it where it brings the most people in, usually boosting your best posts and running lead ads.'],['What if I only want one service?','That\'s fine. Every service has its own page and packages. Tap the service above to see them.'],['Can I pay in parts?','Yes. Pay once, or split the total into 2 payments by MoMo or bank transfer.'],['Is ad spend included?','Your Meta credit is included. Anything above it is paid straight to Meta, TikTok or Google, so you see exactly what was spent.']].map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}<i>${PLUS}</i></summary><p>${a}</p></details>`).join('')}</div>`;
    const sel = $('fTopic'); if (sel) [...sel.options].forEach(o => o.selected = o.text === 'Not sure yet');
    document.title = 'Services · Steward Eye';
    const m = document.querySelector('main'); m.classList.remove('swap'); void m.offsetWidth; m.classList.add('swap');
  }
  document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.bon; if (!k) return; B.on[k] = e.target.checked; renderBundle(); });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-btier]'); if (t){ const [k, i] = t.dataset.btier.split(':'); B.tier[k] = +i; renderBundle(); return; }
    const b = e.target.closest('[data-bt]'); if (b && b.closest('#bxSum')){ B.t = +b.dataset.bt; renderBundle(); }
  });
  function show(m){ const v = (id, on) => { $(id).style.display = on ? '' : 'none'; }; v('svBundleSec', m === 'all'); v('svPopSec', m === 'all'); v('svNeed', m === 'svc'); v('packages', m === 'svc'); v('worth', m === 'svc'); v('faq', m !== 'work'); }
  function renderWork(){
    cur = 'work';
    $('svHero').innerHTML = `<div class="svh-l">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="#all">Services</a><span>›</span><span aria-current="page">Our work</span></nav>
        <h1>Work that wins customers <b>before we say a word.</b></h1>
        <div class="acts">${CTA('#svWorkSec', 'See the work', 'cta-w anim', ' data-jump')}</div>
      </div>${iso('work')}`;
    const sel = $('fTopic'); if (sel) [...sel.options].forEach(o => o.selected = o.text === 'Not sure yet');
    document.title = 'Our work · Steward Eye';
    const m = document.querySelector('main'); m.classList.remove('swap'); void m.offsetWidth; m.classList.add('swap');
  }
  function route(h){
    $('results').style.display = h === 'web' ? '' : 'none';
    setTimeout(() => window.fitCta && window.fitCta(), 60);
    if (SV[h]){ show('svc'); render(h); workSection(h); }
    else if (h === 'work'){ show('work'); renderWork(); workSection('work'); }
    else { show('all'); renderAll(); workSection('all'); }
  }

  addEventListener('popstate', () => route(location.hash.slice(1)));
  route(location.hash.slice(1) || (document.getElementById('svc-root') || { dataset:{} }).dataset.route || '');
})();
})();
;(function(){
/* Service hero: Stew, our own fighter. A glossy black body, one orange watchful eye, an orange staff and a ready stance. */
(function(){
  const cv = document.getElementById('chess'); if (!cv) return;
  const gl = cv.getContext('webgl', { antialias:false, alpha:false, powerPreference:'high-performance' });
  if (!gl) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
precision highp float;
uniform vec2 R;uniform float T,YO,SQ,SA,BR,HT,EG,OY,FOC;uniform vec3 CP,CT;
const vec3 OR=vec3(.776,.095,.027);
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float capT(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r);float k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float tor(vec3 p,vec2 t){vec2 q=vec2(length(p.xz)-t.x,p.y);return length(q)-t.y;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
// pose (character faces +z, lunging along x)
const vec3 HIP=vec3(0.,1.08,0.);
const vec3 HL=vec3(.24,1.02,.02),KL=vec3(.86,.62,.12),AL=vec3(.98,.16,.1);
const vec3 HR=vec3(-.24,1.02,-.02),KR=vec3(-.82,.62,-.06),AR=vec3(-1.46,.18,-.08);
const vec3 SR=vec3(-.5,1.98,0.),ER=vec3(-.82,2.48,.06),WR=vec3(-.46,2.86,.12);
const vec3 SL=vec3(.5,1.94,.04),EL=vec3(.98,1.76,.3),WL=vec3(1.3,2.02,.36);
// small rival avatars around the fighter: matte grey, no orange
float mini(vec3 p){float d=ell(p-vec3(0.,.55,0.),vec3(.4,.48,.32));d=smin(d,length(p-vec3(0.,1.18,0.))-.33,.08);
 d=smin(d,cap(p,vec3(.2,.2,0.),vec3(.26,0.,.04),.11),.05);d=smin(d,cap(p,vec3(-.2,.2,0.),vec3(-.26,0.,-.04),.11),.05);return d;}
float miniEye(vec3 p){return ell(p-vec3(0.,1.2,.29),vec3(.13,.07,.05));}
vec3 mpos(int i){return i==0?vec3(2.5,0.,-1.7):i==1?vec3(3.1,0.,.2):i==2?vec3(-2.5,0.,-2.0):i==3?vec3(-1.1,0.,-2.7):vec3(-1.9,0.,-.2);}
vec2 map(vec3 p){
 vec2 r=vec2(p.y,0.);
 for(int i=0;i<5;i++){vec3 c=mpos(i);vec3 mp=p-c;
  if(length(mp-vec3(0.,.7,0.))>1.6){r.x=min(r.x,length(mp-vec3(0.,.7,0.))-1.4);continue;}
  float fi=float(i);mp.y-=.03*sin(T*3.+fi*1.7);
  // face the fighter
  float a=atan(-c.x,-c.z);mp.xz=rot(-a)*mp.xz;
  // two of them are knocked flat
  if(i==1||i==4){vec3 q=mp-vec3(0.,0.,-.34);q.yz=rot(i==1?-1.35:1.3)*q.yz;mp=q+vec3(0.,0.,-.34);}
  float dm=mini(mp);if(dm<r.x)r=vec2(dm,6.);
  float de=miniEye(mp);if(de<r.x)r=vec2(de,7.);}
 vec3 q=p;q.y-=YO;q.y/=SQ;
 if(length(q-vec3(0.,1.6,0.))>3.4){float db=length(q-vec3(0.,1.6,0.))-3.2;return db<r.x?vec2(db,1.):r;}
 // body
 float br=1.+BR;
 float d=ell(q-vec3(0.,1.58,0.),vec3(.54*br,.64,.42*br));
 d=smin(d,ell(q-HIP,vec3(.46,.32,.36)),.12);
 vec3 hq=q-vec3(.04,2.46,0.);hq.xy=rot(HT)*hq.xy;
 float hd=length(hq)-.44;
 d=smin(d,hd,.1);
 // legs
 d=smin(d,capT(q,HL,KL,.27,.22),.06);d=smin(d,capT(q,KL,AL,.22,.16),.04);
 d=smin(d,capT(q,HR,KR,.27,.22),.06);d=smin(d,capT(q,KR,AR,.22,.16),.04);
 float ft=min(rbox(q-vec3(1.08,.1,.12),vec3(.26,.1,.15),.07),rbox((q-vec3(-1.6,.1,-.08))*vec3(1.,1.,1.),vec3(.26,.1,.15),.07));
 d=smin(d,ft,.06);
 // arms
 d=smin(d,capT(q,SR,ER,.2,.16),.06);d=smin(d,capT(q,ER,WR,.16,.14),.03);
 d=smin(d,capT(q,SL,EL,.2,.16),.06);d=smin(d,capT(q,EL,WL,.16,.14),.03);
 float m=1.;
 // fists and open palm: dark satin
 float hn=min(length(q-WR)-.19,ell(q-WL-vec3(.06,.06,0.),vec3(.1,.17,.16)));
 if(hn<d){d=hn;m=3.;}
 // belt and headband: orange
 float bt=tor(q-vec3(0.,1.16,0.),vec2(.47,.06));
 vec3 hb=hq;hb.xy=rot(-.12)*hb.xy;float band=tor(hb-vec3(0.,.12,0.),vec2(.43,.045));
 float tie=cap(hq,vec3(-.38,.14,-.18),vec3(-.78,-.12,-.36),.035);
 float o=min(min(bt,band),tie);
 // antenna with an orange tip
 float an=cap(hq,vec3(.05,.4,0.),vec3(.14,.66,0.),.025);if(an<d){d=an;m=3.;}
 o=min(o,length(hq-vec3(.15,.7,0.))-.055);
 // the staff, spun around the raised fist
 vec3 sq=q-WR;sq.xy=rot(SA)*sq.xy;
 float st=cap(sq,vec3(-1.95,-.95,0.),vec3(1.7,.8,0.),.045);
 o=min(o,st);
 if(o<d){d=o;m=2.;}
 // the watchful eye
 float ey=ell(hq-vec3(.06,.03,.37),vec3(.17,.11,.08));
 if(ey<d){d=ey;m=5.;}
 d*=min(SQ,1.);
 if(d<r.x)r=vec2(d,m);
 return r;}
vec3 nor(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec2 march(vec3 ro,vec3 rd,float mx,int N){float t=.02;for(int i=0;i<160;i++){if(i>=N)break;vec3 p=ro+rd*t;vec2 h=map(p);if(abs(h.x)<.0007*t)return vec2(t,h.y);t+=h.x*.85;if(t>mx)break;}return vec2(-1.);}
float shadow(vec3 ro,vec3 rd){float r=1.,t=.03;for(int i=0;i<36;i++){float h=map(ro+rd*t).x;r=min(r,9.*h/t);t+=clamp(h,.02,.3);if(r<.002||t>8.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=.05*float(i);o+=(h-map(p+n*h).x)*s;s*=.7;}return clamp(1.-2.4*o,0.,1.);}
vec3 env(vec3 d){vec3 c=vec3(.003)+vec3(.012)*max(d.y,0.);
 c+=vec3(1.)*3.5*smoothstep(.86,.97,dot(d,normalize(vec3(-.4,1.,.6))));
 c+=OR*3.*smoothstep(.9,.98,dot(d,normalize(vec3(.8,.3,-.5))));
 c+=vec3(.5)*smoothstep(.9,.99,dot(d,normalize(vec3(-1.,.3,.3))));
 return c;}
vec3 shade(vec3 p,vec3 rd,float m,bool full){
 vec3 n=m<.5?vec3(0.,1.,0.):nor(p);
 vec3 L=normalize(vec3(-.5,.95,.7));
 if(m>6.5) return vec3(.55,.55,.6);
 if(m>4.5&&m<5.5){vec3 hq=p-vec3(.04,2.46+YO,0.);float c=1.-clamp(length((hq.xy-vec2(.06,.03))/vec2(.17,.11)),0.,1.);return OR*(1.+.5*EG)+vec3(1.,.75,.45)*c*c*(1.2+EG);}
 vec3 alb=m<.5?mix(vec3(.012),vec3(.004),mod(floor(p.x*.75+.5)+floor(p.z*.75+.5),2.)):m<1.5?vec3(.007):m<2.5?OR:m>5.5?vec3(.06):vec3(.035);
 float sh=full?shadow(p+n*.01,L):1.,a=full?ao(p,n):1.;
 float dif=clamp(dot(n,L),0.,1.)*sh;
 vec3 col=alb*(dif*vec3(2.6,2.45,2.3)+a*vec3(.12));
 // orange rim from behind, like stage light
 float rim=pow(1.-clamp(dot(n,-rd),0.,1.),3.)*clamp(dot(n,normalize(vec3(.7,.3,-.6))),0.,1.);
 col+=OR*rim*1.1*(m<.5?0.:1.);
 // glow from the eye on the floor and body
 col+=OR*.12*EG*exp(-dot(p.xz,p.xz)*.4)*(m<.5?1.:.3);
 if(m>.5){float fr=.04+.96*pow(1.-clamp(dot(n,-rd),0.,1.),5.);vec3 h=normalize(L-rd);
  float k=m>5.5?.12:m>2.5?.25:1.;col+=pow(clamp(dot(n,h),0.,1.),m>2.5?30.:110.)*sh*vec3(2.6)*k;col+=env(reflect(rd,n))*(fr+.06)*a*k;}
 return col;}
vec3 ACES(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;uv.y+=OY;
 vec3 ww=normalize(CT-CP),uu=normalize(cross(ww,vec3(0.,1.,0.))),vv=cross(uu,ww);
 vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww),ro=CP;
 // warm haze behind the fighter
 vec3 bg=vec3(.0012)+OR*.05*exp(-dot(uv-vec2(.25,.1),uv-vec2(.25,.1))*3.);
 vec3 col=bg;
 vec2 h=march(ro,rd,40.,150);
 if(h.x>0.){vec3 p=ro+rd*h.x;col=shade(p,rd,h.y,true);
  if(h.y<.5){vec3 r=reflect(rd,vec3(0.,1.,0.));float fr=.06+.94*pow(1.-clamp(-rd.y,0.,1.),5.);vec2 h2=march(p+vec3(0.,.002,0.),r,7.,70);
   vec3 rc=h2.x>0.?shade(p+r*h2.x,r,h2.y,false)*exp(-h2.x*.35):env(r)*.12;col+=rc*(fr*.85+.12);}
  col=mix(col,bg,1.-exp(-.003*h.x*h.x));}
 col=ACES(col*1.15);
 vec2 q=gl_FragCoord.xy/R;col*=.35+.65*pow(16.*q.x*q.y*(1.-q.x)*(1.-q.y),.18);
 col=pow(col,vec3(1./2.2));
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
 gl_FragColor=vec4(col,1.);}`;
  function sh(t, s){ const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return null; } return o; }
  const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) return;
  const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['R','T','YO','SQ','SA','BR','HT','EG','OY','FOC','CP','CT'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
  let scale = .7, W = 0, H = 0, mob = false;
  function size(){
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); mob = r.width < 760;
    const cap = 1500000, px = r.width * r.height * d * d * scale * scale, k = px > cap ? Math.sqrt(cap / px) : 1;
    W = Math.max(1, Math.round(r.width * d * scale * k)); H = Math.max(1, Math.round(r.height * d * scale * k));
    if (cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
  }
  size(); addEventListener('resize', size);
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const lerp = (a, b, k) => a + (b - a) * k;
  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive:true });
  function draw(t){
    const s = reduce ? 6 : t;
    // drop in, land with a squash, then hold the stance
    const fall = Math.min(1, s / .7), YO = 3.2 * (1 - fall) * (1 - fall) * (s < .7 ? 1 : 0);
    const u = s - .7, SQ = u > 0 ? 1 - .1 * Math.exp(-u * 7) * Math.cos(u * 18) : 1;
    // staff: slow sway, plus a full spin every 6 seconds
    const cyc = ((s - 1.6) % 6 + 6) % 6, spin = s > 1.6 ? Math.PI * 2 * ease(cyc / .9) : 0;
    const SA = .12 * Math.sin(s * 1.1) + spin;
    const BR = .02 * Math.sin(s * 2.2), HT = .06 * Math.sin(s * .7) + mx * .25;
    const EG = .6 + .4 * Math.sin(s * 3.1) + (cyc < .9 && s > 1.6 ? 1.2 * Math.sin(Math.PI * cyc / .9) : 0);
    mx += (tx - mx) * .05; my += (ty - my) * .05;
    const dolly = ease(s / 3);
    let cp, ct, oy, foc;
    if (mob){ cp = [lerp(3.4, 2.8, dolly) + mx * .5, 2.3 - my * .3, lerp(11.5, 10.5, dolly)]; ct = [0, 1.5, 0]; oy = .02; foc = 1.9; }
    else { cp = [lerp(4.6, 4.0, dolly) + mx * .7, 2.7 - my * .3, lerp(14.2, 13.2, dolly)]; ct = [-3.0, 1.35, 0]; oy = .02; foc = 2.0; }
    gl.uniform2f(U.R, W, H); gl.uniform1f(U.T, s); gl.uniform1f(U.YO, YO); gl.uniform1f(U.SQ, SQ); gl.uniform1f(U.SA, SA); gl.uniform1f(U.BR, BR); gl.uniform1f(U.HT, HT); gl.uniform1f(U.EG, EG);
    gl.uniform1f(U.OY, oy); gl.uniform1f(U.FOC, foc); gl.uniform3fv(U.CP, cp); gl.uniform3fv(U.CT, ct);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let start = null, vis = true, last = 0, slow = 0;
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(loop); }, { threshold:0 }).observe(cv);
  function loop(ms){
    if (!vis || document.hidden || window.__chessHold) return;
    if (start === null) start = ms;
    const t = (ms - start) / 1000, dt = ms - last;
    if (t > 3 && dt < 30){ requestAnimationFrame(loop); return; }
    if (last && t < 4){ slow = slow * .9 + (dt > 45 ? 1 : 0) * .1; if (slow > .5 && scale > .5){ scale -= .1; size(); slow = 0; } }
    last = ms; draw(t);
    if (!cv.classList.contains('on')) cv.classList.add('on');
    if (reduce) return;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.__chessDraw = draw;
})();
})();
;(function(){
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // moving dial on the main buttons: work out how far it travels to land on the words
  window.fitCta = function(){
    document.querySelectorAll('.cta-w.anim').forEach(b => { const s = b.querySelector('span'), i = b.querySelector('i'); if (!s || !i || !b.offsetWidth) return; const d = i.offsetLeft - (s.offsetLeft + s.offsetWidth * .42); b.style.setProperty('--tr', -Math.max(40, d) + 'px'); });
  };
  fitCta(); addEventListener('resize', fitCta); if (document.fonts) document.fonts.ready.then(fitCta);
  // search charts and count-ups animate when seen
  const io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; en.target.classList.add('go'); io.unobserve(en.target); }), { threshold:.25 });
  document.querySelectorAll('.gcard').forEach(el => reduce ? el.classList.add('go') : io.observe(el));
  const cio = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; const el = en.target, to = +el.dataset.count, dec = +(el.dataset.dec || 0), em = el.querySelector('em'), emH = em ? em.outerHTML : ''; cio.unobserve(el); if (reduce) return;
    const t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3); el.innerHTML = (to * e).toFixed(dec) + emH; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }), { threshold:.4 });
  document.querySelectorAll('#results [data-count]').forEach(el => cio.observe(el));
  // fly-in reveal for cards and headings, like the home page
  if (!reduce){
    const rio = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; const el = en.target; el.classList.add('rv-in'); rio.unobserve(el); setTimeout(() => { el.classList.remove('rv', 'rv-in'); el.style.removeProperty('--rd'); }, 1400); }), { threshold:.12, rootMargin:'0px 0px -6% 0px' });
    const arm = () => document.querySelectorAll('main h2.hl, .pc, .pwide, .gcard, .gt > div, .wk, .w-sep, .w-pkg, .why3 > div, .qa details, .bx-row').forEach((el, i) => { if (el.dataset.rvd) return; el.dataset.rvd = 1; const r = el.getBoundingClientRect(); if (r.top < innerHeight) return; el.classList.add('rv'); el.style.setProperty('--rd', (i % 4) * 90 + 'ms'); rio.observe(el); });
    arm(); new MutationObserver(() => arm()).observe(document.querySelector('main'), { childList:true, subtree:true });
  }
})();
})();