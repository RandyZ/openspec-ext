import { describe, expect, it } from 'vitest';
import {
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
});