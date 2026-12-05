import { describe, expect, it } from 'vitest';
import {
  canLaunchWorkflowActionForProfile,
  CUSTOM_PROFILE_WORKFLOW_ACTIONS,
} from '@/shared/workflowActionPolicy';

describe('workflowActionPolicy', () => {
  it('blocks custom-only actions for core profile', () => {
    for (const action of CUSTOM_PROFILE_WORKFLOW_ACTIONS) {
      expect(canLaunchWorkflowActionForProfile(action, 'core')).toBe(false);
      expect(canLaunchWorkflowActionForProfile(action, 'custom')).toBe(true);
      expect(canLaunchWorkflowActionForProfile(action, 'unknown')).toBe(false);
    }
    expect(canLaunchWorkflowActionForProfile('apply', 'core')).toBe(true);
    expect(canLaunchWorkflowActionForProfile('propose', 'core')).toBe(true);
    expect(canLaunchWorkflowActionForProfile('openspec', 'core')).toBe(true);
  });
});