/**
 * The health check's scoring, kept on the server so a report can't be faked from the browser.
 * Keep in step with LEVELS in public/js/health.js (same order of questions and answers).
 * Each question: [area, points for each answer A, B, C, D].
 */
export const HEALTH_AREAS: Record<string, string> = {
  review: 'Checking your numbers', followup: 'Following up', keep: 'Keeping customers',
  reply: 'Replying fast', found: 'Being found online', buy: 'Easy to buy', growth: 'Untapped channels',
};
export const HEALTH_QS: Record<string, [area: string, points: number[]]> = {
  '0-0': ['review', [3, 2, 1, 0]],
  '0-1': ['review', [3, 2, 1, 0]],
  '0-2': ['followup', [3, 2, 1, 0]],
  '1-0': ['keep', [3, 1, 0]],
  '1-1': ['reply', [3, 1, 0]],
  '1-2': ['reply', [3, 1, 0]],
  '1-3': ['found', [3, 2, 1, 0]],
  '1-4': ['found', [3, 1, 0]],
  '1-5': ['buy', [3, 2, 0]],
  '1-6': ['growth', [3, 2, 0]],
};
export const HEALTH_PLAN = {
  goal: ['More new customers', 'More repeat sales', 'To look more professional', 'To launch something new'],
  budget: ['Under GH₵1,800', 'GH₵1,800 to 3,200', 'GH₵3,200 to 5,500', 'Over GH₵5,500'],
  when: ['This week', 'This month', 'In the next 3 months', 'Just exploring'],
} as const;

/** Score out of 100, each area's score, and the weakest areas first (growth is an opportunity, not a leak). */
export function scoreHealth(answers: Record<string, number>) {
  let got = 0;
  const areas: Record<string, { got: number; max: number }> = {};
  for (const [k, i] of Object.entries(answers)) {
    const q = HEALTH_QS[k];
    if (!q || i < 0 || i >= q[1].length) continue;
    const v = q[1][i];
    got += v;
    const a = (areas[q[0]] ||= { got: 0, max: 0 });
    a.got += v; a.max += 3;
  }
  const pct = (g: number, m: number) => (m ? Math.round((g / m) * 100) : 0);
  // the overall score always counts every question: unanswered ones score 0 (same as public/js/health.js)
  const all = Object.keys(HEALTH_QS).length * 3;
  const byArea = Object.entries(areas).map(([k, a]) => ({ area: HEALTH_AREAS[k], key: k, pct: pct(a.got, a.max) })).sort((x, y) => x.pct - y.pct);
  const leaks = byArea.filter((a) => a.pct < 67 && a.key !== 'growth');
  return { score: pct(got, all), answered: Object.keys(answers).filter((k) => HEALTH_QS[k]).length, byArea, leaks };
}
