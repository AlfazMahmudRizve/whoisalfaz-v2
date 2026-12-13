'use client';

import {
  BAND_BAR_CLASS,
  CATEGORY_DESCRIPTORS,
  CATEGORY_ICONS,
  scoreBand,
  weightLabel,
} from './presentation';
import type { CategoryResult } from './types';

function CategoryBar({ category }: { category: CategoryResult }) {
  const Icon = CATEGORY_ICONS[category.id];
  const notChecked = category.status === 'not-checked' || category.score === null;
  const band = scoreBand(category.score);
  const descriptor =
    category.descriptor ?? CATEGORY_DESCRIPTORS[category.id];
  const weight = weightLabel(category.weight);

  return (
    <div className={notChecked ? 'opacity-70' : undefined}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 font-semibold text-[var(--audit-text)]">
          {Icon ? (
            <Icon size={16} className="shrink-0 text-[var(--audit-accent)]" aria-hidden />
          ) : null}
          <span className="truncate">{category.label}</span>
          {weight ? (
            <span className="shrink-0 text-xs font-normal text-[var(--audit-muted)]">
              {weight}
            </span>
          ) : null}
        </p>
        {notChecked ? (
          <span className="shrink-0 text-sm font-medium text-[var(--audit-muted)]">
            not measured this run
          </span>
        ) : (
          <span className="shrink-0 font-bold tabular-nums text-[var(--audit-text)]">
            {category.score}
            <span className="text-xs font-normal text-[var(--audit-muted)]">/100</span>
          </span>
        )}
      </div>
      {descriptor ? (
        <p className="mt-0.5 text-sm text-[var(--audit-muted)]">{descriptor}</p>
      ) : null}
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--audit-track)]"
        role="img"
        aria-label={
          notChecked
            ? `${category.label}: not measured this run`
            : `${category.label}: ${category.score} out of 100`
        }
      >
        {!notChecked && category.score !== null ? (
          <div
            className={`audit-bar-fill h-full rounded-full ${BAND_BAR_CLASS[band]}`}
            style={{ width: `${Math.max(0, Math.min(100, category.score))}%` }}
          />
        ) : null}
      </div>
      {category.summary ? (
        <p className="mt-1.5 text-sm text-[var(--audit-muted)]">{category.summary}</p>
      ) : null}
    </div>
  );
}

export default function CategoryBars({
  categories,
}: {
  categories: CategoryResult[];
}) {
  return (
    <div className="grid gap-x-8 gap-y-5 @lg:grid-cols-2">
      {categories.map((category) => (
        <CategoryBar key={`${category.id}:${category.label}`} category={category} />
      ))}
    </div>
  );
}
