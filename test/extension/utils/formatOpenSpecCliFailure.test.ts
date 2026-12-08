import { describe, expect, it } from 'vitest';
import { OpenSpecCliError } from '@extension/services/types';
import { formatOpenSpecCliFailureDetail } from '@extension/utils/formatOpenSpecCliFailure';

describe('formatOpenSpecCliFailureDetail', () => {
  it('includes command, exit code, and stderr/stdout excerpts', () => {
    const detail = formatOpenSpecCliFailureDetail(
      new OpenSpecCliError('Command failed with code 1', 1, 'lifecycle invalid', '{"hooks":[]}'),
      ['openspec', 'lifecycle', 'actions', '--json'],
    );
    expect(detail).toContain('command=openspec lifecycle actions --json');
    expect(detail).toContain('exitCode=1');
    expect(detail).toContain('lifecycle invalid');
    expect(detail).toContain('stdout=');
    expect(detail).toContain('hooks');
  });
});