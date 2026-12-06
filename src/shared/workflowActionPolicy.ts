import type { WorkflowAction } from './workflowCommand';

export type OpenSpecWorkflowProfile = 'core' | 'custom' | 'unknown';

/** Workflow skills installed only with the custom profile (not core). */
export const CUSTOM_PROFILE_WORKFLOW_ACTIONS = new Set<WorkflowAction>([
  'continue',
  'ff',
  'verify',
]);

export function isCustomProfileWorkflowAction(action: WorkflowAction): boolean {
  return CUSTOM_PROFILE_WORKFLOW_ACTIONS.has(action);
}

export function canLaunchWorkflowActionForProfile(
  action: WorkflowAction,
  profile: OpenSpecWorkflowProfile,
): boolean {
  if (!isCustomProfileWorkflowAction(action)) {
    return true;
  }
  if (profile === 'custom') {
    return true;
  }
  return false;
}