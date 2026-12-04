# Steward Eye website

Next.js 15 (App Router) + TypeScript. Hosted on **Hostinger** (Node.js web app). **Firebase** is used for the database (Firestore), admin sign in (Auth) and blog images (Storage).

## What's inside

Every link in the header, menus and footer has its own page.

| Address | What it is |
|---|---|
| `/` | Home: chess film hero, health check, charts, booking, pricing, FAQ, blog |
| `/meet-them` | Where your competitors are winning your customers (the charts and platforms) |
| `/how-we-work` | Listen, plan, do, watch |
| `/pricing` | Plans |
| `/faq` | Questions and answers |
| `/health-check` | The free 7-question health check |
| `/book-a-call` | Book a free call (`/book` redirects here; `book.stewardeye.com` is Steward Book) |
| `/services` | All services and the bundle builder |
| `/services/website-design`, `/services/social-media`, `/services/ads`, `/services/seo`, `/services/branding` | One page per service with packages (SMS and email is paused; its address redirects to `/services`) |
| `/work` | Our work |
| `/blog`, `/blog/[slug]` | Articles written in the admin |
| `/tools`, `/tools/[tool]` | Free tools, "coming soon" for now (the finished tools wait in `later/tools`) |
| `/admin` | Analytics, bookings, blog and leads |

Section pages (pricing, FAQ...) reuse the home page sections, so a change to the home pricing section also changes `/pricing`.

## 1. Run it on your computer

You need Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
npm run secret              # copy the output into JWT_SECRET
npm run hash-password       # copy the output into ADMIN_PASSWORD_HASH (local sign in only)
npm run dev
```

Open http://localhost:3000. Without Firebase settings the site uses an in-memory database (data resets when you stop it) and signs you in with ADMIN_EMAIL and the hashed password.

## 2. Set up Firebase (database, sign in, images)

1. Create a project at https://console.firebase.google.com.
2. **Firestore Database**: create it in production mode, region `europe-west1`.
3. **Authentication** → Get started → enable **Email/Password**. Under Users, **Add user** with your own email and a strong password (only you; everyone else is added from the admin, see below).
   Then **Settings → Password policy**: choose **Require enforcement** (not Notify), keep upper, lower, special and number ticked. The admin checks the same rules.
4. **Storage** → Get started. Note the bucket name (usually `your-project.firebasestorage.app`).
5. **Project settings → General**: copy the **Web API key** into `FIREBASE_WEB_API_KEY`.
6. **Project settings → Service accounts → Generate new private key**. From that file, put `project_id`, `client_email` and `private_key` into `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`. Never commit or share this file.
7. Put your email in `ADMIN_EMAILS`. Emails here are **owners**: they can never be removed from the admin, so you can't lock yourself out.
8. Deploy the rules (they block all browser access; only the server touches data and files):
   ```bash
   npm i -g firebase-tools
   firebase login
   firebase use --add
   firebase deploy --only firestore,storage
   ```
   This also turns on auto-delete: raw analytics events after 30 days, visitor markers after 35.

### Adding people (Admin → Team)

Owners add people from **Admin → Team**: name, email and role.
- **Admin**: uses analytics, bookings, blog and leads.
- **Owner**: all of that, plus adding, changing and removing people.

The person gets an email from Firebase with a link to set their own password, and you also get the link to send on WhatsApp. Nobody sees anyone else's password.
From the same page you can make someone owner or admin, turn their access off and on, send a new link, or remove them. Changes apply within 30 seconds, even if they're signed in.
Everyone can change their own password there too.

## 3. Go live on Hostinger

You need a **Business** or **Cloud** hosting plan (those run Node.js apps).

1. Push this folder to a private GitHub repo.
2. hPanel → **Websites → Add website → Node.js Apps** → connect GitHub and pick the repo, branch `main`.
3. Build settings: Node **20** or newer, build command `npm run build`, start command `npm start`, root `/`.
4. **Environment variables**: add everything from `.env.example` with real values. Set `NEXT_PUBLIC_SITE_URL=https://stewardeye.com` and `NODE_ENV=production`. For `FIREBASE_PRIVATE_KEY`, paste the key exactly as it is in the JSON file, with the `\n`s.
5. Deploy, then connect `stewardeye.com` to the app and turn on SSL.
6. Every push to `main` redeploys.

**Location in analytics:** if you put the domain on Cloudflare (free plan) and turn on "Add visitor location headers", the dashboard shows cities. Without it, it shows Ghana or outside Ghana from the visitor's time zone.

## 4. Search engines (SEO)

Every page has:
- a title, description and **canonical address** (so Google never sees two versions of a page);
- a **social share card** (`app/opengraph-image.png`) and site icon (`app/icon.png`);
- **schema** (`lib/seo.ts`), the hidden notes that tell Google what each page is:

| Page | Schema |
|---|---|
| Every page | `Organization` + `ProfessionalService` (name, phone, Ghana), `WebSite` |
| Every page | `WebPage` + `BreadcrumbList` (Home › Services › Ads) |
| Service pages | `Service` with the price range in cedis |
| `/pricing` | `OfferCatalog` with the plans and prices |
| `/faq` | `FAQPage`, read from the FAQ on the page so it never goes out of date |
| `/blog` | `Blog` listing the articles |
| Each article | `BlogPosting`: headline, description, image, dates, author, keywords, word count |

After launch:
1. Google Search Console → add `stewardeye.com` → HTML tag. Paste only the `content` value into `GOOGLE_SITE_VERIFICATION` and redeploy, then verify.
2. Submit `https://stewardeye.com/sitemap.xml`. New articles are added to it automatically.
3. Test any page at https://search.google.com/test/rich-results.
4. When your Instagram, TikTok and Facebook pages are ready, add their links to `social` in `lib/site.ts` (for Google) and to `SOCIAL` in `scripts/menus.py`, then run `python3 scripts/menus.py` (for the footer). Until then the footer hides those links.

The coming soon tool pages are marked `noindex` and left out of the sitemap, so Google doesn't index empty pages.

## 5. Security

**Admin sign in (Firebase Auth + JWT)**
- Firebase Auth checks the password. The server then verifies Firebase's answer with the Admin SDK and only lets in owners (`ADMIN_EMAILS`) and people added in Admin → Team.
- Who's allowed is checked again on every admin request, so turning someone off or removing them locks them out within 30 seconds.
- New passwords must have 8+ characters with a capital, a small letter, a number and a symbol, checked in the browser and on the server, matching the Firebase password policy.
- "Forgot password?" on the sign in page sends a Firebase reset email, only to admin emails. It answers the same for any email, so nobody can test which emails are admins.
- Five wrong tries locks that email for 15 minutes (kept in the database), plus 10 tries per 15 minutes per connection. Firebase adds its own limits on top.
- A good sign in gives an 8-hour JWT (HS256, with issuer, audience, expiry and a unique id) in an `httpOnly`, `Secure`, `SameSite=Strict` cookie. Page scripts can't read it.
- Every `/admin` page and `/api/admin` route is checked twice: in `middleware.ts`, and again on the server before any data is read.
- To sign everyone out at once, raise `SESSION_VERSION` by 1.

**Image uploads (admin only)**
- JPG, PNG or WebP, 5 MB at most, checked in the browser and on the server. The server checks the file's first bytes, not its name.
- Files get random names and go to Firebase Storage under `blog/`. Links use a download token; the Storage rules block all direct browser access.

**Forms (booking, health check, analytics, admin)**
- Every form is checked in the browser for quick feedback, and again on the server with the same rules (`lib/validation.ts`). The server check is the one that counts.
- Text is trimmed, capped in length and stripped of control and direction-changing characters. Names accept letters only. Phone numbers must be real Ghana mobile numbers. Topics, statuses and stages must be one of the allowed values. Unknown fields are thrown away.
- Request bodies are capped (32 KB for forms, 4 KB for analytics) and must be JSON.
- **CSRF**: every POST, PUT, PATCH and DELETE must come from your own domain and carry the token from the `se_csrf` cookie in an `x-se-csrf` header.
- **Bots**: the booking form has a hidden honeypot field and a minimum fill time of 3 seconds. Bots get an "ok" and nothing is saved.
- **Rate limits** per connection: 5 bookings an hour, 90 analytics events and 120 calendar lookups a minute, 40 image uploads an hour.
- **Double bookings**: each time slot is a database document that can only be created once. Times are checked against your real call hours on the server.

**Content and pages**
- Blog posts are Markdown, turned into HTML on the server and cleaned with an allowlist: no scripts, no inline styles, `https` images only, and outside links get `rel="noopener noreferrer nofollow"`.
- A Content-Security-Policy with a fresh nonce on every request means only your own scripts can run. Schema blocks are data, not scripts, so the policy allows them. Other headers: HSTS, `X-Frame-Options: DENY`, `nosniff`, a strict referrer policy and a Permissions-Policy.
- CSV exports prefix cells that start with `=`, `+`, `-` or `@`, so spreadsheets can't run them as formulas.
- Errors never show stack traces or database details to visitors.

**Analytics and privacy**
- First-party analytics in **Admin → Analytics**: pageviews, unique visitors, sources, places, devices, button clicks, health check results, time on page, scroll depth and live activity.
- No Google Analytics, no tracking cookies, and no IP addresses, names or phone numbers are stored.
- A random browser id is hashed with a secret salt per day to count unique visitors. Known bots are ignored.

## 6. Where to change things

| What | Where |
|---|---|
| Business name, phone, address, social links for Google | `lib/site.ts` |
| Header, menu and footer links | `scripts/menus.py`, then `python3 scripts/menus.py` |
| Call hours | `lib/slots.ts` **and** the `HOURS` line in `public/js/home.js` and `public/js/services.js` |
| Validation rules | `lib/validation.ts` |
| Page text and layout | `content/home.ts`, `content/services.ts` (markup), `styles/*.css` |
| Page titles and descriptions for Google | each `page.tsx` under `app/(site)` |
| Service packages and prices | `public/js/services.js` **and** the price ranges in `app/(site)/services/[slug]/page.tsx` |
| Home pricing | the pricing section in `content/home.ts` **and** `offerCatalogSchema` in `lib/seo.ts` |
| Portfolio images | `public/img/work/` |
| SMS alerts | `lib/sms.ts` (Arkesel). Set `SMS_API_KEY` once your sender ID is approved. |
| Free tools | `later/tools/README.md` explains how to switch them on |

## 7. Before launch: check these

- Prices, package contents and "worth it" values are estimates from the design stage, including the new SMS and email packages (GH₵600, GH₵1,200 and GH₵2,000 a month). Confirm them in `public/js/services.js`.
- The Search Console numbers on the website page come from your screenshots (December 2026). Update them as they change.
- The Scout FX and LUDA phone screenshots were trimmed because parts hadn't loaded. Swap in full captures in `public/img/work/`.
- Add your social media links (section 4, step 4).
- Have a lawyer read your privacy notice before launch, since the site stores booking details.

## 8. Commands

| Command | Does |
|---|---|
| `npm run dev` | Local site with hot reload |
| `npm run build && npm start` | Production build (what Hostinger runs) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | Lint |
| `npm run secret` | Generates a JWT secret |
| `npm run hash-password` | Makes a local admin password hash |
