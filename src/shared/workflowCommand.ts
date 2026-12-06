export type WorkflowAction =
  | 'propose'
  | 'update'
  | 'openspec'
  | 'explore'
  | 'continue'
  | 'ff'
  | 'apply'
  | 'verify'
  | 'archive'
  | 'sync';

export type WorkflowCommandTarget =
  | 'cursor'
  | 'opencode'
  | 'copilot'
  | 'clipboard'
  | 'generic'
  | 'unknown';

export interface WorkflowCommandRequest {
  action: WorkflowAction;
  changeName?: string;
  target: WorkflowCommandTarget;
}

import {
  isCopyOnlyWorkflowMode,
  toWorkflowLaunchConfigView,
  type WorkflowLaunchConfigView,
} from './workflowLaunchConfig';

export type WorkflowLaunchMode = 'clipboard' | 'adapter';

export interface WorkflowLaunchPayloadRequest {
  action: WorkflowAction;
  changeName?: string;
  workflowLaunchMode: WorkflowLaunchMode;
  adapterId?: string | null;
}

export interface WorkflowLaunchPayload {
  action: WorkflowAction;
  changeName?: string;
  workflowLaunchMode: WorkflowLaunchMode;
  target: WorkflowCommandTarget;
  command: string;
}

const HYPHEN_TARGETS = new Set<WorkflowCommandTarget>(['cursor', 'opencode']);

/**
 * Cursor/OpenCode command-file slugs (opsx-*), aligned with OpenSpec 2.x skill ids.
 * Hyphen hosts use `/opsx-{slug}`; colon hosts use `/opsx:{slug}`; skill-only `/openspec-{slug}`.
 */
export const WORKFLOW_OPSX_COMMAND_SLUG: Record<WorkflowAction, string> = {
  propose: 'propose',
  update: 'update-change',
  openspec: 'openspec',
  explore: 'explore',
  apply: 'apply',
  continue: 'continue',
  ff: 'ff',
  verify: 'verify',
  archive: 'archive',
  sync: 'sync',
};

const SKILL_ONLY_TARGETS = new Set<WorkflowCommandTarget>(['generic', 'unknown']);

function workflowInvocationToken(
  action: WorkflowAction,
  target: WorkflowCommandTarget,
): string {
  const slug = WORKFLOW_OPSX_COMMAND_SLUG[action];
  if (action === 'openspec') {
    return '/openspec';
  }
  if (SKILL_ONLY_TARGETS.has(target)) {
    return `/openspec-${slug}`;
  }
  if (HYPHEN_TARGETS.has(target)) {
    return `/opsx-${slug}`;
  }
  return `/opsx:${slug}`;
}

export function buildWorkflowCommand(request: WorkflowCommandRequest): string {
  const token = workflowInvocationToken(request.action, request.target);
  const changeName = request.changeName?.trim();
  return changeName ? `${token} ${changeName}` : token;
}

export function getWorkflowCommandTargetForAdapter(
  adapterId: string | null | undefined
): WorkflowCommandTarget {
  switch (adapterId) {
    case 'cursor':
      return 'cursor';
    case 'opencode':
      return 'opencode';
    case 'vscode-copilot':
    case 'vscode-chat':
      return 'copilot';
    case 'clipboard':
      return 'clipboard';
    case 'claude-code':
      return 'generic';
    default:
      return 'unknown';
  }
}

export function resolveCopyOnlyWorkflowCommandTarget(
  config: WorkflowLaunchConfigView,
  runtime: { isCursorHost: boolean },
): WorkflowCommandTarget {
  return runtime.isCursorHost ? 'cursor' : 'clipboard';
}

/** Webview-safe target when copying commands; aligns with host buildResolvedLaunchPayload. */
export function resolveWorkflowCommandTargetForUi(
  config: WorkflowLaunchConfigView | null | undefined,
  runtime?: { isCursorHost?: boolean },
): WorkflowCommandTarget {
  if (!config) return 'clipboard';
  const view = toWorkflowLaunchConfigView(config);
  if (isCopyOnlyWorkflowMode(view)) {
    return resolveCopyOnlyWorkflowCommandTarget(view, {
      isCursorHost: runtime?.isCursorHost ?? false,
    });
  }
  return getWorkflowCommandTargetForAdapter(view.effectiveAdapterId);
}

export function buildWorkflowLaunchPayload(
  request: WorkflowLaunchPayloadRequest
): WorkflowLaunchPayload {
  const target =
    request.workflowLaunchMode === 'clipboard'
      ? (request.adapterId === 'cursor' ? 'cursor' : 'clipboard')
      : getWorkflowCommandTargetForAdapter(request.adapterId);
  const command = buildWorkflowCommand({
    action: request.action,
    changeName: request.changeName,
    target,
  });

  return {
    action: request.action,
    changeName: request.changeName,
    workflowLaunchMode: request.workflowLaunchMode,
    target,
    command,
  };
}
