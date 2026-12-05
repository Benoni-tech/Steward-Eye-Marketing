"""Points every header, menu and footer link at its own page (no more #anchors), on home, services and the shell."""
import json, re, sys
P = ''  # run from the project folder: python3 scripts/menus.py
SOCIAL = {'Instagram': 'https://www.instagram.com/stewardeyeagency/', 'TikTok': 'https://www.tiktok.com/@stewardeye', 'Facebook': 'https://www.facebook.com/profile.php?id=61596258899609'}  # e.g. 'https://instagram.com/stewardeye'
MAP = {'#top': '/', '#waiting': '/meet-them', '#meet': '/meet-them', '#process': '/how-we-work', '#plans': '/pricing',
       '#faq': '/faq', '#stories': '/blog', '#check': '/health-check', '#book': '/book-a-call', '#work': '/work',
       '#services': '/services', '#social': '/services/social-media', '#ads': '/services/ads', '#seo': '/services/seo',
       '#branding': '/services/branding', '#web': '/services/website-design', '#all': '/services'}
SMS_TARGETS = ('#plans', '/#plans', '#services', '/#services', '/pricing', '/services')

def fix_block(b):
    def rep(m):
        href = m.group(1)
        key = href[1:] if href.startswith('/#') else href
        new = MAP.get(key, href)
        return f'href="{new}"'
    b = re.sub(r'href="(/?#[a-z]+)"', rep, b)
    # SMS and email is paused as a service (/services/sms-email redirects to /services), so nothing links to it
    b = b.replace('<use href="/#wm">', '<use href="#wm">')
    b = b.replace('<a href="/how-we-work">How we work</a><a href="/how-we-work">How we work</a>', '<a href="/how-we-work">How we work</a>')
    # social links without a real address yet are hidden (add them in SOCIAL and run this again)
    for name, url in SOCIAL.items():
        if url:
            b = re.sub(rf'<a href="[#/]"([^>]*)>{name}</a>', rf'<a href="{url}" target="_blank" rel="noopener"\1>{name}</a>', b)
            b = re.sub(rf'<a href="[#/]"([^>]*aria-label="{name}"[^>]*)>', rf'<a href="{url}" target="_blank" rel="noopener"\1>', b)
        else:
            b = re.sub(rf'<a href="[#/]"[^>]*>{name}</a>', '', b)
    for name, url in SOCIAL.items():  # footer icons
        if url: b = re.sub(rf'<a class="soc" href="[#/]"\s*aria-label="{name}">', f'<a class="soc" href="{url}" target="_blank" rel="noopener" aria-label="{name}">', b)
        else: b = re.sub(rf'<a class="soc" href="[#/]"\s*aria-label="{name}">.*?</a>', '', b, flags=re.S)
    # footer: every service and company page listed; free tools marked "coming soon"
    # (only when it isn't there already, so running this again never adds a second "How we work")
    if '<p>Company</p><a href="/work">Our work</a><a href="/how-we-work">' not in b:
        b = b.replace('<p>Company</p><a href="/work">Our work</a>', '<p>Company</p><a href="/work">Our work</a><a href="/how-we-work">How we work</a>')
    b = b.replace('<a href="/blog">Blog</a><a href="/book-a-call">Book a free call</a></div>', '<a href="/blog">Blog</a><a href="/faq">FAQ</a><a href="/book-a-call">Book a free call</a></div>')
    if '<a href="/tools/sign">' not in b:
        b = b.replace('<a href="/tools/receipt">Receipt generator</a>', '<a href="/tools/receipt">Receipt generator</a><a href="/tools/sign">Sign online</a>')
    # free tools that have launched lose the mark: add each one to LIVE_TOOLS as it goes live
    LIVE_TOOLS = ('/tools', '/tools/receipt', '/tools/invoice', '/tools/sign')
    b = re.sub(r'<a href="(/tools[^"]*)">([^<]+)</a>', lambda m: m.group(0) if m.group(1) in LIVE_TOOLS else f'<a class="soon" href="{m.group(1)}">{m.group(2)}<em aria-hidden="true">Coming soon</em></a>', b)
    for live in LIVE_TOOLS:
        b = re.sub(rf'<a class="soon" href="{live}">([^<]+)<em aria-hidden="true">Coming soon</em></a>', rf'<a href="{live}">\1</a>', b)
    return b

    return b

def regions(h):
    """Start/end of header, mega menu, phone menu, mobile bar and footer."""
    spans = []
    for m in re.finditer(r'<header\b', h): spans.append((m.start(), h.index('</header>', m.start()) + 9))
    for m in re.finditer(r'<footer\b', h): spans.append((m.start(), h.index('</footer>', m.start()) + 9))
    for rid in ('mega', 'mm', 'mbar'):
        m = re.search(rf'<div[^>]*\bid="{rid}"', h)
        if not m: continue
        # balance divs
        depth, i = 0, m.start()
        for t in re.finditer(r'<div\b|</div>', h[m.start():]):
            depth += 1 if t.group(0) == '<div' else -1
            if depth == 0: spans.append((m.start(), m.start() + t.end())); break
    return sorted(spans)

for f in ['content/home.ts', 'content/services.ts', 'content/shell.ts']:
    s = open(P + f).read()
    def per_const(m):
        h = json.loads(m.group(2))
        for a, b in reversed(regions(h)):
            h = h[:a] + fix_block(h[a:b]) + h[b:]
        return m.group(1) + json.dumps(h) + ';\n'
    s = re.sub(r'(export const \w+[^=]*= )(".*?");\n', per_const, s, flags=re.S)
    open(P + f, 'w').write(s)
print('menus ok')
