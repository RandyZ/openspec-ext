import { describe, expect, it } from 'vitest';
import {
  buildWorkflowLaunchPayload,
  buildWorkflowCommand,
  getWorkflowCommandTargetForAdapter,
  WORKFLOW_OPSX_COMMAND_SLUG,
  type WorkflowAction,
  type WorkflowCommandTarget,
} from '@/shared/workflowCommand';

describe('buildWorkflowCommand', () => {
  const hyphenActions: WorkflowAction[] = [
    'propose',
    'update',
    'explore',
    'continue',
    'ff',
    'apply',
    'verify',
    'archive',
    'sync',
  ];

  it('maps update to update-change slug for Cursor/OpenCode', () => {
    expect(WORKFLOW_OPSX_COMMAND_SLUG.update).toBe('update-change');
    expect(buildWorkflowCommand({ action: 'update', changeName: 'demo', target: 'cursor' }))
      .toBe('/opsx-update-change demo');
  });

  it('uses official /openspec router token on hyphen hosts', () => {
    expect(buildWorkflowCommand({ action: 'openspec', target: 'cursor' })).toBe('/openspec');
    expect(buildWorkflowCommand({ action: 'openspec', target: 'clipboard' })).toBe('/openspec');
  });

  it('uses skill-only openspec-* tokens for generic hosts', () => {
    expect(buildWorkflowCommand({ action: 'propose', changeName: 'demo', target: 'generic' }))
      .toBe('/openspec-propose demo');
    expect(buildWorkflowCommand({ action: 'apply', changeName: 'demo', target: 'unknown' }))
      .toBe('/openspec-apply demo');
  });

  it('uses hyphen format for Cursor and OpenCode targets', () => {
    for (const action of hyphenActions) {
      const slug = WORKFLOW_OPSX_COMMAND_SLUG[action];
      expect(buildWorkflowCommand({ action, changeName: 'demo-change', target: 'cursor' })).toBe(
        `/opsx-${slug} demo-change`,
      );
    }
  });

  it('uses colon format for clipboard, copilot, generic colon path', () => {
    const targets: WorkflowCommandTarget[] = ['clipboard', 'copilot'];
    for (const target of targets) {
      expect(buildWorkflowCommand({ action: 'apply', changeName: 'demo-change', target })).toBe(
        '/opsx:apply demo-change',
      );
    }
  });

  it('supports commands without a change name', () => {
    expect(buildWorkflowCommand({ action: 'continue', target: 'clipboard' })).toBe('/opsx:continue');
    expect(buildWorkflowCommand({ action: 'apply', target: 'cursor' })).toBe('/opsx-apply');
  });

  it('maps adapter ids to command targets', () => {
    expect(getWorkflowCommandTargetForAdapter('cursor')).toBe('cursor');
    expect(getWorkflowCommandTargetForAdapter('opencode')).toBe('opencode');
    expect(getWorkflowCommandTargetForAdapter('vscode-copilot')).toBe('copilot');
    expect(getWorkflowCommandTargetForAdapter('clipboard')).toBe('clipboard');
    expect(getWorkflowCommandTargetForAdapter('claude-code')).toBe('generic');
    expect(getWorkflowCommandTargetForAdapter('missing-adapter')).toBe('unknown');
    expect(getWorkflowCommandTargetForAdapter(null)).toBe('unknown');
  });

  it('uses hyphen Cursor commands when clipboard mode passes cursor adapter hint', () => {
    expect(
      buildWorkflowLaunchPayload({
        action: 'apply',
        changeName: 'demo-change',
        workflowLaunchMode: 'clipboard',
        adapterId: 'cursor',
      }),
    ).toEqual({
      action: 'apply',
      changeName: 'demo-change',
      workflowLaunchMode: 'clipboard',
      target: 'cursor',
      command: '/opsx-apply demo-change',
    });
  });

  it('builds adapter launch payload using the adapter command target in adapter mode', () => {
    expect(
      buildWorkflowLaunchPayload({
        action: 'apply',
        changeName: 'demo-change',
        workflowLaunchMode: 'adapter',
        adapterId: 'cursor',
      }),
    ).toEqual({
      action: 'apply',
      changeName: 'demo-change',
      workflowLaunchMode: 'adapter',
      target: 'cursor',
      command: '/opsx-apply demo-change',
    });
  });

  it('builds Cursor archive workflow commands without changing archive UI behavior', () => {
    expect(
      buildWorkflowLaunchPayload({
        action: 'archive',
        changeName: 'demo-change',
        workflowLaunchMode: 'adapter',
        adapterId: 'cursor',
      }),
    ).toMatchObject({
      action: 'archive',
      target: 'cursor',
      command: '/opsx-archive demo-change',
    });
  });
});