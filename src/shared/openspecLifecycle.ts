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

export function parseLifecycleActionsJson(payload: unknown): LifecycleActionsQueryResult {
  if (!payload || typeof payload !== 'object') {
    return { hooks: [], parseError: 'invalid-lifecycle-json' };
  }
  const record = payload as Record<string, unknown>;
  const lifecycleError = typeof record.lifecycleError === 'string' ? record.lifecycleError : undefined;
  const rawHooks = record.hooks;
  if (!Array.isArray(rawHooks)) {
    return { hooks: [], lifecycleError, parseError: 'missing-hooks' };
  }
  const hooks: LifecycleConfiguredAction[] = [];
  for (const entry of rawHooks) {
    if (!entry || typeof entry !== 'object') continue;
    const hookRecord = entry as Record<string, unknown>;
    const hook = typeof hookRecord.hook === 'string' ? hookRecord.hook : undefined;
    if (!hook) continue;
    hooks.push({
      hook,
      ...(typeof hookRecord.title === 'string' ? { title: hookRecord.title } : {}),
      ...(typeof hookRecord.mode === 'string' ? { mode: hookRecord.mode } : {}),
      ...(typeof hookRecord.id === 'string' ? { id: hookRecord.id } : {}),
    });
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