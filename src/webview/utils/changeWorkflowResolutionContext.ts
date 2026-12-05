import type { WorkflowResolutionContext } from '../../shared/changeWorkflow';
import type { OpenSpecWorkflowProfile } from '../../shared/workflowActionPolicy';
import type { ChangeInfo, OpenSpecScopeView } from '../types/messages';

/** Active dashboard/sidebar lists only include non-archived changes. */
export function changeWorkflowResolutionContext(
  change: Pick<ChangeInfo, 'completedTasks' | 'totalTasks'>,
  options?: {
    workflowProfile?: OpenSpecWorkflowProfile;
    scope?: Pick<OpenSpecScopeView, 'workflowProfile'>;
  },
): WorkflowResolutionContext {
  const workflowProfile = options?.workflowProfile ?? options?.scope?.workflowProfile;
  return {
    completedTasks: change.completedTasks,
    totalTasks: change.totalTasks,
    isArchived: false,
    ...(workflowProfile ? { workflowProfile } : {}),
  };
}
