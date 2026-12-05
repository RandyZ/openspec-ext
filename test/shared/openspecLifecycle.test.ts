import { describe, expect, it } from 'vitest';
import {
  formatLifecyclePreview,
  lifecycleFailureFromCliError,
  lifecycleFailureReason,
  normalizeLifecycleQueryResult,
  parseLifecycleActionsJson,
} from '@/shared/openspecLifecycle';
import { OpenSpecCliError } from '@extension/services/types';

describe('openspecLifecycle', () => {
  it('parses lifecycle actions hooks from CLI JSON', () => {
    const result = parseLifecycleActionsJson({
      hooks: [
        { hook: 'change.apply.before', title: 'Security review', mode: 'suggest' },
      ],
    });
    expect(result.hooks).toHaveLength(1);
    expect(result.hooks[0].hook).toBe('change.apply.before');
    expect(result.hooks[0].title).toBe('Security review');
  });

  it('expands nested actions under each hook from CLI 2.3 JSON', () => {
    const result = parseLifecycleActionsJson({
      hooks: [
        {
          hook: 'change.create.completed',
          actions: [
            { id: 'notify-create', mode: 'suggest', title: 'QA Create Notify' },
          ],
        },
        {
          hook: 'change.archive.before',
          actions: [
            { id: 'notify-archive', mode: 'auto', title: 'QA Archive Notify' },
          ],
        },
      ],
    });
    expect(formatLifecyclePreview(result.hooks)).toBe(
      'QA Create Notify (suggest); QA Archive Notify (auto)',
    );
  });

  it('surfaces CLI status messages when lifecycle config is invalid', () => {
    const result = parseLifecycleActionsJson({
      status: [
        {
          severity: 'error',
          message: "lifecycle.triggers[0].on: Unknown hook 'not-a-hook'.",
        },
        {
          severity: 'error',
          message: "lifecycle.triggers[0].mode 'nope' is not supported: use suggest or auto.",
        },
      ],
    });
    expect(result.lifecycleError).toContain('not-a-hook');
    expect(result.lifecycleError).toContain('nope');
    expect(result.hooks).toHaveLength(0);
  });

  it('surfaces lifecycleError without failing parse', () => {
    const result = parseLifecycleActionsJson({
      lifecycleError: 'invalid mode on hook X',
      hooks: [],
    });
    expect(result.lifecycleError).toContain('invalid mode');
  });

  it('maps parseError to lifecycleFailureReason', () => {
    expect(lifecycleFailureReason({ hooks: [], parseError: 'lifecycle-query-failed' }))
      .toBe('lifecycle-query-failed');
  });

  it('normalizes parse failures into lifecycleError', () => {
    const normalized = normalizeLifecycleQueryResult({ hooks: [], parseError: 'missing-hooks' });
    expect(normalized.lifecycleError).toBe('missing-hooks');
  });

  it('extracts stderr from CLI failures', () => {
    const reason = lifecycleFailureFromCliError(
      new OpenSpecCliError('Command failed with code 1', 1, 'lifecycle.triggers invalid'),
    );
    expect(reason).toContain('lifecycle.triggers');
  });

  it('reads validation details from CLI stdout on non-zero exit', () => {
    const stdout = JSON.stringify({
      status: [{ message: 'lifecycle.actions.bad.instructions is required and must be a non-empty string.' }],
    });
    const reason = lifecycleFailureFromCliError(
      new OpenSpecCliError('Command failed with code 1', 1, '', stdout),
    );
    expect(reason).toContain('instructions is required');
  });
});