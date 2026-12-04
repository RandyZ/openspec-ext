import * as vscode from 'vscode';
import { t } from '../../i18n';
import {
  MINIMUM_OPENSPEC_VERSION,
  RECOMMENDED_UPGRADE_HINT,
  isOpenSpecVersionSupported,
} from '../../shared/openspecVersion';
import type { WorkflowAction } from '../../shared/workflowCommand';
import {
  canLaunchWorkflowActionForProfile,
  type OpenSpecWorkflowProfile,
} from '../../shared/workflowActionPolicy';
import type { LifecycleConfiguredAction } from '../../shared/openspecLifecycle';

const OPENSPEC_SKILL_INSTALL_HINT = 'Run `openspec update` after upgrading the CLI, or install missing skills with the OpenSpec CLI.';

export function formatLifecyclePreview(hooks: readonly LifecycleConfiguredAction[]): string {
  if (hooks.length === 0) return '';
  return hooks
    .map((hook) => {
      const title = hook.title?.trim() || hook.hook;
      const mode = hook.mode ? ` (${hook.mode})` : '';
      return `${title}${mode}`;
    })
    .join('; ');
}

export async function assertWorkflowLaunchAllowed(params: {
  action: WorkflowAction;
  cliVersion?: string;
  workflowProfile: OpenSpecWorkflowProfile;
  planningRootKnown: boolean;
  scopeRootInWorkspace: boolean;
  lifecyclePreview?: readonly LifecycleConfiguredAction[];
  lifecycleError?: string;
}): Promise<{ ok: true } | { ok: false; userMessage: string; logMessage: string }> {
  if (!params.scopeRootInWorkspace) {
    return {
      ok: false,
      userMessage: t('workflow.workspaceRootStale'),
      logMessage: 'Workflow launch blocked: scope root outside workspace',
    };
  }
  if (!params.planningRootKnown) {
    return {
      ok: false,
      userMessage: t('workflow.planningRootRequired'),
      logMessage: 'Workflow launch blocked: no planning root (openspec/config.yaml)',
    };
  }
  if (!params.cliVersion || !isOpenSpecVersionSupported(params.cliVersion)) {
    return {
      ok: false,
      userMessage: t('cli.versionBlocked', {
        minimum: MINIMUM_OPENSPEC_VERSION,
        hint: RECOMMENDED_UPGRADE_HINT,
      }),
      logMessage: `Workflow launch blocked: CLI version ${params.cliVersion ?? '<unknown>'} below ${MINIMUM_OPENSPEC_VERSION}`,
    };
  }
  if (!canLaunchWorkflowActionForProfile(params.action, params.workflowProfile)) {
    return {
      ok: false,
      userMessage: t('workflow.customSkillRequired', { action: params.action }),
      logMessage: `Workflow launch blocked: ${params.action} requires custom profile skills`,
    };
  }
  if (params.lifecycleError?.trim()) {
    return {
      ok: false,
      userMessage: t('workflow.lifecycleConfigInvalid', { reason: params.lifecycleError }),
      logMessage: `Workflow launch blocked: lifecycle config invalid (${params.lifecycleError})`,
    };
  }
  if (params.lifecyclePreview && params.lifecyclePreview.length > 0) {
    const preview = formatLifecyclePreview(params.lifecyclePreview);
    void vscode.window.showInformationMessage(
      t('workflow.lifecycleAgentNotice', { hooks: preview }),
    );
  }
  return { ok: true };
}

export { OPENSPEC_SKILL_INSTALL_HINT };