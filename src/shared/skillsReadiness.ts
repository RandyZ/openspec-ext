export type SkillsScopeKind = 'project' | 'global' | 'unknown';

/** Whether OpenSpec workflow skills appear installed/synced for the planning root. */
export type SkillsSyncState =
  | 'ready'
  | 'stale'
  | 'missing'
  | 'unknown'
  | 'skipped';

export interface SkillsReadinessView {
  scope: SkillsScopeKind;
  syncState: SkillsSyncState;
  /** English diagnostic for tooltip when syncState is unknown/skipped. */
  syncDetail?: string;
}

export interface SkillsUpdateDryRunChange {
  readonly path?: string;
  readonly action?: string;
  readonly tool?: string;
}

export function deriveSkillsSyncStateFromDryRun(
  changes: readonly SkillsUpdateDryRunChange[] | undefined,
): Pick<SkillsReadinessView, 'syncState' | 'syncDetail'> {
  if (!changes) {
    return {
      syncState: 'unknown',
      syncDetail: 'skills check did not return a change list',
    };
  }
  const openspec = changes.filter(
    (item) => item.tool === 'openspec' || String(item.path ?? '').includes('openspec'),
  );
  if (openspec.length === 0) {
    return { syncState: 'ready' };
  }
  const hasAdd = openspec.some((item) => item.action === 'add');
  if (hasAdd) {
    return { syncState: 'missing' };
  }
  return { syncState: 'stale' };
}