import { z } from 'zod';
import { GH_PHONE, normalisePhone } from './phone';

/**
 * Every rule lives here and is used twice: in the admin forms for quick feedback,
 * and in the API routes as the real check. Strings are trimmed, capped and stripped of control characters.
 */
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩]/g;
const clean = (max: number) =>
  z.string().transform((s) => s.replace(CONTROL, '').replace(/\s+/g, ' ').trim()).pipe(z.string().max(max, `Keep this under ${max} characters.`));
const cleanText = (max: number) =>
  z.string().transform((s) => s.replace(CONTROL, '').trim()).pipe(z.string().max(max, `Keep this under ${max} characters.`));

export const TOPICS = ['Not sure yet', 'Social media', 'Ads', 'SEO', 'Branding', 'Website design', 'SMS and email'] as const;

export const phoneSchema = z
  .string()
  .max(20)
  .transform(normalisePhone)
  .refine((v) => GH_PHONE.test(v), 'Enter a Ghana number with 10 digits, like 024 123 4567.');

// ---------------- public forms ----------------
export const bookingSchema = z.object({
  name: clean(80).pipe(z.string().min(2, 'Enter your name so we know who to ask for.').regex(/^[\p{L}\p{M}' .-]+$/u, 'Use letters only in your name.')),
  phone: phoneSchema,
  business: clean(80).pipe(z.string().min(2, 'Enter your business name.')),
  topic: z.enum(TOPICS).catch('Not sure yet'),
  startsAt: z.string().max(40).datetime({ message: 'Pick a time from the calendar.' }),
  website: z.string().max(200).optional().default(''), // honeypot: people never fill this
  startedAt: z.number().int().positive().optional(), // when the form appeared, to catch instant bot submits
  health: z
    .object({ score: z.number().int().min(0).max(100), firstLeak: clean(40) })
    .nullable()
    .optional(),
});
export type BookingInput = z.infer<typeof bookingSchema>;

/** "Send my plan" at the end of the health check. Answers are answer numbers only; the server scores them. */
export const healthReportSchema = z.object({
  name: clean(80).pipe(z.string().min(2, 'Enter your name.').regex(/^[\p{L}\p{M}' .-]+$/u, 'Use letters only in your name.')),
  business: clean(80).optional().default(''),
  phone: phoneSchema,
  answers: z
    .record(z.string().regex(/^[01]-[0-6]$/), z.number().int().min(0).max(3))
    .refine((a) => Object.keys(a).length >= 3 && Object.keys(a).length <= 10, 'Answer the questions first.'),
  plan: z.object({ goal: z.number().int().min(0).max(3), budget: z.number().int().min(0).max(3), when: z.number().int().min(0).max(3) }).partial().optional().default({}),
  website: z.string().max(200).optional().default(''), // honeypot
  startedAt: z.number().int().positive().optional(),
});
export type HealthReportInput = z.infer<typeof healthReportSchema>;

/** Free tools that ask for contact details before sending something on WhatsApp. */
export const LEAD_TOOLS = ['content-ideas'] as const;
export const toolLeadSchema = z.object({
  name: clean(80).pipe(z.string().min(2, 'Enter your name.').regex(/^[\p{L}\p{M}' .-]+$/u, 'Use letters only in your name.')),
  phone: phoneSchema,
  consent: z.literal(true, { error: 'Tick the box so we can send it to you.' }),
  tool: z.enum(LEAD_TOOLS),
  details: z
    .object({ industry: clean(40), city: clean(40), goal: clean(40), posts: clean(40) })
    .partial()
    .optional()
    .default({}),
  website: z.string().max(200).optional().default(''), // honeypot
  startedAt: z.number().int().positive().optional(),
});
export type ToolLeadInput = z.infer<typeof toolLeadSchema>;

export const trackSchema = z.object({
  t: z.enum(['pv', 'leave', 'cta', 'health', 'tool']),
  path: z.string().max(120).regex(/^\/[A-Za-z0-9\-/_#.]*$/, 'bad path'),
  ref: z.string().max(200).optional().default(''),
  vid: z.string().regex(/^([a-f0-9]{32})?$/).optional().default(''),
  utm: z.object({ source: clean(40).optional().default(''), campaign: clean(60).optional().default('') }).optional(),
  ms: z.number().int().min(0).max(3_600_000).optional(),
  scroll: z.number().min(0).max(1).optional(),
  label: clean(60).optional(),
  score: z.number().int().min(0).max(100).optional(),
  tool: z.string().max(40).regex(/^[a-z0-9-]*$/).optional(),
  tz: z.string().max(40).regex(/^[A-Za-z_]+(\/[A-Za-z0-9_+-]+){0,2}$/).optional(), // browser time zone, for the country when the host gives none
});
export type TrackInput = z.infer<typeof trackSchema>;

export const slotsQuery = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD.') });

// ---------------- admin ----------------
/** Same rules as Firebase → Authentication → Password policy: 8+ characters with upper, lower, number and symbol. */
export const passwordRule = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(128, 'Use 128 characters or fewer.')
  .regex(/[A-Z]/, 'Add a capital letter.')
  .regex(/[a-z]/, 'Add a small letter.')
  .regex(/[0-9]/, 'Add a number.')
  .regex(/[^A-Za-z0-9]/, 'Add a symbol, like ! or #.');

export const TEAM_ROLES = ['admin', 'owner'] as const;
export const teamAddSchema = z.object({
  name: clean(60).pipe(z.string().min(2, 'Enter their name.').regex(/^[\p{L}\p{M}' .-]+$/u, 'Use letters only in the name.')),
  email: z.string().max(120).email('Enter a valid email.').transform((s) => s.toLowerCase().trim()),
  role: z.enum(TEAM_ROLES).default('admin'),
});
export const teamUpdateSchema = z
  .object({ role: z.enum(TEAM_ROLES).optional(), status: z.enum(['active', 'disabled']).optional(), resend: z.literal(true).optional() })
  .refine((v) => v.role || v.status || v.resend, 'Nothing to change.');
export const passwordChangeSchema = z
  .object({ current: z.string().min(1, 'Enter your current password.').max(200), next: passwordRule, confirm: z.string().max(200) })
  .refine((v) => v.next === v.confirm, { message: 'The new passwords don\'t match.', path: ['confirm'] })
  .refine((v) => v.next !== v.current, { message: 'Pick a password you haven\'t used here.', path: ['next'] });

export const loginSchema = z.object({
  email: z.string().max(120).email('Enter a valid email.').transform((s) => s.toLowerCase().trim()),
  password: z.string().min(1, 'Enter your password.').max(200),
});

export const BOOKING_STATUS = ['booked', 'done', 'no-show', 'cancelled'] as const;
export const bookingUpdateSchema = z.object({
  status: z.enum(BOOKING_STATUS).optional(),
  note: cleanText(2000).optional(),
});

export const blockSchema = z.object({
  startsAt: z.string().datetime(),
  blocked: z.boolean(),
});

export const LEAD_STAGES = ['new', 'contacted', 'call-done', 'proposal', 'won', 'lost'] as const;
export const leadUpdateSchema = z.object({
  stage: z.enum(LEAD_STAGES).optional(),
  note: cleanText(2000).optional(),
  value: z.number().min(0).max(10_000_000).optional(),
});

export const POST_STATUS = ['draft', 'published', 'scheduled'] as const;
export const POST_VISIBILITY = ['public', 'private'] as const;
export const SCHEMA_TYPES = ['BlogPosting', 'Article', 'NewsArticle', 'None'] as const;
const httpsUrl = z
  .string()
  .max(500)
  .refine((u) => u === '' || /^https:\/\/[^\s<>"']+$/i.test(u) || /^\/img\/[A-Za-z0-9/_.-]+$/.test(u), 'Use an https:// link.');
const slugRule = z.string().max(90).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug: lowercase letters, numbers and dashes only.');

/** A blog post from the WordPress-style editor. Drafts can be rough; publishing needs the basics. */
export const postSchema = z
  .object({
    title: clean(160).pipe(z.string().min(1, 'Add a title.')),
    slug: slugRule,
    content: z.string().max(400_000, 'The post is too long.'), // HTML from the visual editor; cleaned on the server
    excerpt: clean(200).default(''), // meta description
    categoryId: z.string().max(90).regex(/^[a-z0-9-]*$/).default(''),
    tags: z.array(clean(40).pipe(z.string().min(1))).max(20, 'Use 20 tags or fewer.').default([]),
    cover: httpsUrl.default(''),
    coverAlt: clean(160).default(''),
    coverCaption: clean(200).default(''),
    status: z.enum(POST_STATUS),
    visibility: z.enum(POST_VISIBILITY).default('public'),
    publishAt: z.string().datetime({ offset: true }).nullable().optional(), // a past date backdates, a future one schedules
    lockModified: z.boolean().default(false),
    seo: z
      .object({
        title: clean(120).default(''),
        focusKeyword: clean(120).default(''),
        pillar: z.boolean().default(false),
        noindex: z.boolean().default(false),
        nofollow: z.boolean().default(false),
        canonical: httpsUrl.default(''),
        schema: z.enum(SCHEMA_TYPES).default('BlogPosting'),
        ogTitle: clean(120).default(''),
        ogDescription: clean(200).default(''),
        ogImage: httpsUrl.default(''),
        score: z.number().int().min(0).max(100).default(0),
      })
      .prefault({}),
  })
  .refine((p) => p.status !== 'scheduled' || (!!p.publishAt && Date.parse(p.publishAt) > Date.now()), { message: 'Pick a future date and time to schedule it.', path: ['publishAt'] })
  .refine((p) => p.status === 'draft' || p.title.length >= 8, { message: 'Give the post a headline (aim for about 85 characters).', path: ['title'] })
  .refine((p) => p.status === 'draft' || p.excerpt.length >= 50, { message: 'Write a meta description of at least 50 characters (SEO box → Edit snippet).', path: ['excerpt'] })
  .refine((p) => p.status === 'draft' || !!p.categoryId, { message: 'Pick a category.', path: ['categoryId'] })
  .refine((p) => p.status === 'draft' || p.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length >= 200, { message: 'The post needs at least 200 characters before it can go live.', path: ['content'] });
export type PostInput = z.infer<typeof postSchema>;

export const categorySchema = z.object({
  name: clean(60).pipe(z.string().min(2, 'Name the category.')),
  slug: slugRule.optional(),
});

export const rangeQuery = z.object({ days: z.coerce.number().int().refine((n) => [1, 7, 30, 90].includes(n)).default(7) });
