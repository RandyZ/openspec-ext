export interface WorkspaceProjectCandidate {
  readonly path: string;
  readonly label: string;
}

export interface WorkspaceProjectSelectOption extends WorkspaceProjectCandidate {
  readonly worksetExternal?: boolean;
}

/**
 * Browser-safe path normalization for UI matching only.
 * Host-side switch validation uses realpath via `pathsEqualForWorkspace`.
 */
export function normalizePathForProjectSelector(inputPath: string): string {
  if (!inputPath || typeof inputPath !== 'string') return '';

  const hadBackslash = inputPath.includes('\\');
  let path = inputPath.trim().replace(/\\/g, '/');

  let drivePrefix = '';
  if (/^[A-Za-z]:/.test(path)) {
    drivePrefix = `${path[0].toLowerCase()}:`;
    path = path.slice(2);
    while (path.startsWith('/')) {
      path = path.slice(1);
    }
  }

  const isUnc = path.startsWith('//') && !path.startsWith('///');
  let uncPrefix = '';
  if (isUnc) {
    uncPrefix = '//';
    path = path.slice(2);
  }

  const isPosixAbsolute = !drivePrefix && !uncPrefix && path.startsWith('/');
  if (isPosixAbsolute) {
    path = path.slice(1);
  }

  if (path.length > 0) {
    path = path.replace(/\/+$/, '');
  }

  const segments = path.length > 0 ? path.split('/').filter((segment) => segment.length > 0) : [];
  const absolute = Boolean(drivePrefix || uncPrefix || isPosixAbsolute);
  const resolved: string[] = [];

  for (const segment of segments) {
    if (segment === '.') continue;
    if (segment === '..') {
      if (resolved.length > 0) {
        resolved.pop();
      } else if (!absolute) {
        resolved.push('..');
      }
      continue;
    }
    resolved.push(segment);
  }

  let normalized: string;
  if (drivePrefix) {
    normalized = resolved.length > 0 ? `${drivePrefix}/${resolved.join('/')}` : drivePrefix;
  } else if (uncPrefix) {
    normalized = resolved.length > 0 ? `${uncPrefix}${resolved.join('/')}` : uncPrefix;
  } else if (isPosixAbsolute) {
    normalized = `/${resolved.join('/')}`;
  } else {
    normalized = resolved.join('/') || (resolved.length ? resolved.join('/') : '');
  }

  if (drivePrefix || hadBackslash) {
    return normalized.toLowerCase();
  }
  return normalized;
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