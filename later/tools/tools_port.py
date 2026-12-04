"""Ports the approved Free Tools design into the Next.js package.
Writes content/tools.ts, styles/tools.css and public/js/tools.js, and points the site footers at the new pages."""
import re, json
P = 'stewardeye/'
SRC = '/root/.claude/projects/-home-claude/579482ef-ab2f-56d7-8620-195ba09af51a/tool-results/artifact-efc203f6-1794718687-3d99.html'
VIEWS = ['content-ideas', 'whatsapp-qr', 'invoice', 'receipt', 'sign', 'branding-kit']

h = open(SRC).read()
b = h[h.index('<body>') + 6:].replace('</body></html>', '')
css = '\n'.join(re.findall(r'<style>(.*?)</style>', b, flags=re.S))
js = re.findall(r'<script>(.*?)</script>', b, flags=re.S)
assert len(js) == 1
js = js[0]
m = re.sub(r'<style>.*?</style>|<script>.*?</script>|<script src=[^>]*></script>', '', b, flags=re.S)
m = re.sub(r'<title>.*?</title>|<meta[^>]*>|<link[^>]*>', '', m).strip()
assert '<script' not in m


def R(s, a, b_, n=1):
    c = s.count(a)
    assert c == n, (a[:90], c)
    return s.replace(a, b_)


# ---------------- markup ----------------
BOOK_OLD = 'href="https://stewardeye.com/book" target="_blank" rel="noopener"'
m = m.replace(BOOK_OLD, 'href="/#book" data-track="Book a free call"')
m = R(m, '<a href="https://stewardeye.com/privacy" target="_blank" rel="noopener">Privacy</a><a href="https://stewardeye.com/terms" target="_blank" rel="noopener">Terms</a>', '<span>Privacy · Terms</span>')
m = m.replace('href="#tools"', 'href="/tools"')
for v in VIEWS:
    m = m.replace(f'href="#{v}"', f'href="/tools/{v}"')
assert 'stewardeye.com/book' not in m
# the main site is one click away from every tool page
m = R(m, '<nav class="tf-links" aria-label="Footer">', '<nav class="tf-links" aria-label="Footer"><a href="/">Steward Eye home</a><a href="/services">Services</a>')
# hidden print area for PDF downloads
m += '\n<div id="se-print" aria-hidden="true"></div>'
for a, b_ in [('id="qr-num"', 'id="qr-num" maxlength="16"'), ('id="qr-msg"', 'id="qr-msg" maxlength="300"'), ('id="ci-city"', 'id="ci-city" maxlength="40"')]:
    if a in m and 'maxlength' not in m[m.index(a):m.index(a) + len(a) + 120].split('>')[0]:
        m = m.replace(a, b_, 1)

# ---------------- styles ----------------
css = R(css, "--font:'Urbanist',", "--font:var(--font-urbanist),'Urbanist',")
css += """
/* honeypot, print area and PDF output */
.hp{position:absolute!important;left:-10000px!important;width:1px;height:1px;overflow:hidden}
#se-print{display:none}
@media print{
  @page{size:A4;margin:12mm}
  :root{color-scheme:light!important}
  html,body{background:#fff!important;color:#111!important}
  body>*:not(#svc-root):not(#se-print),#svc-root>*:not(#se-print){display:none!important}
  #se-print{display:block!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  #se-print .paper{max-width:none;width:100%;box-shadow:none;border-radius:0;padding:0;margin:0 auto}
  #se-print .paper.slip{max-width:360px}
  #se-print .doc{width:620px;max-width:none;box-shadow:none;border-radius:0;zoom:1.12;margin:0 auto}
  #se-print .placed{border-color:transparent!important;background:none!important}
}
"""

# ---------------- behaviour ----------------
# 1. QR library is bundled locally (/js/qrcode.js), loaded before this file. Nothing to change in drawQR.

# 2. fonts come from next/font (self-hosted). Read their real family names from CSS variables.
FONT_HELPERS = """
  const ROOT = document.getElementById('svc-root') || document.documentElement;
  const cssVar = (n, d) => (getComputedStyle(ROOT).getPropertyValue(n) || '').trim() || d;
  const UF = cssVar('--font-urbanist', "'Urbanist'");
  const SIGF = { 'Caveat': cssVar('--font-caveat', "'Caveat'"), 'Dancing Script': cssVar('--font-dancing', "'Dancing Script'"), 'Homemade Apple': cssVar('--font-homemade', "'Homemade Apple'") };
  const fam = n => SIGF[n] || `'${n}'`;
"""
js = R(js, "  const esc = s =>", FONT_HELPERS + "  const esc = s =>")
js = js.replace("'600 34px Urbanist, Arial'", "`600 34px ${UF}, Arial`")
n = js.count('px Urbanist, Arial`')
js = js.replace('px Urbanist, Arial`', 'px ${UF}, Arial`')
assert n >= 8, n
js = R(js, "font-family:${it.font || 'Urbanist'},Arial", "font-family:${it.font ? fam(it.font) : UF},Arial")
js = R(js, "t.style.fontFamily = `'${sg.font}', cursive`", "t.style.fontFamily = `${fam(sg.font)}, cursive`")
js = R(js, "x.font = `96px '${sg.font}', cursive`", "x.font = `96px ${fam(sg.font)}, cursive`")
js = R(js, "y.font = `96px '${sg.font}', cursive`", "y.font = `96px ${fam(sg.font)}, cursive`")
assert 'Urbanist' not in js.replace("'Urbanist'", ''), [l for l in js.split('\n') if 'Urbanist' in l][:3]

# 3. demo screenshots
js = js.replace('"img": "shots/', '"img": "/img/tools/shots/')

# 4. real downloads instead of the preview stub
DL_OLD = "  // Downloads are blocked inside this preview; on the live site these save the file.\n  document.querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', () => toast(`${b.dataset.dl} downloads on the live site. This is a design preview.`)));"
DL_NEW = r"""  /* ================= DOWNLOADS ================= */
  // Everything is made in the visitor's browser. Nothing they type is uploaded.
  const used = tool => { try { window.SE && SE.track('tool', { tool }); } catch(e){} };
  const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file';
  function saveBlob(blob, name){
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
  const canvasBlob = c => new Promise(r => c.toBlob(r, 'image/png'));
  // decoded by hand: the page's security policy doesn't let fetch() read data: addresses
  const dataUrlBlob = async u => { const [h, b64] = u.split(','), bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type:(h.match(/data:([^;]+)/) || [])[1] || 'image/png' }); };
  // PDFs: the browser's own Save as PDF, showing only the paper
  function printOnly(node, title){
    const box = $('se-print'); box.innerHTML = ''; box.appendChild(node);
    const old = document.title; document.title = title;
    const done = () => { box.innerHTML = ''; document.title = old; removeEventListener('afterprint', done); };
    addEventListener('afterprint', done);
    const imgs = [...box.querySelectorAll('img')].filter(i => !i.complete);
    Promise.all(imgs.map(i => new Promise(r => { i.onload = i.onerror = r; }))).then(() => setTimeout(() => print(), 60));
  }
  // ZIP without compression (PNGs are already compressed)
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function makeZip(files){
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)), dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate());
    for (const f of files){
      const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
      const h = new DataView(new ArrayBuffer(30));
      [[0,0x04034b50,4],[4,20,2],[6,0x0800,2],[8,0,2],[10,dt,2],[12,dd,2],[14,crc,4],[18,sz,4],[22,sz,4],[26,nm.length,2],[28,0,2]].forEach(([o,v,l]) => l === 4 ? h.setUint32(o, v, true) : h.setUint16(o, v, true));
      parts.push(new Uint8Array(h.buffer), nm, f.data);
      const c = new DataView(new ArrayBuffer(46));
      [[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x0800,2],[10,0,2],[12,dt,2],[14,dd,2],[16,crc,4],[20,sz,4],[24,sz,4],[28,nm.length,2],[30,0,2],[32,0,2],[34,0,2],[36,0,2],[38,0,4],[42,off,4]].forEach(([o,v,l]) => l === 4 ? c.setUint32(o, v, true) : c.setUint16(o, v, true));
      central.push(new Uint8Array(c.buffer), nm);
      off += 30 + nm.length + sz;
    }
    const cs = central.reduce((a, p) => a + p.length, 0), e = new DataView(new ArrayBuffer(22));
    [[0,0x06054b50,4],[4,0,2],[6,0,2],[8,files.length,2],[10,files.length,2],[12,cs,4],[16,off,4],[20,0,2]].forEach(([o,v,l]) => l === 4 ? e.setUint32(o, v, true) : e.setUint16(o, v, true));
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type:'application/zip' });
  }
  // WhatsApp QR card as one image, ready to print
  function cardCanvas(){
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), dark = qr.col !== '#111111', fg = dark ? '#FFFFFF' : '#111111';
    x.fillStyle = dark ? qr.col : '#FFFFFF'; x.fillRect(0, 0, W, H);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    const fit = (t, size, weight, max) => { let s = size; do { x.font = `${weight} ${s}px ${UF}, Arial`; s -= 2; } while (x.measureText(t).width > max && s > 20); };
    const title = $('qr-title').value.trim() || 'Scan to chat'; fit(title, 84, 800, W - 140); x.fillText(title, W/2, 150);
    const Q = 780, qx = (W - Q) / 2, qy = 250;
    x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect ? x.roundRect(qx - 20, qy - 20, Q + 40, Q + 40, 36) : x.rect(qx - 20, qy - 20, Q + 40, Q + 40); x.fill();
    x.drawImage($('qr-canvas'), qx, qy, Q, Q);
    x.fillStyle = fg; fit('WhatsApp ' + $('qr-card-n').textContent, 52, 700, W - 140); x.fillText('WhatsApp ' + $('qr-card-n').textContent, W/2, qy + Q + 110);
    const biz = $('qr-biz').value.trim(); if (biz){ x.globalAlpha = .75; fit(biz, 44, 600, W - 140); x.fillText(biz, W/2, qy + Q + 185); x.globalAlpha = 1; }
    return c;
  }
  async function download(kind){
    if (kind === 'Card' || kind === 'QR code PNG'){
      if (!waNumber()){ toast('Enter your WhatsApp number first'); $('qr-num').focus(); return; }
      drawQR();
      const name = slug($('qr-biz').value || 'whatsapp');
      saveBlob(await canvasBlob(kind === 'Card' ? cardCanvas() : $('qr-canvas')), kind === 'Card' ? `${name}-whatsapp-card.png` : `${name}-whatsapp-qr.png`);
      used('whatsapp-qr'); toast('Saved to your downloads');
    } else if (kind === 'Invoice PDF'){
      if (!validateInv(true)){ toast('Add the customer’s name first'); $('i-cname').focus(); return; }
      renderPaper(); printOnly($('paper').cloneNode(true), 'Invoice ' + ($('i-cname').value.trim() || ''));
      used('invoice'); toast('Choose “Save as PDF” in the print window');
    } else if (kind === 'Receipt PDF'){
      if (!rc.from.trim()){ $('r-from-err').textContent = 'Add who paid you.'; $('r-from').setAttribute('aria-invalid','true'); $('rc-tool').dataset.tab = 'edit'; $('r-from').focus(); return; }
      renderReceipt(); printOnly($('rpaper').cloneNode(true), 'Receipt ' + rc.from.trim());
      used('receipt'); toast('Choose “Save as PDF” in the print window');
    } else if (kind === 'Signed PDF'){
      if (!sg.items.some(i => i.type === 'sig')){ toast('Add your signature to the page first'); return; }
      const keep = sg.sel; sg.sel = null; docEl.style.width = '620px'; renderDoc();
      const copy = docEl.cloneNode(true); copy.removeAttribute('id');
      docEl.style.width = ''; sg.sel = keep; renderDoc();
      printOnly(copy, 'Signed document');
      used('sign'); toast('Choose “Save as PDF” in the print window');
    } else if (kind === 'Branding kit ZIP'){
      const list = SPECS.filter(s => bk.on.has(s.p)); if (!list.length){ toast('Pick at least one platform'); return; }
      toast('Making your images…');
      const holder = document.createElement('div');
      holder.innerHTML = list.map(s => `<canvas data-k="${SPECS.indexOf(s)}"></canvas>`).join('');
      drawKit.only = holder.querySelectorAll('canvas'); drawKit.full = true; drawKit(); drawKit.only = null; drawKit.full = false;
      const files = [];
      for (const c of holder.querySelectorAll('canvas')){
        const s = SPECS[+c.dataset.k], blob = await canvasBlob(c);
        files.push({ name: `${slug(s.p)}-${slug(s.name)}-${s.w}x${s.h}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
      }
      saveBlob(makeZip(files), `${slug($('bk-name').value || 'brand')}-branding-kit.zip`);
      used('branding-kit'); toast('Saved to your downloads');
    }
  }
  document.querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', () => { download(b.dataset.dl).catch(() => toast('That didn’t work. Please try again.')); }));"""
js = R(js, DL_OLD, DL_NEW)

# signature PNGs
a = js.index("  ['sg-dl-png','sg-dl-white'].forEach(id =>")
b_ = js.index('\n', a)
js = js[:a] + r"""  ['sg-dl-png','sg-dl-white'].forEach(id => $(id).addEventListener('click', async () => {
    const src = signatureImage(); if (!src){ toast('Make your signature first'); return; }
    let blob = await dataUrlBlob(src);
    if (id === 'sg-dl-white'){
      const im = new Image(); im.src = src; await im.decode();
      const c = document.createElement('canvas'), p = 24; c.width = im.width + p * 2; c.height = im.height + p * 2;
      const x = c.getContext('2d'); x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, p, p);
      blob = await canvasBlob(c);
    }
    saveBlob(blob, id === 'sg-dl-png' ? 'my-signature.png' : 'my-signature-white.png'); used('sign'); toast('Saved to your downloads');
  }));""" + js[b_:]

# full-size kit images for the ZIP (no crop guides in the files)
js = R(js, "document.querySelectorAll('#bk-kit canvas').forEach(c => {", "(drawKit.only || document.querySelectorAll('#bk-kit canvas')).forEach(c => {")
js = R(js, "k = Math.min(1, 1000 / s.w);", "k = drawKit.full ? 1 : Math.min(1, 1000 / s.w);")
js = R(js, "showSafe = $('bk-safe').checked;", "showSafe = !drawKit.full && $('bk-safe').checked;")

# 5. PDF upload message for signing
js = R(js, "'PDF pages open on the live site. In this preview, upload a photo of the page or use the sample.'", "'PDFs can’t be opened here yet. Upload a photo or screenshot of the page instead.'")

# 6. content ideas gate: saved as a lead on the server (validated twice, honeypot, rate limited)
js = R(js, '<div class="field"><label for="ci-name">Your name</label><input class="in" id="ci-name" autocomplete="name"></div>',
       '<div class="field"><label for="ci-name">Your name</label><input class="in" id="ci-name" autocomplete="name" maxlength="80" aria-describedby="ci-name-err"><span class="err" id="ci-name-err" aria-live="polite"></span></div>')
js = R(js, 'placeholder="024 123 4567" aria-describedby="ci-phone-err">', 'placeholder="024 123 4567" maxlength="16" aria-describedby="ci-phone-err">')
js = R(js, '<button class="btn or" type="submit">Send me the plan</button>',
       '<div class="hp" aria-hidden="true"><label>Leave this empty<input id="ci-website" tabindex="-1" autocomplete="off"></label></div><button class="btn or" type="submit">Send me the plan</button>')
js = R(js, "On the live site, your 30-day plan also arrives as a PDF on WhatsApp.", "We’ll send your 30-day plan to your WhatsApp.")
a = js.index('  function gate(e){')
b_ = js.index('\n  renderCI();\n', a) + 1
js = js[:a] + r"""  function gate(e){
    e.preventDefault();
    const nm = $('ci-name').value.trim(), p = ghPhone($('ci-phone').value), ok = $('ci-ok').checked;
    const nmErr = nm.length < 2 ? 'Enter your name.' : !/^[\p{L}\p{M}' .-]+$/u.test(nm) ? 'Use letters only in your name.' : '';
    $('ci-name-err').textContent = nmErr; $('ci-name').setAttribute('aria-invalid', !!nmErr);
    $('ci-phone-err').textContent = p ? '' : 'Enter a Ghana number with 10 digits, like 024 123 4567.';
    $('ci-phone').setAttribute('aria-invalid', !p);
    $('ci-ok-err').textContent = ok ? '' : 'Tick the box so we can send it to you.';
    if (nmErr){ $('ci-name').focus(); return; }
    if (!p){ $('ci-phone').focus(); return; }
    if (!ok) return;
    const btn = e.target.querySelector('[type=submit]'); btn.disabled = true;
    SE.post('/api/leads', { name:nm, phone:p, consent:true, tool:'content-ideas', website:$('ci-website').value, startedAt:SE.formStart,
      details:{ industry:IND[ci.ind].name, city:ci.city, goal:GOALS.find(g => g[0] === ci.goal)[1], posts:FREQ.find(f => f[0] === ci.freq)[1] } }).then(r => {
      btn.disabled = false;
      if (!r.ok){ $('ci-ok-err').textContent = r.error || 'Something went wrong. Please try again.'; return; }
      ci.unlocked = true; store.set('se-ci-unlocked', true); used('content-ideas');
      renderCI(); toast('Unlocked. We’ll send your plan to ' + p.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'));
    });
  }
""" + js[b_:]

# 7. routing: real addresses (/tools/invoice) instead of #invoice, without full reloads between tools
a = js.index('  function route(){')
b_ = js.index("  addEventListener('hashchange', route); route();", a) + len("  addEventListener('hashchange', route); route();")
js = js[:a] + r"""  const TITLES = { tools:'Free tools for Ghana businesses', 'content-ideas':'Content ideas', 'whatsapp-qr':'WhatsApp QR code', invoice:'Invoice generator', receipt:'Receipt generator', sign:'Sign online', 'branding-kit':'Branding kit' };
  const viewOf = () => { const m = location.pathname.match(/^\/tools\/?([a-z-]*)/); const v = m ? m[1] : ''; return VIEWS.includes(v) ? v : 'tools'; };
  function route(top){
    const v = viewOf();
    VIEWS.forEach(x => $('v-' + x).hidden = x !== v);
    document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === v ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
    document.title = TITLES[v] + ' · Steward Eye';
    if (top) scrollTo(0,0);
    if (v === 'whatsapp-qr') drawQR();
    if (v === 'sign'){ renderDoc(); refreshSigPreview(); }
    if (v === 'branding-kit') drawKit();
    if (v === 'receipt'){ fillReceipt(); renderReceipt(); }
  }
  // old links like /tools#invoice still work
  const oldHash = location.hash.slice(1);
  if (VIEWS.includes(oldHash) && oldHash !== 'tools') history.replaceState(null, '', '/tools/' + oldHash);
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="/tools"]');
    if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const v = a.getAttribute('href').replace(/^\/tools\/?/, '') || 'tools';
    if (!VIEWS.includes(v)) return;
    e.preventDefault();
    if (location.pathname !== a.pathname){ history.pushState(null, '', a.getAttribute('href')); if (window.SE) SE.track('pv'); }
    route(true);
  });
  addEventListener('popstate', () => route(true));
  route(false);""" + js[b_:]

assert 'live site' not in js and 'design preview' not in js, [l for l in js.split('\n') if 'live site' in l or 'design preview' in l]

open(P + 'styles/tools.css', 'w').write(css)
QR = open(P + 'vendor/qrcode.js').read()  # MIT QR encoder, bundled in front so it is always ready first
open(P + 'public/js/tools.js', 'w').write(QR.strip() + '\n\n/* Steward Eye: free tools behaviour. Generated from the approved design; edit with care.\n   Everything runs in the visitor\'s browser. Only the content-ideas form sends data (to /api/leads). */\n' + js.strip() + '\n')
open(P + 'content/tools.ts', 'w').write('// Free tools markup from the approved design. Trusted, static content written by us (never user input).\nexport const toolsHtml: string = ' + json.dumps(m) + ';\n')

# ---------------- footers on the main site ----------------
for f in ['content/home.ts', 'content/services.ts', 'content/shell.ts']:
    s = open(P + f).read()
    s = s.replace('href=\\"/tools/invoice-generator\\"', 'href=\\"/tools/invoice\\"').replace('href=\\"/tools/receipt-generator\\"', 'href=\\"/tools/receipt\\"')
    s = s.replace('href=\\"/tools/steward-book\\">Steward Book<', 'href=\\"/tools\\">All free tools<')
    open(P + f, 'w').write(s)
print('ok', len(m), len(js), len(css))
