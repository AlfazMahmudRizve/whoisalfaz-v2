'use client';

import CategoryBars from './CategoryBars';
import VerdictPanel from './VerdictPanel';
import { hostOf, weightLabel } from './presentation';
import type { AuditResult } from './types';

/**
 * Side-by-side compare. Loaded lazily by the orchestrator — most runs are
 * single-site, so this code should not sit in the first bundle.
 * Honesty rules: no overall delta claim when the two scores were
 * renormalised over different measured category sets, and no overall
 * delta unless BOTH performance scores come from PageSpeed — the
 * overall score includes Performance, so differing performance
 * sources (PageSpeed vs server-response vs not measured) make the
 * two overall numbers non-comparable. Speed language likewise only
 * when both sides are PageSpeed lab data.
 */
export default function CompareView({
  result,
  rival,
}: {
  result: AuditResult;
  rival: AuditResult;
}) {
  const delta = result.score - rival.score;
  const rivalById = new Map(rival.categories.map((c) => [c.id, c]));

  const measuredIds = (r: AuditResult) =>
    r.categories.filter((c) => c.score !== null).map((c) => c.id);
  const mineMeasured = measuredIds(result);
  const theirsMeasured = measuredIds(rival);
  const sameMeasuredSet =
    mineMeasured.length === theirsMeasured.length &&
    mineMeasured.every((id) => theirsMeasured.includes(id));
  const notMeasuredLabels = (r: AuditResult) =>
    r.categories.filter((c) => c.score === null).map((c) => c.label);
  const excluded = notMeasuredLabels(result);

  const bothPageSpeed =
    result.performanceSource === 'pagespeed' && rival.performanceSource === 'pagespeed';

  // Performance only enters the beat lists when both sides are PageSpeed
  // lab scores; server-response vs PageSpeed is apples to oranges.
  const comparable = (categoryId: string) =>
    categoryId !== 'performance' || bothPageSpeed;

  const whereTheyBeatYou = result.categories.filter((category) => {
    const theirs = rivalById.get(category.id);
    return (
      comparable(category.id) &&
      category.score !== null &&
      theirs !== undefined &&
      theirs.score !== null &&
      theirs.score > category.score
    );
  });
  const whereYouBeatThem = result.categories.filter((category) => {
    const theirs = rivalById.get(category.id);
    return (
      comparable(category.id) &&
      category.score !== null &&
      theirs !== undefined &&
      theirs.score !== null &&
      category.score > theirs.score
    );
  });

  return (
    <section aria-label="Comparison" className="space-y-8">
      <div>
        <h3 className="text-lg font-bold text-[var(--audit-text)]">
          {hostOf(result.finalUrl || result.url)} vs{' '}
          {hostOf(rival.finalUrl || rival.url)}
        </h3>
        {sameMeasuredSet && bothPageSpeed ? (
          <p className="mt-1 text-sm text-[var(--audit-muted)]">
            {delta === 0
              ? `Level overall — both scored ${result.score}/100.`
              : delta > 0
                ? `You are ahead overall by ${delta} points (${result.score} vs ${rival.score}).`
                : `They are ahead overall by ${Math.abs(delta)} points (${rival.score} vs ${result.score}).`}
            {excluded.length > 0
              ? ` Both scores exclude ${excluded.join(', ')} (not measured this run) and are renormalised over the remaining categories.`
              : ''}
          </p>
        ) : sameMeasuredSet ? (
          <p className="mt-1 text-sm text-[var(--audit-muted)]">
            No overall winner is claimed: Performance was not measured with
            PageSpeed for both sites (you: {result.performanceSource}; them:{' '}
            {rival.performanceSource}), and Performance feeds the overall
            score, so the overall numbers ({result.score} vs {rival.score})
            are not directly comparable. The category rows below compare
            only what was measured the same way for both.
          </p>
        ) : (
          <p className="mt-1 text-sm text-[var(--audit-muted)]">
            No overall winner is claimed: the two scores were renormalised
            over different measured category sets (you: {mineMeasured.length}{' '}
            of {result.categories.length} categories measured; them:{' '}
            {theirsMeasured.length} of {rival.categories.length}), so the
            overall numbers ({result.score} vs {rival.score}) are not
            directly comparable. The category rows below compare only what
            was measured for both.
          </p>
        )}
        {!bothPageSpeed ? (
          <p className="mt-1 text-sm text-[var(--audit-muted)]">
            Performance is not compared for speed: that needs PageSpeed lab
            data for both sites, and this run does not have it for both.
          </p>
        ) : null}
      </div>

      <div className="grid gap-8 @lg:grid-cols-2">
        <div className="space-y-6">
          <VerdictPanel result={result} showDiscuss={false} />
          <CategoryBars categories={result.categories} />
        </div>
        <div className="space-y-6">
          <VerdictPanel result={rival} showDiscuss={false} />
          <CategoryBars categories={rival.categories} />
        </div>
      </div>

      <div className="grid gap-6 @md:grid-cols-2">
        <div>
          <h4 className="font-bold text-[var(--audit-text)]">Where they beat you</h4>
          {whereTheyBeatYou.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--audit-muted)]">
              Nowhere in the categories measured for both sites.
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-sm text-[var(--audit-muted)]">
              {whereTheyBeatYou.map((category) => {
                const theirs = rivalById.get(category.id);
                const weight = weightLabel(category.weight);
                return (
                  <li key={category.id}>
                    <span className="font-semibold text-[var(--audit-text)]">
                      {category.label}
                    </span>{' '}
                    — them {theirs?.score}/100, you {category.score}/100
                    {weight ? ` (${weight})` : ''}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div>
          <h4 className="font-bold text-[var(--audit-text)]">Where you beat them</h4>
          {whereYouBeatThem.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--audit-muted)]">
              Nowhere in the categories measured for both sites.
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-sm text-[var(--audit-muted)]">
              {whereYouBeatThem.map((category) => {
                const theirs = rivalById.get(category.id);
                return (
                  <li key={category.id}>
                    <span className="font-semibold text-[var(--audit-text)]">
                      {category.label}
                    </span>{' '}
                    — you {category.score}/100, them {theirs?.score}/100
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
