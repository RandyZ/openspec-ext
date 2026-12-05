/** Product-certified minimum OpenSpec CLI (skills-only 2.3.0 fusion). */
export const MINIMUM_OPENSPEC_VERSION = '2.3.0';

export const RECOMMENDED_UPGRADE_HINT = 'Upgrade to OpenSpec CLI 2.3.0+, then run `openspec update` outside any project to refresh global skills.';

export function compareSemver(actual: string, minimum: string): number {
  const parse = (value: string) => value.match(/\d+(?:\.\d+){0,2}/)?.[0]
    .split('.')
    .map((part) => Number(part)) ?? [0];
  const a = parse(actual);
  const b = parse(minimum);
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av !== bv) return av > bv ? 1 : -1;
  }
  return 0;
}

export function isOpenSpecVersionSupported(version: string): boolean {
  const trimmed = version.trim();
  if (!trimmed || trimmed.toLowerCase() === 'unknown') {
    return false;
  }
  return compareSemver(trimmed, MINIMUM_OPENSPEC_VERSION) >= 0;
}