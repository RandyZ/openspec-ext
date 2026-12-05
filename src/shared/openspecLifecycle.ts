export interface LifecycleConfiguredAction {
  readonly id?: string;
  readonly title?: string;
  readonly hook: string;
  readonly mode?: string;
}

export interface LifecycleActionsQueryResult {
  readonly hooks: readonly LifecycleConfiguredAction[];
  readonly lifecycleError?: string;
  readonly parseError?: string;
}

const WORKFLOW_ACTION_LIFECYCLE_HOOKS: Partial<Record<string, readonly string[]>> = {
  propose: ['change.create.before', 'change.create.completed'],
  apply: ['change.apply.before', 'change.apply.completed'],
  archive: ['change.archive.before', 'change.archive.completed'],
};

export function lifecycleHooksForWorkflowAction(action: string): readonly string[] {
  return WORKFLOW_ACTION_LIFECYCLE_HOOKS[action] ?? [];
}

function lifecycleMessagesFromStatus(status: unknown): string | undefined {
  if (!Array.isArray(status) || status.length === 0) return undefined;
  const messages = status
    .filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === 'object')
    .map((entry) => (typeof entry.message === 'string' ? entry.message.trim() : ''))
    .filter((message) => message.length > 0);
  return messages.length > 0 ? messages.join('; ') : undefined;
}

function pushHookActions(
  hooks: LifecycleConfiguredAction[],
  hook: string,
  entry: Record<string, unknown>,
): void {
  const nestedActions = entry.actions;
  if (Array.isArray(nestedActions) && nestedActions.length > 0) {
    for (const actionEntry of nestedActions) {
      if (!actionEntry || typeof actionEntry !== 'object') continue;
      const actionRecord = actionEntry as Record<string, unknown>;
      hooks.push({
        hook,
        ...(typeof actionRecord.id === 'string' ? { id: actionRecord.id } : {}),
        ...(typeof actionRecord.title === 'string' ? { title: actionRecord.title } : {}),
        ...(typeof actionRecord.mode === 'string' ? { mode: actionRecord.mode } : {}),
      });
    }
    return;
  }
  hooks.push({
    hook,
    ...(typeof entry.title === 'string' ? { title: entry.title } : {}),
    ...(typeof entry.mode === 'string' ? { mode: entry.mode } : {}),
    ...(typeof entry.id === 'string' ? { id: entry.id } : {}),
  });
}

export function parseLifecycleActionsJson(payload: unknown): LifecycleActionsQueryResult {
  if (!payload || typeof payload !== 'object') {
    return { hooks: [], parseError: 'invalid-lifecycle-json' };
  }
  const record = payload as Record<string, unknown>;
  const fromStatus = lifecycleMessagesFromStatus(record.status);
  const lifecycleError = typeof record.lifecycleError === 'string'
    ? record.lifecycleError
  : fromStatus;
  const rawHooks = record.hooks;
  if (!Array.isArray(rawHooks)) {
    if (fromStatus) {
      return { hooks: [], lifecycleError: fromStatus };
    }
    return { hooks: [], lifecycleError, parseError: rawHooks === undefined ? undefined : 'missing-hooks' };
  }
  const hooks: LifecycleConfiguredAction[] = [];
  for (const entry of rawHooks) {
    if (!entry || typeof entry !== 'object') continue;
    const hookRecord = entry as Record<string, unknown>;
    const hook = typeof hookRecord.hook === 'string' ? hookRecord.hook : undefined;
    if (!hook) continue;
    pushHookActions(hooks, hook, hookRecord);
  }
  return { hooks, lifecycleError };
}

export function filterLifecycleHooks(
  hooks: readonly LifecycleConfiguredAction[],
  hookNames: readonly string[],
): LifecycleConfiguredAction[] {
  const wanted = new Set(hookNames);
  return hooks.filter((hook) => wanted.has(hook.hook));
}

export type WorkflowLifecyclePreviewKey = 'propose' | 'apply' | 'verify' | 'archive';

export interface ScopeLifecycleView {
  readonly lifecycleError?: string;
  readonly lifecyclePreviews?: Partial<
    Record<WorkflowLifecyclePreviewKey, readonly LifecycleConfiguredAction[]>
  >;
  readonly configuredHooks?: readonly LifecycleConfiguredAction[];
}

export function lifecycleFailureReason(result: LifecycleActionsQueryResult): string | undefined {
  const explicit = result.lifecycleError?.trim();
  if (explicit) return explicit;
  const parse = result.parseError?.trim();
  return parse || undefined;
}

export function lifecycleFailureFromCliError(error: unknown): string {
  if (error && typeof error === 'object' && 'stdout' in error) {
    const stdout = String((error as { stdout?: unknown }).stdout ?? '').trim();
    if (stdout) {
      try {
        const parsed = parseLifecycleActionsJson(JSON.parse(stdout));
        const fromPayload = lifecycleFailureReason(parsed);
        if (fromPayload) return fromPayload;
      } catch {
        // fall through
      }
    }
  }
  if (error && typeof error === 'object' && 'stderr' in error) {
    const stderr = String((error as { stderr?: unknown }).stderr ?? '').trim();
    if (stderr) return stderr;
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }
  return 'lifecycle-query-failed';
}

export function normalizeLifecycleQueryResult(
  result: LifecycleActionsQueryResult,
): LifecycleActionsQueryResult {
  const lifecycleError = lifecycleFailureReason(result);
  if (!lifecycleError) return result;
  return { ...result, lifecycleError };
}

export function formatLifecyclePreview(hooks: readonly LifecycleConfiguredAction[]): string {
  if (hooks.length === 0) return '';
  return hooks
    .map((hook) => {
      const title = hook.title?.trim() || hook.hook;
      const mode = hook.mode ? ` (${hook.mode})` : '';
      return `${title}${mode}`;
    })
    .join('; ');
}