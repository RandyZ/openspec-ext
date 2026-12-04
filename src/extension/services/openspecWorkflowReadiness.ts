import * as fs from 'fs';
import * as path from 'path';
import type { OpenSpecCliService } from './openspecCli';
import type { OpenSpecScope } from './openspecScope';
import type { OpenSpecWorkflowProfile } from '../../shared/workflowActionPolicy';

export interface OpenSpecWorkflowReadiness {
  readonly planningRootKnown: boolean;
  readonly workflowProfile: OpenSpecWorkflowProfile;
  readonly skillsScope: 'project' | 'global' | 'unknown';
  readonly cliVersion?: string;
  readonly cliVersionSupported: boolean;
}

export async function readProjectSkillsScope(
  rootPath: string,
): Promise<'project' | 'global' | 'unknown'> {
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

  return {
    planningRootKnown: options.hasPlanningConfig,
    workflowProfile,
    skillsScope,
    cliVersion,
    cliVersionSupported,
  };
}