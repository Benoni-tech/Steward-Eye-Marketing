/* Steward Eye: home page behaviour. Generated from the approved design; edit with care. */
/* On pages that show only some home sections (/pricing, /faq...), code for the missing sections
   gets a detached stand-in element instead of null, so each section works on its own. */
window.__seStub = window.__seStub || (function () {
  var made = {};
  var NEED = ["book", "again", "bform", "cal", "changeT", "days", "doneTx", "eForm", "fBiz", "fName", "fPhone", "fTopic", "fWebsite", "mNext", "mPrev", "mTitle", "pickedTx", "sTitle", "slots", "slotsCol", "heroMesh"];
  return function (id) { if (NEED.indexOf(id) < 0) { (window.__seMiss = window.__seMiss || []).push(id); return null; } return made[id] || (made[id] = document.createElement(/Mesh$/.test(id) ? 'canvas' : 'div')); };
})();
;(function(){
(function(){
  const $ = id => document.getElementById(id) || window.__seStub(id, true);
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
  const openMM = () => { mm.classList.add('on'); mm.setAttribute('aria-hidden','false'); burger.setAttribute('aria-expanded','true'); document.body.style.overflow='hidden'; mm.querySelectorAll('ol > li > a, ol > li > .mm-tg').forEach((a,i) => a.style.transitionDelay = (reduce ? 0 : 60 + i*45) + 'ms'); setTimeout(() => $('mmClose').focus(), 60); };
  const closeMM = () => { mm.classList.remove('on'); mm.setAttribute('aria-hidden','true'); burger.setAttribute('aria-expanded','false'); document.body.style.overflow=''; mm.querySelectorAll('ol > li > a, ol > li > .mm-tg').forEach(a => a.style.transitionDelay = '0ms'); };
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
    const groups = ['#waiting h2', '.bento > .bc', '.b-src', '#meet .sv-head', '.mrow', '#process h2', '.step', '#check h2', '.hc-card', '.bk-head', '#cal', '.pl-head', '.pc', '.pwide', '.cmp-note', '.faq > div:first-child', '.qa details', '#stories .sv-head', '.post'];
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
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.fillStyle = '#050505'; x.fillRect(0, 0, w, h);
    const mob = w < 900, gx = mob ? w * .5 : w * .3, gy = mob ? h * .72 : h * .55;
    const blob = (X, Y, R, c0) => { const g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, c0); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); };
    blob(gx + Math.sin(t * .3) * 40, gy + Math.cos(t * .25) * 30, Math.max(w, h) * .45, 'rgba(228,87,46,.13)');
    blob(w * .72 + Math.cos(t * .2) * 60, h * .15, Math.max(w, h) * .5, 'rgba(255,255,255,.05)');
    x.strokeStyle = 'rgba(255,255,255,.035)'; x.lineWidth = 1; const st = 64, off = (t * 6) % st;
    for (let X = -off; X < w; X += st){ x.beginPath(); x.moveTo(X, 0); x.lineTo(X, h); x.stroke(); }
    for (let Y = -off; Y < h; Y += st){ x.beginPath(); x.moveTo(0, Y); x.lineTo(w, Y); x.stroke(); }
    const v = x.createLinearGradient(0, h * .6, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.9)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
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

  // ===== hero stage: scale to fit, live messages and payments =====
  (function(){
    const vis = $('hxVis'); if (!vis) return;
    const stage = vis.firstElementChild;
    const fit = () => stage.style.setProperty('--k', (vis.clientWidth / 560).toFixed(4));
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(vis); else addEventListener('resize', fit);
    const C = ['#F7B99F','#F2D3A8','#CFE3D6','#D9D3F0','#F6C7C0','#CDE0EE'];
    const M = [
      ['Efua Mensah','Do you deliver to Tema?',''],
      ['Kwabena Owusu','Sent GH₵ 1,250 for 5 trays','GH₵ 1,250'],
      ['Yaw Osei','Is the jollof pack still available?',''],
      ['Abena Asante','Paid. Pick up at 4pm','GH₵ 380'],
      ['Kofi Boateng','How much for 20 people?',''],
      ['Adwoa Darko','Sent for the party order','GH₵ 2,100'],
      ['Nana Ama','Can I pay with MoMo?',''],
      ['Esi Quaye','Paid for two packs','GH₵ 240']
    ];
    const ul = $('hxMsgs'), ini = n => n.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    let i = 0, sales = 4860, ord = 32, chat = 58, nw = 128;
    const fmt = n => 'GH₵ ' + n.toLocaleString('en-GB');
    function row(m, k, anim){
      const li = document.createElement('li'); if (!anim) li.style.animation = 'none';
      li.innerHTML = `<span class="ci" style="background:${C[k % C.length]}">${ini(m[0])}</span><div><b>${m[0]}</b><span>${m[1]}</span></div><em class="${m[2] ? 'pd' : ''}">${m[2] ? '+' + m[2] : 'now'}</em>`;
      return li;
    }
    for (let k = 2; k >= 0; k--) ul.appendChild(row(M[k], k, false));
    i = 3;
    function next(){
      if (document.hidden) return;
      const m = M[i % M.length]; ul.prepend(row(m, i, true)); while (ul.children.length > 3) ul.lastElementChild.remove();
      chat++; $('hxChat').textContent = chat;
      if (i % 3 === 0){ nw++; $('hxNew').textContent = nw; }
      if (m[2]){
        const amt = +m[2].replace(/[^\d]/g, ''); sales += amt; ord++;
        $('hxSales').textContent = fmt(sales); $('hxOrd').textContent = ord;
        const p = $('hxPayer'), a = $('hxAmt'); p.style.opacity = a.style.opacity = 0;
        setTimeout(() => { p.textContent = m[0]; a.textContent = m[2]; p.style.opacity = a.style.opacity = 1; }, 300);
      }
      i++;
    }
    if (!reduce) setInterval(next, 2600);
  })();

  // hero button: how far the dial travels to land on the words
  (function(){
    document.querySelectorAll('.cta-w.anim').forEach(b => {
    const set = () => { const s = b.querySelector('span'), i = b.querySelector('i'); const d = (i.offsetLeft) - (s.offsetLeft + s.offsetWidth * .42); b.style.setProperty('--tr', -Math.max(40, d) + 'px'); };
    set(); addEventListener('resize', set); if (document.fonts) document.fonts.ready.then(set);
  }); })();
  // ===== free health check: 7 questions, score, first leak to fix =====
  (function(){
    const card = document.getElementById('hcCard'); if (!card) return;
    const Q = [
      ['Google profile','Does your business show up on Google Maps with photos and reviews?','Google','People searching for what you sell find your competitor first. A full Google profile with photos, hours and reviews puts you on the map.'],
      ['Website','Do you have a website that is SEO optimised?','search','When buyers search, your competitor\'s site comes up and yours doesn\'t. An SEO optimised site with WhatsApp and MoMo built in gets found and turns visits into orders.'],
      ['Content','Do you post at least 3 times a week?','social media','A quiet page looks closed. Regular posts that show the product and the price keep you in their feed.'],
      ['Ads','Do you run paid ads every month?','ads','Your competitors are paying to sit in front of your customers. Small, steady ads aimed at messages bring them to you instead.'],
      ['Replies','Do you reply to WhatsApp and DMs within an hour?','replies','Most buyers ask before they pay. Whoever answers first usually gets the sale.'],
      ['MoMo checkout','Can customers see your price and pay by MoMo without asking?','checkout','Every extra message before payment loses buyers. Clear prices and a MoMo number in plain view close the sale faster.'],
      ['Follow-ups','Do you follow up with people who asked but didn\'t buy?','follow-ups','Plenty of people ask and don\'t buy the same day. A friendly SMS or WhatsApp reminder brings them back.']
    ];
    const $ = id => document.getElementById(id) || window.__seStub(id, true);
    let i = 0, a = [];
    function show(){
      $('hcStep').textContent = 'Question ' + (i + 1) + ' of ' + Q.length;
      $('hcBar').style.width = (i / Q.length * 100) + '%';
      const t = $('hcText'); t.classList.remove('qin'); void t.offsetWidth; t.textContent = Q[i][1]; t.classList.add('qin');
      $('hcBack').hidden = i === 0;
    }
    function result(){
      const yes = a.reduce((s, v) => s + v, 0), score = Math.round(yes / Q.length * 100); let miss = a.indexOf(0); if (miss < 0) miss = a.indexOf(.5);
      $('hcQ').hidden = true; $('hcR').hidden = false;
      const arc = $('hcArc'), C = 2 * Math.PI * 50; arc.style.strokeDasharray = C; arc.style.strokeDashoffset = C;
      requestAnimationFrame(() => requestAnimationFrame(() => { arc.style.strokeDashoffset = C * (1 - score / 100); }));
      let n = 0; const tick = () => { n = Math.min(score, n + Math.max(1, Math.round(score / 30))); $('hcNum').textContent = n; if (n < score) requestAnimationFrame(tick); }; tick();
      if (miss < 0){ $('hcHead').textContent = 'You\'re ahead. Let\'s keep it that way.'; $('hcTip').textContent = 'All seven are in place. The next step is checking the numbers every week so nobody catches up.'; }
      else { $('hcHead').innerHTML = 'Your competitors are winning on <b>' + Q[miss][2] + '.</b>'; $('hcTip').textContent = Q[miss][3]; }
      $('hcList').innerHTML = Q.map((q, k) => '<li class="' + (a[k] === 1 ? 'hy' : a[k] ? 'hm' : 'hn') + (k === miss ? ' first' : '') + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (a[k] === 1 ? '<path d="M5 12.5l4.5 4.5L19 7.5"/>' : a[k] ? '<path d="M9.2 9a2.9 2.9 0 1 1 3.8 2.8c-.6.3-1 .8-1 1.5v.7M12 17.5h.01"/>' : '<path d="M7 7l10 10M17 7 7 17"/>') + '</svg>' + q[0] + (k === miss ? '<em>Fix first</em>' : '') + '</li>').join('');
      card.classList.add('done'); SE.saveHealth(score, miss < 0 ? '' : Q[miss][0]);
    }
    card.querySelectorAll('.hc-ans button').forEach(b => b.addEventListener('click', () => { a[i] = +b.dataset.a; i++; if (i < Q.length) show(); else { $('hcBar').style.width = '100%'; setTimeout(result, 250); } }));
    $('hcBack').addEventListener('click', () => { if (i > 0){ i--; a.length = i; show(); } });
    $('hcAgain').addEventListener('click', () => { i = 0; a = []; $('hcR').hidden = true; $('hcQ').hidden = false; card.classList.remove('done'); show(); });
  })();
  // ===== secret section charts animate when seen =====
  (function(){
    const b = document.querySelector('.bento.ch'); if (!b) return;
    if (reduce){ b.classList.add('go'); return; }
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting){ b.classList.add('go'); o.disconnect(); } }, { threshold:.25 }).observe(b);
  })();
  // where to meet them: the black row walks down the list while it's on screen
  (function(){
    const rows = [...document.querySelectorAll('#meet .mrow')]; if (!rows.length) return;
    let i = 0, timer = null, hold = false;
    const set = k => rows.forEach((r, j) => r.classList.toggle('on', j === k));
    set(0);
    const go = () => { if (hold || document.hidden) return; i = (i + 1) % rows.length; set(i); };
    rows.forEach((r, j) => { r.addEventListener('mouseenter', () => { hold = true; i = j; set(j); }); r.addEventListener('mouseleave', () => { hold = false; }); });
    if (reduce) return;
    new IntersectionObserver(es => { if (es[0].isIntersecting){ if (!timer) timer = setInterval(go, 2600); } else { clearInterval(timer); timer = null; } }, { threshold:.3 }).observe(document.getElementById('meet'));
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
  const solo = !!document.querySelector('#svc-root.solo'); // single-section pages keep the solid header
  const setHead = () => head.classList.toggle('clear', !solo && scrollY < 24 && !mega.classList.contains('on'));
  addEventListener('scroll', setHead, {passive:true}); setHead();
  new MutationObserver(setHead).observe(mega, { attributes:true, attributeFilter:['class'] });

  // cursor glow (desktop)
  const cur = $('cur');
  if (!reduce && matchMedia('(hover:hover)').matches){
    addEventListener('pointermove', e => { cur.style.opacity = 1; cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, {passive:true});
  }

  if (reduce){ drawHero(8); drawMesh(fm, 0, 1, 34); return; }
  function frame(ms){
    const t = ms/1000;
    const hr = hm.getBoundingClientRect(); if (hr.bottom > 0) drawHero(t);
    const fr = fm.getBoundingClientRect(); if (fr.top < innerHeight && fr.bottom > 0){ drawMesh(fm, t*.9, 1, 34); chromeW.setAttribute('gradientTransform', 'translate(' + (Math.sin(t*.5)*120).toFixed(1) + ' 0)'); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
})();
