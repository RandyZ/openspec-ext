import { describe, expect, it } from 'vitest';
import {
  buildWorkspaceProjectSelectOptions,
  isPathInWorkspaceCandidates,
  shouldShowWorkspaceProjectSelector,
} from '../../src/shared/workspaceProjectSelector';

describe('workspaceProjectSelector', () => {
  const candidates = [
    { path: '/workspace/project-a', label: 'Project A' },
    { path: '/workspace/project-b', label: 'Project B' },
  ];

  it('shows the selector for multiple workspace candidates (AC-2)', () => {
    expect(shouldShowWorkspaceProjectSelector(candidates, '/workspace/project-a')).toBe(true);
  });

  it('hides the selector for a single candidate when current is that project (AC-1)', () => {
    expect(shouldShowWorkspaceProjectSelector([candidates[0]], '/workspace/project-a')).toBe(false);
  });

  it('shows the selector for a Workset-external current project with one workspace candidate', () => {
    expect(shouldShowWorkspaceProjectSelector(
      [candidates[0]],
      '/external/workset-member',
    )).toBe(true);
  });

  it('places the external Workset project first with a (Workset) label', () => {
    const options = buildWorkspaceProjectSelectOptions(candidates, {
      label: 'Remote',
      projectPath: '/external/workset-member',
    });
    expect(options[0]).toMatchObject({
      path: '/external/workset-member',
      label: 'Remote (Workset)',
      worksetExternal: true,
    });
    expect(options.slice(1)).toEqual(candidates);
  });

  it('lists only workspace candidates when current is in the list', () => {
    const options = buildWorkspaceProjectSelectOptions(candidates, {
      label: 'Project A',
      projectPath: '/workspace/project-a',
    });
    expect(options).toEqual(candidates);
    expect(isPathInWorkspaceCandidates('/workspace/project-b', candidates)).toBe(true);
  });
});