import { describe, expect, it } from 'vitest';
import { deriveSkillsSyncStateFromDryRun } from '../../src/shared/skillsReadiness';

describe('deriveSkillsSyncStateFromDryRun', () => {
  it('reports ready when no openspec skill changes are pending', () => {
    expect(deriveSkillsSyncStateFromDryRun([])).toEqual({ syncState: 'ready' });
    expect(
      deriveSkillsSyncStateFromDryRun([{ path: '.claude/foo.md', action: 'delete', tool: 'claude' }]),
    ).toEqual({ syncState: 'ready' });
  });

  it('reports missing when openspec skills would be added', () => {
    expect(
      deriveSkillsSyncStateFromDryRun([
        { path: '.agents/skills/openspec/SKILL.md', action: 'add', tool: 'openspec' },
      ]),
    ).toEqual({ syncState: 'missing' });
  });

  it('reports stale when openspec skills would be updated', () => {
    expect(
      deriveSkillsSyncStateFromDryRun([
        { path: '.agents/skills/openspec-apply-change/SKILL.md', action: 'update', tool: 'openspec' },
      ]),
    ).toEqual({ syncState: 'stale' });
  });
});