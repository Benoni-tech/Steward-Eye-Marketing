# Free tools (finished, waiting to launch)

The six tools are built and tested. They're kept here, outside the app, so the main site can launch first.
Until then, `/tools` and `/tools/<tool>` show "coming soon" pages (`components/ComingSoon.tsx`).

## Switching them on

1. Delete the coming soon pages: `app/(site)/tools/page.tsx` and `app/(site)/tools/[slug]/page.tsx`.
2. Move the files back:

   | From `later/tools/` | To |
   |---|---|
   | `app-tools/*` | `app/(site)/tools/` |
   | `api-leads/route.ts` | `app/api/leads/route.ts` |
   | `public-js/tools.js` | `public/js/tools.js` |
   | `content/tools.ts` | `content/tools.ts` |
   | `styles/tools.css` | `styles/tools.css` |
   | `public-img-tools/` | `public/img/tools/` |

3. In `scripts/menus.py`, remove the line that adds `class="soon"` to the footer tool links, run `python3 scripts/menus.py`, and the "Coming soon" words disappear.
4. `npm run build`, push to GitHub, and Hostinger redeploys.

The content ideas form saves leads through `/api/leads` (validation is already in `lib/validation.ts`, `toolLeadSchema`).
`tools_port.py` rebuilds `content/tools.ts`, `styles/tools.css` and `public/js/tools.js` from the approved design file if the design changes.
