import { describe, expect, it } from 'vitest';
import {
  compareSemver,
  isOpenSpecVersionSupported,
  MINIMUM_OPENSPEC_VERSION,
} from '@/shared/openspecVersion';

describe('openspecVersion', () => {
  it('requires certified minimum 2.3.0', () => {
    expect(MINIMUM_OPENSPEC_VERSION).toBe('2.3.0');
    expect(isOpenSpecVersionSupported('2.3.0')).toBe(true);
    expect(isOpenSpecVersionSupported('2.3.1')).toBe(true);
    expect(isOpenSpecVersionSupported('2.2.0')).toBe(false);
    expect(isOpenSpecVersionSupported('1.17.0')).toBe(false);
    expect(isOpenSpecVersionSupported('')).toBe(false);
    expect(isOpenSpecVersionSupported('unknown')).toBe(false);
  });

  it('compareSemver orders dotted versions', () => {
    expect(compareSemver('2.10.0', '2.9.0')).toBe(1);
    expect(compareSemver('2.3.0', '2.3.0')).toBe(0);
    expect(compareSemver('2.2.9', '2.3.0')).toBe(-1);
  });
});