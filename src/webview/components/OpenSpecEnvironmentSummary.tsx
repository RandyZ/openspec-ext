import React from 'react';
import { t } from '../../i18n';
import type { OpenSpecScopeView } from '../types/messages';
import { buildSkillsEnvironmentLabel } from '../utils/skillsEnvironmentLabel';

export interface OpenSpecEnvironmentSummaryProps {
  scope?: Pick<
    OpenSpecScopeView,
    | 'cliVersion'
    | 'cliVersionSupported'
    | 'workflowProfile'
    | 'skillsScope'
    | 'skillsSyncState'
    | 'skillsSyncDetail'
  >;
}

export const OpenSpecEnvironmentSummary: React.FC<OpenSpecEnvironmentSummaryProps> = ({ scope }) => {
  if (!scope?.cliVersion) return null;
  const skills = buildSkillsEnvironmentLabel({
    skillsScope: scope.skillsScope,
    skillsSyncState: scope.skillsSyncState,
    skillsSyncDetail: scope.skillsSyncDetail,
  });
  const versionLabel = scope.cliVersionSupported === false
    ? `${scope.cliVersion}!`
    : scope.cliVersion;
  const versionTitle = scope.cliVersionSupported === false
    ? `${scope.cliVersion} (unsupported)`
    : scope.cliVersion;
  const summaryTitle = t('workflow.environmentSummary', {
    version: versionTitle,
    profile: scope.workflowProfile ?? 'unknown',
    skillsLabel: skills.title ?? skills.label,
  });
  return (
    <div
      className="text-[11px] mt-1"
      style={{ color: 'var(--vscode-descriptionForeground)' }}
      title={summaryTitle}
    >
      {t('workflow.environmentSummary', {
        version: versionLabel,
        profile: scope.workflowProfile ?? 'unknown',
        skillsLabel: skills.label,
      })}
    </div>
  );
};