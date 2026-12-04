/* Steward Eye: health check (3 levels, report, plan). From the approved design; scoring is checked again on the server (lib/health.ts). */
(function(){
  const app = document.getElementById('app');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- content ---------- */
  const AREAS = {
    review:   {name:'Checking your numbers', service:'Weekly tracking and a simple monthly report'},
    followup: {name:'Following up', service:'Follow-up messages and SMS reminders for people who didn\'t buy'},
    keep:     {name:'Keeping customers', service:'A saved customer list, plus SMS and email to past customers'},
    reply:    {name:'Replying fast', service:'Page management with fast replies and auto-replies'},
    found:    {name:'Being found online', service:'Google Business Profile, review requests and AI search visibility'},
    buy:      {name:'Easy to buy', service:'Clear prices, sales posts and a quick way to order'},
    growth:   {name:'Untapped channels', service:'YouTube ads with short animated videos', opp:true}
  };
  const LEVELS = [
    {name:'Pulse', tag:'Level 1 · Pulse', qs:[
      {area:'review', q:'When did you last sit down and review how your business is doing?', hint:'Sales, customers, what\'s working and what isn\'t.',
       o:[['This week, with the numbers in front of me',3],['This month',2],['Over 3 months ago',1],['Never properly',0]],
       leak:'You\'re running the business without a dashboard.',
       short:'Businesses that track where their customers come from are far more likely to grow.',
       stat:'Small businesses that formally tracked where customers came from were more than twice as likely to grow revenue: 51% grew, against 22% with no tracking.',
       src:'PYMNTS survey of 526 US small businesses, 2026'},
      {area:'review', q:'How many new customers did Facebook bring you last month?', hint:'Not likes or views. Paying customers.',
       o:[['I know the exact number',3],['Roughly',2],['Some, but I\'m not sure how many',1],['None, or I don\'t use it',0]],
       leak:'You can\'t tell if Facebook is working for you.',
       short:'Facebook reaches millions of people in Ghana. The number of customers it brings you is the one that counts.',
       stat:'Facebook\'s ad reach in Ghana is 8.4 million people, about 41% of adults.',
       src:'DataReportal, Digital 2026: Ghana'},
      {area:'followup', q:'Someone asks about your product but doesn\'t buy. What happens next?', hint:'',
       o:[['I follow up on a plan, like 3 messages in a week',3],['I follow up once',2],['I wait for them to come back',1],['Nothing',0]],
       leak:'Warm customers are walking away.',
       short:'Most people don\'t buy the first time. The follow-up is where the sale is.',
       stat:'About 70% of online shoppers leave without buying, and 42% say they were just browsing, not ready yet.',
       src:'Baymard Institute, average of 50 studies'}
    ]},
    {name:'Deep dive', tag:'Level 2 · Deep dive', qs:[
      {area:'keep', q:'If your phone broke today, is your customer list saved anywhere else?', hint:'',
       o:[['Yes, in a list or system I can message',3],['Some of it',1],['No, it\'s all in my WhatsApp chats',0]],
       leak:'Your customer list could vanish in one day.',
       short:'Past customers are your easiest sales, and right now they may live on one phone.',
       stat:'Bain & Company found that raising customer retention by 5% can raise profits by 25% to 95%.',
       src:'Bain & Company'},
      {area:'reply', q:'Open WhatsApp and Instagram now. Is any customer message older than 24 hours without a reply?', hint:'Check before you answer.',
       o:[['No, every message is answered',3],['One or two',1],['Yes, several',0]],
       leak:'Customers are waiting, and some won\'t wait.',
       short:'An unanswered message is a customer you already worked to attract.',
       stat:'In a study of about 2,000 US companies, 24% took over 24 hours to reply to a new enquiry, and 23% never replied at all.',
       src:'Harvard Business Review, "The Short Life of Online Sales Leads", 2011'},
      {area:'reply', q:'A customer messages you at 10pm. What happens?', hint:'',
       o:[['They get a reply or auto-reply straight away',3],['They wait until morning',1],['It might get missed',0]],
       leak:'Night-time buyers go to whoever answers first.',
       short:'Most people expect a fast answer, even outside working hours.',
       stat:'82% of consumers want an immediate response to sales or marketing questions.',
       src:'HubSpot research, 2018'},
      {area:'found', q:'When did you last get a new Google review?', hint:'',
       o:[['This month',3],['In the last 3 months',2],['Longer ago',1],['I don\'t have Google reviews',0]],
       leak:'Old or missing reviews make new customers doubt you.',
       short:'Most people only trust recent reviews.',
       stat:'74% of consumers only consider reviews from the last 3 months, and 47% won\'t use a business with fewer than 20 reviews.',
       src:'BrightLocal Local Consumer Review Survey 2026 (US consumers)'},
      {area:'found', q:'Ask ChatGPT for the best place for what you sell in your area. Do you show up?', hint:'Try it now on your phone.',
       o:[['Yes, I\'m mentioned',3],['I haven\'t checked',1],['No',0]],
       leak:'A new kind of search is skipping you.',
       short:'More and more people ask AI where to buy.',
       stat:'The share of consumers using AI tools like ChatGPT for local recommendations rose from 6% to 45% in one year.',
       src:'BrightLocal Local Consumer Review Survey 2026 (US consumers)'},
      {area:'buy', q:'When someone asks "how much?", what do they get?', hint:'',
       o:[['The price, straight away',3],['The price after a few messages',2],['"DM" or "come and see"',0]],
       leak:'Hiding the price makes buying harder.',
       short:'People leave when they can\'t see the cost.',
       stat:'12% of online shoppers left because they couldn\'t see the total cost up front. In other research, being open about costs raised sales by over 20%.',
       src:'Baymard Institute; Marketing Science, 2020'},
      {area:'growth', q:'Have you ever run a YouTube ad?', hint:'',
       o:[['Yes, regularly',3],['Once or twice',2],['Never',0]],
       leak:'An open lane most businesses near you aren\'t using.',
       short:'YouTube now reaches slightly more people in Ghana than Facebook.',
       stat:'YouTube\'s ad reach in Ghana is 8.59 million people, against 8.4 million for Facebook.',
       src:'DataReportal, Digital 2026: Ghana'}
    ]},
    {name:'Your plan', tag:'Level 3 · Your plan', plan:true, qs:[
      {key:'goal', q:'What do you want most in the next 3 months?', hint:'',
       o:[['More new customers'],['More repeat sales'],['To look more professional'],['To launch something new']]},
      {key:'budget', q:'Roughly how much can you put into marketing each month?', hint:'Not counting the money spent on ads themselves.',
       o:[['Under GH₵1,800'],['GH₵1,800 to 3,200'],['GH₵3,200 to 5,500'],['Over GH₵5,500']]},
      {key:'when', q:'When do you want to start?', hint:'',
       o:[['This week'],['This month'],['In the next 3 months'],['I\'m just exploring']]}
    ]}
  ];

  /* ---------- state ---------- */
  const S = {level:0, qi:0, answers:{}, plan:{}, contact:{}};
  const key = (l,i) => l + '-' + i;

  /* ---------- helpers ---------- */
  const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };
  const arrowL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"></path></svg>';
  const dial = '<i aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24"><path d="M21 3 3 10.5l7.6 2.9L13.5 21z" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" transform="scale(-1,1) translate(-24,0)"></path></svg></i>';
  const cta = t => `<span>${t}</span>${dial}`;
  const arrowR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  const wordmark = '<svg viewBox="-6 -62 604 180" width="112" height="33" role="img" aria-label="steward"><clipPath id="cwW"><rect x="-20" y="0" width="180" height="100"></rect></clipPath><g fill="none" stroke="#FFFFFF" stroke-width="26"><path d="M146 12H42C24 12 12 20 12 32C12 45 26 49 42 52C59 55 73 60 73 72C73 84 59 88 42 88C25 88 12 82 8 72"></path><path d="M108 -44V66C108 81 116 88 130 88H148"></path><g transform="translate(242 0)"><g clip-path="url(#cwW)"><path d="M6.4 -24L37.4 100L62.4 0L87.4 100L118.4 -24" stroke-linejoin="miter" stroke-miterlimit="10"></path></g></g><g transform="translate(366 0)"><path d="M82 0V100M82 50A35 38 0 1 0 12 50A35 38 0 1 0 82 50"></path><path d="M82 54C82 26 98 12 120 12H136"></path></g><g transform="translate(497 0)"><path d="M82 -44V100M82 50A35 38 0 1 0 12 50A35 38 0 1 0 82 50"></path></g></g><g transform="translate(134 -11) scale(0.61)"><g transform="rotate(60 100 100)"><path d="M155.4 68 A64 64 0 1 1 132 44.6" fill="none" stroke="#FFFFFF" stroke-width="42"></path><circle cx="100" cy="100" r="18" fill="#FFFFFF"></circle><path d="M110 84 L142 56 L117 90Z" fill="#FFFFFF"></path></g></g></svg>';
  const eye = '<svg viewBox="14 14 172 172" width="22" height="22" aria-hidden="true"><g transform="rotate(60 100 100)"><path d="M155.4 68 A64 64 0 1 1 132 44.6" fill="none" stroke="#fff" stroke-width="40"></path><circle cx="100" cy="100" r="18" fill="#fff"></circle><path d="M110 84 L142 56 L117 90Z" fill="#fff"></path></g></svg>';
  function mount(node){ stopField(); if (!node.querySelector('.rp')) app.classList.remove('wide'); app.innerHTML = ''; app.appendChild(node); const f = node.querySelector('h1,h2'); if (f){ f.setAttribute('tabindex','-1'); f.focus({preventScroll:true}); } }

  function scoreFor(levels){
    const by = {}; let got = 0, max = 0;
    levels.forEach(l => LEVELS[l].qs.forEach((q,i) => {
      const a = S.answers[key(l,i)]; if (a === undefined) return;
      const v = q.o[a][1]; got += v; max += 3;
      by[q.area] = by[q.area] || {got:0, max:0, items:[]}; by[q.area].got += v; by[q.area].max += 3; by[q.area].items.push({q, v});
    }));
    // always judged on all 7 areas (10 questions): areas not checked yet count as 0, so Level 1 alone can't reach 100
    const all = (LEVELS[0].qs.length + LEVELS[1].qs.length) * 3;
    return {pct: Math.round(got/all*100), by};
  }
  const stateOf = p => p >= 75 ? ['Healthy','#3FCB7E'] : p >= 45 ? ['Needs attention','#E8B04A'] : ['Leaking customers','#E4572E'];
  function leaks(levels){
    const out = [];
    levels.forEach(l => LEVELS[l].qs.forEach((q,i) => { const a = S.answers[key(l,i)]; if (a !== undefined && q.o[a][1] < 2) out.push({q, v:q.o[a][1]}); }));
    return out.sort((a,b) => a.v - b.v);
  }

  /* ---------- welcome ---------- */
  function welcome(){
    const n = el(`<section class="screen">
      <div class="top w-top"><a class="home" href="/" aria-label="Steward Eye home">${wordmark}</a><button class="w-call" id="call0" type="button">Book a free call ${arrowR}</button></div>
      <div class="w-art"><canvas id="field" aria-hidden="true"></canvas></div>
      <div class="w-copy"><h1>How healthy is your business online?</h1></div>
      <div class="levels"><span><b>Level 1</b> · 3 questions</span><span>Level 2 · 7 more</span><span>Level 3 · Your plan</span></div>
      <div class="w-actions">
        <button class="btn w" id="start">${cta('Start the check')}</button>
        <p class="small">About 3 minutes. No sign-up. Your answers stay on your phone until you ask for your plan.</p>
      </div></section>`);
    mount(n); startField();
    n.querySelector('#start').addEventListener('click', () => { S.level = 0; S.qi = 0; question(); });
    n.querySelector('#call0').addEventListener('click', contact);
  }

  /* ---------- question ---------- */
  function question(){
    const L = LEVELS[S.level], q = L.qs[S.qi], total = L.qs.length;
    const chosen = L.plan ? S.plan[q.key] : S.answers[key(S.level,S.qi)];
    const segs = L.qs.map((_,i) => `<span><i style="width:${i < S.qi ? 100 : 0}%"></i></span>`).join('');
    const n = el(`<section class="screen">
      <div class="top"><button class="icon-btn" id="back" aria-label="Back">${arrowL}</button><div class="prog" aria-hidden="true">${segs}</div><span class="chip">${L.tag}</span></div>
      <div class="q-head"><span class="q-num">${String(S.qi+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}</span><h2>${q.q}</h2>${q.hint ? `<p>${q.hint}</p>` : ''}</div>
      <div class="opts" role="group" aria-label="Answers">${q.o.map((o,i) => `<button class="opt" type="button" data-i="${i}" aria-pressed="${chosen === i}"><span class="k">${'ABCD'[i]}</span>${o[0]}</button>`).join('')}</div>
      <div class="q-foot"><p class="small">${L.plan ? 'This helps us suggest the right plan.' : 'Tap an answer. It moves on by itself.'}</p></div></section>`);
    mount(n);
    requestAnimationFrame(() => { const cur = n.querySelectorAll('.prog i')[S.qi]; if (cur && chosen !== undefined) cur.style.width = '100%'; });
    n.querySelector('#back').addEventListener('click', () => {
      if (S.qi > 0){ S.qi--; question(); }
      else if (S.level === 0) welcome();
      else { S.level--; report(); }
    });
    n.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (L.plan) S.plan[q.key] = i; else S.answers[key(S.level,S.qi)] = i;
      n.querySelectorAll('.opt').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      const cur = n.querySelectorAll('.prog i')[S.qi]; if (cur) cur.style.width = '100%';
      setTimeout(() => { if (S.qi < total - 1){ S.qi++; question(); } else if (L.plan) contact(); else report(); }, reduce ? 60 : 380);
    }));
  }

  /* ---------- report ---------- */
  const SHORT = {
    '0-0':'Customers message 2 or 3 businesses at once. The fastest good reply usually wins.',
    '0-1':'If you don\'t know where customers come from, you can\'t spend smarter.',
    '0-2':'People buy from businesses they keep seeing.',
    '1-0':'Boosting buys likes. Real ads can buy messages and orders.',
    '1-1':'One number tells you which marketing actually makes money.',
    '1-2':'Google is often the first place people check you out.',
    '1-3':'If buying takes too long on a phone, people leave.',
    '1-4':'A consistent look helps people remember you.',
    '1-5':'Past customers are your easiest sales.'
  };
  const ICON = {
    review:'<path d="M4 19V5M4 19h16M8 15l3-4 3 2 5-6"></path>',
    followup:'<path d="M4 6h16v10H8l-4 4z"></path><path d="M9 11h6"></path>',
    keep:'<circle cx="9" cy="8" r="3"></circle><path d="M3 19c0-3 3-5 6-5s6 2 6 5"></path><path d="M16 4a3 3 0 0 1 0 6M19 19c0-2-1-3.5-3-4.4"></path>',
    reply:'<path d="M12 7v5l3 2"></path><circle cx="12" cy="12" r="8"></circle>',
    found:'<circle cx="11" cy="11" r="6"></circle><path d="M20 20l-4.5-4.5"></path>',
    buy:'<path d="M5 7h14l-1.5 10h-11z"></path><path d="M9 7a3 3 0 0 1 6 0"></path>',
    growth:'<rect x="3" y="6" width="18" height="12" rx="3"></rect><path d="M10 9.5v5l4.5-2.5z"></path>'
  };
  const ico = (a, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[a]}</svg>`;
  const ORDER = ['review','followup','keep','reply','found','buy','growth'];

  function areaData(levels){
    const out = {};
    levels.forEach(l => LEVELS[l].qs.forEach((q,i) => {
      const a = S.answers[key(l,i)]; if (a === undefined) return;
      const v = q.o[a][1], d = out[q.area] || (out[q.area] = {got:0, max:0, worst:null, wk:null});
      d.got += v; d.max += 3;
      if (!d.worst || v < d.worst.v) { d.worst = {q, v}; d.wk = key(l,i); }
    }));
    Object.values(out).forEach(d => d.pct = Math.round(d.got/d.max*100));
    return out;
  }

  function report(){
    const lv = S.level === 0 ? [0] : [0,1], isL1 = S.level === 0;
    const {pct} = scoreFor(lv), ad = areaData(lv);
    const [st, col] = isL1 ? ['Score so far', '#E8B04A'] : stateOf(pct);
    const nLeaks = Object.keys(ad).filter(a => ad[a].pct < 67 && !AREAS[a].opp).length;
    const C = 2*Math.PI*74, checked = Object.keys(ad).length;
    S.growth = !isL1 && pct >= 85;
    const left = 7 - checked;
    const title = isL1
      ? (nLeaks ? `${nLeaks} ${nLeaks === 1 ? 'leak' : 'leaks'} found. ${left} areas still unchecked.` : `Good start. ${left} areas still unchecked.`)
      : S.growth ? 'You\'re ahead of most. Here\'s what top businesses do next.' : (nLeaks ? `${nLeaks} ${nLeaks === 1 ? 'area is' : 'areas are'} losing you customers` : 'Your basics look strong');
    const sorted = ORDER.slice().sort((a,b) => (ad[a] ? ad[a].pct : 999) - (ad[b] ? ad[b].pct : 999));
    const cards = sorted.map(a => {
      const d = ad[a];
      if (!d) return `<div class="ac locked" aria-disabled="true"><span class="tile">${ico(a,30)}</span><span class="nm">${AREAS[a].name}</span><span class="pc">··</span><span class="mini"><i></i></span><span class="see">Unlocks in Level 2</span></div>`;
      const c = stateOf(d.pct)[1], opp = AREAS[a].opp, leak = d.pct < 67 && !opp;
      return `<button type="button" class="ac${leak ? ' leaky' : ''}" data-a="${a}">${leak ? '<span class="flag">Leak</span>' : (opp && d.pct < 67 ? '<span class="flag opp">Opportunity</span>' : '')}<span class="tile">${ico(a,30)}</span><span class="nm">${AREAS[a].name}</span><span class="pc" style="color:${c}">${d.pct}%</span><span class="mini"><i data-w="${d.pct}" style="background:${c}"></i></span><span class="see">${opp ? 'See the opportunity' : 'See the fix'}</span></button>`;
    }).join('');
    const n = el(`<section class="screen">
      <div class="top"><button class="icon-btn" id="back" aria-label="Back">${arrowL}</button><a class="home" href="/" aria-label="Steward Eye home">${wordmark}</a><button class="w-call" id="callTop" type="button" aria-label="Book a free call"><span class="lg">Book a free call</span><span class="sm">Book a call</span> ${arrowR}</button></div>
      <div class="rp">
        <div class="rp-head"><span class="crumb">Health check · ${isL1 ? 'Level 1' : 'Level 2'} · Report</span><h2>Your business health</h2></div>
        <div class="rp-grid">
          <aside class="side">
            <div class="ring"><svg viewBox="0 0 170 170" aria-hidden="true"><circle cx="85" cy="85" r="74" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="12"></circle><circle id="arc" cx="85" cy="85" r="74" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" stroke-dasharray="0 ${C}"></circle></svg>
              <div class="num"><b id="pct">0</b><span>out of 100</span></div></div>
            <span class="state" style="color:${col}">${st}</span>
            <h3>${title}</h3>
            <p class="cov">${isL1 ? `Your score counts all 7 areas. Only ${checked} are checked so far, so finish Level 2 to see your real score.` : `You scored ${pct} out of 100 across all 7 areas.`}</p>
            <div class="acts">
              <button class="btn w" id="go">${cta(isL1 ? `Check ${7 - checked} more areas` : 'Get my plan')}</button>
            </div>
            <span class="hint">${isL1 ? 'Level 2 · 7 questions · about 2 minutes' : 'Level 3 · 3 questions'}</span>
          </aside>
          <div>
            <div class="toolbar"><span>${checked} of 7 areas checked</span><b>Leaks first</b></div>
            <div class="cards">${cards}</div>
          </div>
        </div>
      </div></section>`);
    app.classList.add('wide'); mount(n);
    try { const fl = Object.keys(ad).filter(a => !AREAS[a].opp).sort((a,b) => ad[a].pct - ad[b].pct)[0]; if (window.SE) SE.saveHealth(pct, fl && ad[fl].pct < 67 ? AREAS[fl].name : ''); } catch(e){}
    const arc = n.querySelector('#arc'), pe = n.querySelector('#pct'), t0 = performance.now(), dur = reduce ? 1 : 1100;
    (function tick(now){ const k = Math.min(1,(now - t0)/dur), e = 1 - Math.pow(1-k,3), v = pct*e;
      arc.setAttribute('stroke-dasharray', (C*v/100).toFixed(1) + ' ' + C); pe.textContent = Math.round(v); if (k < 1) requestAnimationFrame(tick); })(t0);
    setTimeout(() => n.querySelectorAll('.mini i[data-w]').forEach(i => i.style.width = i.dataset.w + '%'), 200);
    n.querySelector('#back').addEventListener('click', () => { S.qi = LEVELS[S.level].qs.length - 1; question(); });
    n.querySelector('#go').addEventListener('click', () => { S.level++; S.qi = 0; question(); });
    n.querySelector('#callTop').addEventListener('click', contact);
    n.querySelectorAll('.ac[data-a]').forEach(b => b.addEventListener('click', () => sheet(b.dataset.a, ad[b.dataset.a], b)));
  }

  function sheet(a, d, opener){
    const w = d.worst.q, opp = AREAS[a].opp, leak = d.pct < 67, c = stateOf(d.pct)[1];
    const realSrc = w.src !== 'Steward Eye practice';
    const bg = el('<div class="sheet-bg"></div>');
    const sh = el(`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT">
      <div class="grab" aria-hidden="true"></div>
      <button class="icon-btn sh-x" id="shX" aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button>
      <div class="sh-top"><span class="tile">${ico(a,26)}</span><div><h3 id="shT">${AREAS[a].name}</h3><span style="color:${opp && leak ? '#D6D6D6' : c}">${d.pct}% · ${opp && leak ? 'Not started yet' : stateOf(d.pct)[0]}</span></div></div>
      <div class="sh-box"><span class="lbl">${leak ? (opp ? 'The opportunity' : 'The leak') : 'Looking good'}</span><p style="font-weight:600">${leak ? w.leak : 'This area is in good shape.'}</p><p style="color:#C9C9C9">${w.short || ''}</p></div>
      ${realSrc ? `<div class="sh-box"><span class="lbl">The proof</span><p>${w.stat}</p><span class="src">Source: ${w.src}</span></div>` : ''}
      <div class="sh-box"><span class="lbl">${opp ? 'How we help' : 'How we fix it'}</span><p>${AREAS[a].service}</p></div>
      <button class="btn w" id="shCall" style="margin-top:6px">${cta(opp ? 'Explore this with us' : 'Fix this with us')}</button>
    </div>`);
    document.body.appendChild(bg); document.body.appendChild(sh);
    requestAnimationFrame(() => { bg.classList.add('on'); sh.classList.add('on'); sh.querySelector('#shX').focus(); });
    const close = () => { bg.classList.remove('on'); sh.classList.remove('on'); setTimeout(() => { bg.remove(); sh.remove(); }, 380); document.removeEventListener('keydown', esc); opener && opener.focus(); };
    const esc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    bg.addEventListener('click', close); sh.querySelector('#shX').addEventListener('click', close);
    sh.querySelector('#shCall').addEventListener('click', () => { close(); contact(); });
  }

  /* ---------- contact + plan ---------- */
  function recommend(){
    const b = S.plan.budget;
    if (b === undefined) return null;
    return [['Starter','GH₵1,800 a month','Posts on a plan, replies and a monthly report. Fix the free leaks first.'],
            ['Starter','GH₵1,800 a month','Posts on a plan, replies and a monthly report.'],
            ['Growth','GH₵3,200 a month','Posts, ads checked every week, and SMS or email to past customers.'],
            ['Full Brand','GH₵5,500 a month','Everything in Growth, plus videos, Google ads and a weekly check-in.']][b];
  }
  function contact(){
    const {pct} = scoreFor([0,1]), lk = leaks([0,1]).slice(0,3), rec = recommend();
    const n = el(`<section class="screen">
      <div class="top"><button class="icon-btn" id="back" aria-label="Back">${arrowL}</button><span class="chip">Your plan</span><span class="mark">${eye}</span></div>
      <div class="r-wrap">
        <div class="q-head" style="padding-top:18px"><h2>${S.growth ? 'Let\'s plan your next level' : 'Where should we send your plan?'}</h2><p>${S.growth ? 'On a free 15-minute growth call, we\'ll show you three ways to grow from here.' : 'We\'ll look at your answers and show you three fixes on a free 15-minute call. They\'re yours to keep.'}</p></div>
        <form id="f" novalidate>
          <div class="field"><label for="c-name">Your name</label><input id="c-name" autocomplete="name" placeholder="e.g. Ama Mensah" maxlength="80" required aria-describedby="e-name"><span class="ferr" id="e-name" aria-live="polite"></span></div>
          <div class="field"><label for="c-biz">Business name</label><input id="c-biz" autocomplete="organization" placeholder="e.g. Ama's Kitchen" maxlength="80"></div>
          <div class="field"><label for="c-wa">WhatsApp number</label><input id="c-wa" inputmode="tel" autocomplete="tel" placeholder="024 000 0000" maxlength="16" required aria-describedby="e-wa"><span class="ferr" id="e-wa" aria-live="polite"></span></div>
          <div class="hp" aria-hidden="true"><label>Leave this empty<input id="c-site" tabindex="-1" autocomplete="off"></label></div>
          <p class="ferr" id="e-form" role="alert"></p>
          <div class="r-actions"><button class="btn w" type="submit">${cta('Send my plan')}</button></div>
        </form>
        ${rec ? `<article class="card" style="margin-top:18px"><span class="lbl">Suggested for you</span><h3>${rec[0]} · ${rec[1]}</h3><p>${rec[2]}</p></article>` : ''}
      </div></section>`);
    mount(n);
    n.querySelector('#back').addEventListener('click', () => { if (S.level === 2){ S.qi = LEVELS[2].qs.length - 1; question(); } else report(); });
    const opened = Date.now();
    n.querySelectorAll('#c-name,#c-wa').forEach(i => i.addEventListener('input', () => { i.removeAttribute('aria-invalid'); const e = n.querySelector(i.id === 'c-name' ? '#e-name' : '#e-wa'); if (e) e.textContent = ''; n.querySelector('#e-form').textContent = ''; }));
    n.querySelector('#f').addEventListener('submit', e => {
      e.preventDefault();
      const nm = n.querySelector('#c-name'), wa = n.querySelector('#c-wa'), biz = n.querySelector('#c-biz');
      const name = nm.value.trim().replace(/\s+/g, ' ');
      let phone = wa.value.replace(/[\s\-().]/g, '');
      if (phone.startsWith('+233')) phone = '0' + phone.slice(4); else if (phone.startsWith('233') && phone.length === 12) phone = '0' + phone.slice(3);
      const nErr = name.length < 2 ? 'Enter your name.' : !/^[\p{L}\p{M}' .-]+$/u.test(name) ? 'Use letters only in your name.' : '';
      const pErr = /^0[235]\d{8}$/.test(phone) ? '' : 'Enter a Ghana number with 10 digits, like 024 123 4567.';
      n.querySelector('#e-name').textContent = nErr; nm.setAttribute('aria-invalid', !!nErr);
      n.querySelector('#e-wa').textContent = pErr; wa.setAttribute('aria-invalid', !!pErr);
      if (nErr){ nm.focus(); return; }
      if (pErr){ wa.focus(); return; }
      const btn = n.querySelector('[type=submit]'); btn.disabled = true;
      const answers = {}; Object.keys(S.answers).forEach(k => { if (/^[01]-\d$/.test(k)) answers[k] = S.answers[k]; });
      const plan = {}; ['goal','budget','when'].forEach(k => { if (S.plan[k] !== undefined) plan[k] = S.plan[k]; });
      const send = window.SE ? SE.post('/api/health-report', { name, business: biz.value.trim(), phone, answers, plan, website: n.querySelector('#c-site').value, startedAt: opened })
                             : Promise.resolve({ ok: false, error: 'Please refresh the page and try again.' });
      send.then(r => {
        btn.disabled = false;
        if (!r || !r.ok){ n.querySelector('#e-form').textContent = (r && r.error) || 'Something went wrong. Please try again.'; return; }
        S.contact = { name }; done(pct);
      });
    });
  }
  function done(pct){
    const n = el(`<section class="screen done-scr">
      <div class="top"><span class="mark">${eye}</span><span class="chip">Plan sent</span><span style="width:40px"></span></div>
      <div class="w-copy"><h1>Thanks, ${S.contact.name.split(' ')[0]}.</h1><p>Your score is ${pct} out of 100. We'll send your plan on WhatsApp within a day.</p></div>
      <div class="w-art done-art"><canvas id="field" aria-hidden="true"></canvas></div>
      <div class="w-actions">
        <div class="card" style="align-items:center;text-align:center"><span class="lbl">Prefer to call now?</span><span class="phone">053 380 6791</span><span class="src">Call or WhatsApp Steward Eye</span></div>
        <div class="done-acts"><a class="btn w" href="/book-a-call">${cta('Pick a time for the call')}</a></div>
      </div></section>`);
    mount(n); startField(true);
  }

  /* ---------- flow field (welcome art) ---------- */
  let raf = 0;
  function stopField(){ cancelAnimationFrame(raf); raf = 0; }
  function startField(compact){
    const c = document.getElementById('field'); if (!c) return;
    const x = c.getContext('2d'); let W, H, dpr;
    const size = () => { dpr = Math.min(2, devicePixelRatio||1); W = c.clientWidth; H = c.clientHeight; c.width = W*dpr; c.height = H*dpr; };
    size();
    function dashes(step, alpha, lenK, t, bright){
      const cols = Math.ceil(W/step) + 2, rows = Math.ceil(H/step) + 2;
      for (let i = -1; i < cols; i++) for (let j = -1; j < rows; j++){
        const px = i*step, py = j*step, u = px/W - .5, v = py/H - .5;
        const a = Math.sin(u*5 + t*0.6) + Math.cos(v*5 - t*0.45) + Math.atan2(v, u)*0.5;
        const len = step*lenK*(0.6 + 0.4*Math.sin(Math.hypot(u,v)*12 - t*1.5));
        x.globalAlpha = alpha*(bright ? 1 : (0.5 + 0.5*Math.max(0, 1 - Math.hypot(u, v)*1.6)));
        x.beginPath(); x.moveTo(px - Math.cos(a)*len/2, py - Math.sin(a)*len/2); x.lineTo(px + Math.cos(a)*len/2, py + Math.sin(a)*len/2); x.stroke();
      }
    }
    function draw(t){
      x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,W,H);
      x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineWidth = 1;
      dashes(15, 0.16, 0.45, t, false);
      const big = !compact && W >= 600, R = Math.min(W, H)*(big ? 0.22 : 0.3);
      const lx = W*(big ? 0.5 : 0.46) + Math.sin(t*0.32)*W*(big ? 0.05 : 0.08), ly = H*(big ? 0.33 : 0.44) + Math.cos(t*0.27)*H*0.05;
      // magnified view inside the lens
      x.save(); x.beginPath(); x.arc(lx, ly, R*0.92, 0, Math.PI*2); x.clip();
      const g = x.createRadialGradient(lx - R*0.3, ly - R*0.3, R*0.1, lx, ly, R);
      g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,.02)');
      x.fillStyle = g; x.fillRect(lx - R, ly - R, R*2, R*2);
      x.translate(lx, ly); x.scale(2.1, 2.1); x.translate(-lx, -ly);
      x.lineWidth = 0.9; dashes(15, 0.9, 0.55, t, true);
      x.restore();
      // handle
      const ang = Math.PI/4, hx = lx + Math.cos(ang)*R*1.02, hy = ly + Math.sin(ang)*R*1.02;
      x.save(); x.translate(hx, hy); x.rotate(ang);
      const hg = x.createLinearGradient(0, -R*0.13, 0, R*0.13);
      hg.addColorStop(0, '#5a5a5a'); hg.addColorStop(.35, '#1a1a1a'); hg.addColorStop(.6, '#0a0a0a'); hg.addColorStop(1, '#2e2e2e');
      x.fillStyle = hg; x.globalAlpha = 1;
      x.beginPath(); x.roundRect ? x.roundRect(0, -R*0.12, R*1.45, R*0.24, R*0.12) : x.rect(0, -R*0.12, R*1.45, R*0.24); x.fill();
      x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(R*0.08, -R*0.1, R*1.3, R*0.03);
      x.restore();
      // rim
      const rg = x.createLinearGradient(lx - R, ly - R, lx + R, ly + R);
      rg.addColorStop(0, '#FFFFFF'); rg.addColorStop(.18, '#8A8A8A'); rg.addColorStop(.35, '#141414'); rg.addColorStop(.55, '#E8E8E8'); rg.addColorStop(.72, '#2A2A2A'); rg.addColorStop(1, '#BDBDBD');
      x.lineWidth = R*0.14; x.strokeStyle = rg; x.globalAlpha = 1;
      x.beginPath(); x.arc(lx, ly, R, 0, Math.PI*2); x.stroke();
      // glass highlight
      x.lineWidth = R*0.05; x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineCap = 'round';
      x.beginPath(); x.arc(lx, ly, R*0.74, Math.PI*1.08, Math.PI*1.42); x.stroke();
      x.lineWidth = R*0.025; x.strokeStyle = 'rgba(255,255,255,.18)';
      x.beginPath(); x.arc(lx, ly, R*0.74, Math.PI*1.48, Math.PI*1.56); x.stroke();
      // fade into the page below
      const fd = x.createLinearGradient(0, H*0.62, 0, H);
      fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(1, 'rgba(0,0,0,1)');
      x.globalAlpha = 1; x.fillStyle = fd; x.fillRect(0, H*0.6, W, H*0.4);
    }
    if (reduce){ draw(1.5); return; }
    const loop = now => { if (c.clientWidth !== W || c.clientHeight !== H) size(); draw(now/1000); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  }


  // from the home page: /health-check?start&a=1 starts the check with question 1 already answered
  const qs = new URLSearchParams(location.search), a0 = qs.get('a');
  if (qs.has('start')){ S.level = 0; S.qi = 0; if (a0 !== null && /^[0-3]$/.test(a0)){ S.answers['0-0'] = +a0; S.qi = 1; } question(); } else welcome();
})();
