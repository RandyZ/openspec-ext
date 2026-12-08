import * as fs from 'fs';
import * as path from 'path';
import type { OpenSpecCliService } from './openspecCli';
import type { OpenSpecScope } from './openspecScope';
import type { OpenSpecWorkflowProfile } from '../../shared/workflowActionPolicy';
import {
  deriveSkillsSyncStateFromDryRun,
  type SkillsScopeKind,
  type SkillsSyncState,
  type SkillsUpdateDryRunChange,
} from '../../shared/skillsReadiness';

export interface OpenSpecWorkflowReadiness {
  readonly planningRootKnown: boolean;
  readonly workflowProfile: OpenSpecWorkflowProfile;
  readonly skillsScope: SkillsScopeKind;
  readonly skillsSyncState: SkillsSyncState;
  readonly skillsSyncDetail?: string;
  readonly cliVersion?: string;
  readonly cliVersionSupported: boolean;
}

const SKILLS_SYNC_CACHE_TTL_MS = 60_000;
const skillsSyncCache = new Map<string, { at: number; syncState: SkillsSyncState; syncDetail?: string }>();

export async function readProjectSkillsScope(
  rootPath: string,
): Promise<SkillsScopeKind> {
  const configPath = path.join(rootPath, 'openspec', 'config.yaml');
  try {
    const raw = await fs.promises.readFile(configPath, 'utf8');
    const match = raw.match(/^\s*skillsScope:\s*(project|global)\s*$/m);
    if (match) {
      return match[1] as 'project' | 'global';
    }
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

export async function readWorkflowProfileFromCli(
  cli: OpenSpecCliService,
): Promise<OpenSpecWorkflowProfile> {
  try {
    const payload = await cli.runJson(['config', 'list', '--json']);
    if (!payload || typeof payload !== 'object') return 'unknown';
    const profile = (payload as { profile?: unknown }).profile;
    if (profile === 'core') return 'core';
    if (profile === 'custom') return 'custom';
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

async function readSkillsSyncFromCli(
  cli: OpenSpecCliService,
  planningRootPath: string,
  cliVersionSupported: boolean,
): Promise<Pick<OpenSpecWorkflowReadiness, 'skillsSyncState' | 'skillsSyncDetail'>> {
  if (!cliVersionSupported) {
    return {
      skillsSyncState: 'skipped',
      skillsSyncDetail: 'CLI below minimum — upgrade before checking skills sync',
    };
  }

  const cacheKey = planningRootPath;
  const cached = skillsSyncCache.get(cacheKey);
  const now = Date.now();
  if (cached && now - cached.at < SKILLS_SYNC_CACHE_TTL_MS) {
    return { skillsSyncState: cached.syncState, skillsSyncDetail: cached.syncDetail };
  }

  try {
    const payload = await cli.runJson(['update', '--dry-run', '--json']);
    const changes = Array.isArray((payload as { changes?: unknown }).changes)
      ? (payload as { changes: SkillsUpdateDryRunChange[] }).changes
      : undefined;
    const derived = deriveSkillsSyncStateFromDryRun(changes);
    const mapped = {
      skillsSyncState: derived.syncState,
      skillsSyncDetail: derived.syncDetail,
    };
    skillsSyncCache.set(cacheKey, {
      at: now,
      syncState: mapped.skillsSyncState,
      syncDetail: mapped.skillsSyncDetail,
    });
    return mapped;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    const mapped = {
      skillsSyncState: 'unknown' as const,
      skillsSyncDetail: `openspec update --dry-run failed: ${detail}`,
    };
    skillsSyncCache.set(cacheKey, {
      at: now,
      syncState: mapped.skillsSyncState,
      syncDetail: mapped.skillsSyncDetail,
    });
    return mapped;
  }
}

export function resetSkillsSyncCacheForTests(): void {
  skillsSyncCache.clear();
}

export async function resolveOpenSpecWorkflowReadiness(
  cli: OpenSpecCliService,
  options: {
    planningRootPath: string;
    scope?: OpenSpecScope;
    hasPlanningConfig: boolean;
  },
): Promise<OpenSpecWorkflowReadiness> {
  let cliVersion: string | undefined;
  let cliVersionSupported: boolean;
  try {
    cliVersion = await cli.getVersion();
    const { isOpenSpecVersionSupported } = await import('../../shared/openspecVersion');
    cliVersionSupported = isOpenSpecVersionSupported(cliVersion);
  } catch {
    cliVersionSupported = false;
  }

  const skillsScope = options.hasPlanningConfig
    ? await readProjectSkillsScope(options.planningRootPath)
    : 'unknown';
  const workflowProfile = cliVersionSupported
    ? await readWorkflowProfileFromCli(cli)
    : 'unknown';

  const skillsSync = options.hasPlanningConfig
    ? await readSkillsSyncFromCli(cli, options.planningRootPath, cliVersionSupported)
    : {
      skillsSyncState: 'skipped' as const,
      skillsSyncDetail: 'no openspec/config.yaml on planning root',
    };

  return {
    planningRootKnown: options.hasPlanningConfig,
    workflowProfile,
    skillsScope,
    skillsSyncState: skillsSync.skillsSyncState,
    skillsSyncDetail: skillsSync.skillsSyncDetail,
    cliVersion,
    cliVersionSupported,
  };
}