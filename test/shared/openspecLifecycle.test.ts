import { describe, expect, it } from 'vitest';
import { parseLifecycleActionsJson } from '@/shared/openspecLifecycle';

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
});