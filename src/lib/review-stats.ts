/** What the landing page says about a set of reviews: how many, the average, the share at 4 or 5 stars. */
export type ReviewSummary = { count: number; average: number | null; satisfiedShare: number };

/** The figures of the reviews shown, so the headline, the score and the cards always agree. */
export function summarizeRatings(ratings: readonly number[]): ReviewSummary {
  if (ratings.length === 0) return { count: 0, average: null, satisfiedShare: 0 };
  const sum = ratings.reduce((total, r) => total + r, 0);
  const satisfied = ratings.filter((r) => r >= 4).length;
  return { count: ratings.length, average: sum / ratings.length, satisfiedShare: satisfied / ratings.length };
}
