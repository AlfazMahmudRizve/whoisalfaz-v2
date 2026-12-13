/**
 * lib/audit/robots.ts — robots.txt group parser with longest-match rule
 * evaluation (RFC 9309): the most specific group for a crawler wins over
 * the "*" group; within a group the longest matching rule wins, and
 * Allow wins ties.
 */

export interface RobotsGroup {
  agents: string[]; // lower-cased user-agent tokens
  rules: { type: 'allow' | 'disallow'; path: string }[];
}

export interface ParsedRobots {
  groups: RobotsGroup[];
  sitemaps: string[];
}

export function parseRobots(text: string): ParsedRobots {
  const groups: RobotsGroup[] = [];
  const sitemaps: string[] = [];
  let current: RobotsGroup | null = null;
  let currentHasRules = false;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const field = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (field === 'user-agent') {
      if (!current || currentHasRules) {
        current = { agents: [], rules: [] };
        groups.push(current);
        currentHasRules = false;
      }
      current.agents.push(value.toLowerCase());
    } else if ((field === 'allow' || field === 'disallow') && current) {
      current.rules.push({ type: field, path: value });
      currentHasRules = true;
    } else if (field === 'sitemap' && value) {
      sitemaps.push(value);
    }
  }
  return { groups, sitemaps };
}

function ruleMatches(rulePath: string, path: string): boolean {
  if (rulePath === '') return false; // empty Disallow = allow all
  // Convert robots pattern (* wildcard, $ end anchor) to regex.
  let pattern = '';
  for (let i = 0; i < rulePath.length; i++) {
    const ch = rulePath[i];
    if (ch === '*') pattern += '.*';
    else if (ch === '$' && i === rulePath.length - 1) pattern += '$';
    else pattern += ch.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  try {
    return new RegExp(`^${pattern}`).test(path);
  } catch {
    return path.startsWith(rulePath);
  }
}

/**
 * Is `path` (path + optional query) allowed for `crawler`?
 * Specific group beats "*"; longest matching rule wins; Allow wins ties.
 * No matching rule = allowed.
 */
export function isPathAllowed(robots: ParsedRobots, crawler: string, path: string): boolean {
  const token = crawler.toLowerCase();
  const specific = robots.groups.filter((g) => g.agents.includes(token));
  const groups = specific.length
    ? specific
    : robots.groups.filter((g) => g.agents.includes('*'));
  if (!groups.length) return true;

  let best: { type: 'allow' | 'disallow'; length: number } | null = null;
  for (const group of groups) {
    for (const rule of group.rules) {
      if (!ruleMatches(rule.path, path)) continue;
      const length = rule.path.length;
      if (
        !best ||
        length > best.length ||
        (length === best.length && rule.type === 'allow')
      ) {
        best = { type: rule.type, length };
      }
    }
  }
  return best ? best.type === 'allow' : true;
}

/** Does any group exist that names this crawler specifically? */
export function hasSpecificGroup(robots: ParsedRobots, crawler: string): boolean {
  return robots.groups.some((g) => g.agents.includes(crawler.toLowerCase()));
}
