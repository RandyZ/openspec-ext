import React from 'react';
import { t } from '../../i18n';
import {
  formatLifecyclePreview,
  type LifecycleConfiguredAction,
} from '../../shared/openspecLifecycle';

export interface WorkflowLifecycleBannerProps {
  lifecycleError?: string;
  lifecyclePreviews?: Partial<
    Record<'propose' | 'apply' | 'verify' | 'archive', readonly LifecycleConfiguredAction[]>
  >;
  /** Full hook list from a single lifecycle query (preferred for project dashboard). */
  configuredHooks?: readonly LifecycleConfiguredAction[];
  /** When set, only show previews relevant to this workflow action. */
  actionFilter?: 'propose' | 'apply' | 'verify' | 'archive';
  compact?: boolean;
}

export const WorkflowLifecycleBanner: React.FC<WorkflowLifecycleBannerProps> = ({
  lifecycleError,
  lifecyclePreviews,
  configuredHooks,
  actionFilter,
  compact = false,
}) => {
  if (lifecycleError?.trim()) {
    return (
      <div
        role="alert"
        className={compact ? 'text-xs px-3 py-2 rounded' : 'text-xs px-4 py-3 rounded'}
        style={{
          color: 'var(--vscode-errorForeground)',
          background: 'var(--vscode-inputValidation-errorBackground)',
          border: '1px solid var(--vscode-inputValidation-errorBorder)',
        }}
      >
        {t('workflow.lifecycleConfigInvalid', { reason: lifecycleError.trim() })}
      </div>
    );
  }

  const keys = actionFilter
    ? [actionFilter]
    : (['propose', 'apply', 'verify', 'archive'] as const);
  const hooks = configuredHooks?.length
    ? configuredHooks
    : keys.flatMap((key) => lifecyclePreviews?.[key] ?? []);
  if (hooks.length === 0) return null;

  const preview = formatLifecyclePreview(hooks);
  return (
    <div
      role="note"
      className={compact ? 'text-xs px-3 py-2 rounded' : 'text-xs px-4 py-3 rounded'}
      style={{
        color: 'var(--vscode-foreground)',
        background: 'var(--vscode-textBlockQuote-background)',
        border: '1px solid var(--vscode-panel-border)',
      }}
    >
      {t('workflow.lifecycleAgentNotice', { hooks: preview })}
    </div>
  );
};