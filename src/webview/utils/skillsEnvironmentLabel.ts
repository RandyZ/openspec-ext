import { t } from '../../i18n';
import type { SkillsScopeKind, SkillsSyncState } from '../../shared/skillsReadiness';

function scopeLabel(scope: SkillsScopeKind): string {
  if (scope === 'project') return t('workflow.skills.scope.project');
  if (scope === 'global') return t('workflow.skills.scope.global');
  return t('workflow.skills.scope.unknown');
}

function syncLabel(syncState: SkillsSyncState): string {
  switch (syncState) {
    case 'ready':
      return t('workflow.skills.sync.ready');
    case 'stale':
      return t('workflow.skills.sync.stale');
    case 'missing':
      return t('workflow.skills.sync.missing');
    case 'skipped':
      return t('workflow.skills.sync.skipped');
    default:
      return t('workflow.skills.sync.unknown');
  }
}

export function buildSkillsEnvironmentLabel(input: {
  skillsScope?: SkillsScopeKind;
  skillsSyncState?: SkillsSyncState;
  skillsSyncDetail?: string;
}): { label: string; title?: string } {
  const scope = input.skillsScope ?? 'unknown';
  const syncState = input.skillsSyncState ?? 'unknown';
  const label = `${scopeLabel(scope)} · ${syncLabel(syncState)}`;
  const titleParts: string[] = [label];
  if (scope === 'unknown') {
    titleParts.push(t('workflow.skills.scope.unknownHint'));
  }
  if (input.skillsSyncDetail?.trim()) {
    titleParts.push(input.skillsSyncDetail.trim());
  }
  if (syncState === 'stale' || syncState === 'missing') {
    titleParts.push(t('workflow.skills.recoverHint'));
  }
  return {
    label,
    title: titleParts.join('\n'),
  };
}