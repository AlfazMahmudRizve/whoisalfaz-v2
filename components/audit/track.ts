/** Guarded GA event helper — no-ops when gtag is absent or blocked. */
export function trackAudit(
  event: string,
  params: Record<string, string | number | boolean> = {},
): void {
  try {
    if (typeof window === 'undefined') return;
    const gtag = (window as unknown as { gtag?: unknown }).gtag;
    if (typeof gtag === 'function') {
      (gtag as (cmd: string, name: string, p: object) => void)(
        'event',
        event,
        { event_category: 'Audit Tool', ...params },
      );
    }
  } catch {
    // Analytics must never break the tool.
  }
}
