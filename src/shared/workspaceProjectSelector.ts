import * as os from 'os';
import * as path from 'path';

export interface WorkspaceProjectCandidate {
  readonly path: string;
  readonly label: string;
}

export interface WorkspaceProjectSelectOption extends WorkspaceProjectCandidate {
  readonly worksetExternal?: boolean;
}

/** Normalize paths for selector matching (no realpath; Host validates on switch). */
export function normalizePathForProjectSelector(inputPath: string): string {
  let resolved = path.resolve(inputPath);
  if (os.platform() === 'darwin' || os.platform() === 'win32') {
    return resolved.toLowerCase();
  }
  return resolved;
}

export function pathsEqualForProjectSelector(a: string, b: string): boolean {
  return normalizePathForProjectSelector(a) === normalizePathForProjectSelector(b);
}

export function isPathInWorkspaceCandidates(
  projectPath: string,
  candidates: readonly WorkspaceProjectCandidate[],
): boolean {
  return candidates.some((candidate) => pathsEqualForProjectSelector(candidate.path, projectPath));
}

/**
 * Show the workspace project dropdown when there are multiple OpenSpec roots, or
 * when the current Project is outside the workspace candidate list (Workset member)
 * but at least one workspace candidate exists to switch back to.
 */
export function shouldShowWorkspaceProjectSelector(
  candidates: readonly WorkspaceProjectCandidate[],
  currentProjectPath: string,
): boolean {
  if (candidates.length >= 2) return true;
  if (candidates.length >= 1 && !isPathInWorkspaceCandidates(currentProjectPath, candidates)) {
    return true;
  }
  return false;
}

export function buildWorkspaceProjectSelectOptions(
  candidates: readonly WorkspaceProjectCandidate[],
  current: { label: string; projectPath: string },
): WorkspaceProjectSelectOption[] {
  const options: WorkspaceProjectSelectOption[] = [];
  if (!isPathInWorkspaceCandidates(current.projectPath, candidates)) {
    options.push({
      path: current.projectPath,
      label: `${current.label} (Workset)`,
      worksetExternal: true,
    });
  }
  for (const candidate of candidates) {
    options.push({ path: candidate.path, label: candidate.label });
  }
  return options;
}

export function formatWorkspaceProjectSelectTitle(label: string, projectPath: string): string {
  return `${label} — ${projectPath}`;
}