import React from 'react';
import { t } from '../../i18n';
import type { OpenSpecScopeView } from '../types/messages';

export interface OpenSpecEnvironmentSummaryProps {
  scope?: Pick<
    OpenSpecScopeView,
    'cliVersion' | 'cliVersionSupported' | 'workflowProfile' | 'skillsScope'
  >;
}

export const OpenSpecEnvironmentSummary: React.FC<OpenSpecEnvironmentSummaryProps> = ({ scope }) => {
  if (!scope?.cliVersion) return null;
  return (
    <div
      className="text-[11px] mt-1"
      style={{ color: 'var(--vscode-descriptionForeground)' }}
      title={t('workflow.environmentSummary', {
        version: scope.cliVersionSupported === false
          ? `${scope.cliVersion} (unsupported)`
          : scope.cliVersion,
        profile: scope.workflowProfile ?? 'unknown',
        skillsScope: scope.skillsScope ?? 'unknown',
      })}
    >
      {t('workflow.environmentSummary', {
        version: scope.cliVersionSupported === false
          ? `${scope.cliVersion}!`
          : scope.cliVersion,
        profile: scope.workflowProfile ?? 'unknown',
        skillsScope: scope.skillsScope ?? 'unknown',
      })}
    </div>
  );
};