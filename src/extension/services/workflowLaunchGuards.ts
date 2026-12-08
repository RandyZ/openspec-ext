import * as vscode from 'vscode';
import { t } from '../../i18n';
import { logger } from '../utils/logger';
import {
  showRecoverableUserMessage,
} from '../utils/recoverableUserMessage';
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
import {
  formatLifecyclePreview,
  type LifecycleConfiguredAction,
} from '../../shared/openspecLifecycle';

const OPENSPEC_SKILL_INSTALL_HINT = 'Run `openspec update` after upgrading the CLI, or install missing skills with the OpenSpec CLI.';

export { formatLifecyclePreview };

export async function assertWorkflowLaunchAllowed(params: {
  action: WorkflowAction;
  cliVersion?: string;
  workflowProfile: OpenSpecWorkflowProfile;
  planningRootKnown: boolean;
  scopeRootInWorkspace: boolean;
  lifecyclePreview?: readonly LifecycleConfiguredAction[];
  lifecycleError?: string;
}): Promise<
  | { ok: true }
  | { ok: false; userMessage: string; detailMessage?: string; logMessage: string }
> {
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
    const reason = params.lifecycleError.trim();
    return {
      ok: false,
      userMessage: t('workflow.lifecycleConfigInvalidShort'),
      detailMessage: t('workflow.lifecycleConfigInvalid', { reason }),
      logMessage: `Workflow launch blocked: lifecycle config invalid (${reason})`,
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

export function notifyWorkflowLaunchBlocked(
  guard: { userMessage: string; detailMessage?: string; logMessage: string },
): void {
  if (guard.detailMessage && guard.detailMessage !== guard.userMessage) {
    showRecoverableUserMessage({
      toastMessage: guard.userMessage,
      detailMessage: guard.detailMessage,
      logMessage: guard.logMessage,
    });
    return;
  }
  logger.warn(guard.logMessage);
  void vscode.window.showWarningMessage(guard.userMessage);
}

export { OPENSPEC_SKILL_INSTALL_HINT };