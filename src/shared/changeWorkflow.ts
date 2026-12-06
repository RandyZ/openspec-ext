import type { WorkflowAction as WorkflowCommandAction } from './workflowCommand';
import type { WorkflowCommandTarget } from './workflowCommand';
import {
  canLaunchWorkflowActionForProfile,
  type OpenSpecWorkflowProfile,
} from './workflowActionPolicy';

export type WorkflowArtifactStatus = 'done' | 'ready' | 'blocked' | 'skipped';

export interface WorkflowBindingIdentity {
  readonly projectId: string;
  readonly commandCwd: string;
  readonly rootPath: string;
  readonly rootSource: string;
  readonly storeId?: string;
}

export interface WorkflowArtifactNode {
  readonly id: string;
  readonly status: WorkflowArtifactStatus;
  readonly requires: readonly string[];
  readonly missingDeps: readonly string[];
  readonly outputPath: string;
  readonly existingOutputPaths: readonly string[];
  readonly rawStatus?: string;
}

export interface ChangeWorkflowSnapshot {
  readonly changeName: string;
  readonly schema: string;
  readonly bindingKey: string;
  readonly artifacts: readonly WorkflowArtifactNode[];
  readonly diagnostics?: readonly string[];
}

export type WorkflowActionReceiptStatus =
  | 'delivered'
  | 'prefilled'
  | 'copied'
  | 'fallback'
  | 'running'
  | 'completed'
  | 'failed';

export interface WorkflowActionReceipt {
  readonly requestId: string;
  readonly changeName: string;
  readonly bindingKey: string;
  readonly action: WorkflowCommandAction;
  readonly target: WorkflowCommandTarget;
  readonly status: WorkflowActionReceiptStatus;
  readonly message?: string;
  /** When false, Dashboard must not promote the change to NEEDS ATTENTION (launch validation failures). */
  readonly suppressPriorityAttention?: boolean;
}

export function createWorkflowRequestId(prefix = 'workflow'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export interface WorkflowResolutionContext {
  readonly completedTasks: number;
  readonly totalTasks: number;
  readonly isArchived?: boolean;
  readonly hasDeltaSpecs?: boolean;
  readonly workflowProfile?: OpenSpecWorkflowProfile;
}

export interface ResolvedWorkflowAction {
  readonly action: WorkflowCommandAction;
  readonly label: string;
  readonly variant: 'primary' | 'secondary';
  readonly artifactId?: string;
  readonly highImpact?: boolean;
}

export interface ResolvedWorkflowActions {
  readonly recommended: ResolvedWorkflowAction | null;
  readonly available: readonly ResolvedWorkflowAction[];
  readonly highImpact: readonly ResolvedWorkflowAction[];
  readonly blocked: readonly WorkflowArtifactNode[];
  readonly skipped: readonly WorkflowArtifactNode[];
  readonly attentionReasons: readonly string[];
}

function action(
  workflowAction: WorkflowCommandAction,
  label: string,
  variant: ResolvedWorkflowAction['variant'],
  options: Pick<ResolvedWorkflowAction, 'artifactId' | 'highImpact'> = {}
): ResolvedWorkflowAction {
  return { action: workflowAction, label, variant, ...options };
}

export function resolveWorkflowActions(
  snapshot: ChangeWorkflowSnapshot,
  context: WorkflowResolutionContext
): ResolvedWorkflowActions {
  const blocked = snapshot.artifacts.filter((artifact) => artifact.status === 'blocked');
  const skipped = snapshot.artifacts.filter((artifact) => artifact.status === 'skipped');
  const attentionReasons = [...(snapshot.diagnostics ?? [])];
  const invalidProgress = context.totalTasks < 0
    || context.completedTasks < 0
    || context.completedTasks > context.totalTasks;
  if (invalidProgress) attentionReasons.push('invalid-task-progress');

  const empty = (overrides: Partial<ResolvedWorkflowActions> = {}): ResolvedWorkflowActions => ({
    recommended: null,
    available: [],
    highImpact: [],
    blocked,
    skipped,
    attentionReasons: [...new Set(attentionReasons)],
    ...overrides,
  });

  if (context.isArchived || invalidProgress || snapshot.diagnostics?.length) return empty();

  const ready = snapshot.artifacts.filter((artifact) => artifact.status === 'ready');
  const planningComplete = snapshot.artifacts.length > 0
    && snapshot.artifacts.every((artifact) => artifact.status === 'done' || artifact.status === 'skipped')
    && context.totalTasks > 0;

  const profile = context.workflowProfile ?? 'unknown';
  const allow = (workflowAction: WorkflowCommandAction) =>
    canLaunchWorkflowActionForProfile(workflowAction, profile);

  if (!planningComplete) {
    if (ready.length === 0) {
      const syncOnly = context.hasDeltaSpecs && allow('sync')
        ? [action('sync', 'Sync Specs', 'secondary')]
        : [];
      return empty({ available: syncOnly });
    }
    if (!allow('continue') && !allow('ff')) {
      const syncOnly = context.hasDeltaSpecs && allow('sync')
        ? [action('sync', 'Sync Specs', 'secondary')]
        : [];
      const recommended = allow('propose')
        ? action('propose', 'Propose', 'primary')
        : null;
      return empty({
        recommended,
        available: syncOnly,
        attentionReasons: profile === 'core'
          ? [...attentionReasons, 'planning-requires-custom-skills']
          : attentionReasons,
      });
    }
    const continueReady = allow('continue') ? ready : [];
    const recommended = continueReady.length > 0
      ? action('continue', 'Continue planning', 'primary', { artifactId: continueReady[0].id })
      : null;
    const available = [
      ...continueReady.slice(1).map((artifact) => action(
        'continue',
        'Continue planning',
        'secondary',
        { artifactId: artifact.id }
      )),
      ...(allow('ff') ? [action('ff', 'FF', 'secondary')] : []),
      ...(context.hasDeltaSpecs && allow('sync') ? [action('sync', 'Sync Specs', 'secondary')] : []),
    ];
    return { ...empty(), recommended, available };
  }

  const allTasksDone = context.completedTasks === context.totalTasks;
  const recommended = allTasksDone
    ? (allow('verify')
      ? action('verify', 'Verify', 'primary', { highImpact: true })
      : (allow('archive')
        ? action('archive', 'Archive', 'primary', { highImpact: true })
        : null))
    : action('apply', 'Apply', 'primary');
  const highImpact = allTasksDone && allow('archive')
    ? [action('archive', 'Archive', 'secondary', { highImpact: true })]
    : [];
  const available = context.hasDeltaSpecs && allow('sync')
    ? [action('sync', 'Sync Specs', 'secondary')]
    : [];
  return { ...empty(), recommended, available, highImpact };
}

export function getWorkflowBindingKey(binding: WorkflowBindingIdentity): string {
  return JSON.stringify([
    binding.projectId,
    binding.commandCwd,
    binding.rootPath,
    binding.rootSource,
    binding.storeId ?? '',
  ]);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isWorkflowArtifactNode(value: unknown): value is WorkflowArtifactNode {
  if (!isRecord(value)
    || typeof value.id !== 'string'
    || value.id.trim().length === 0
    || !['done', 'ready', 'blocked', 'skipped'].includes(value.status as string)
    || !isStringArray(value.requires)
    || !isStringArray(value.missingDeps)
    || typeof value.outputPath !== 'string'
    || !isStringArray(value.existingOutputPaths)) {
    return false;
  }
  return value.rawStatus === undefined || typeof value.rawStatus === 'string';
}

export function isChangeWorkflowSnapshot(
  value: unknown,
  expectedBindingKey?: string,
  expectedChangeName?: string
): value is ChangeWorkflowSnapshot {
  if (!isRecord(value)
    || typeof value.changeName !== 'string'
    || value.changeName.trim().length === 0
    || typeof value.schema !== 'string'
    || value.schema.trim().length === 0
    || typeof value.bindingKey !== 'string'
    || value.bindingKey.trim().length === 0
    || !Array.isArray(value.artifacts)) {
    return false;
  }
  if (expectedBindingKey !== undefined && value.bindingKey !== expectedBindingKey) return false;
  if (expectedChangeName !== undefined && value.changeName !== expectedChangeName) return false;
  const ids = new Set<string>();
  return value.artifacts.every((artifact) => {
    if (!isWorkflowArtifactNode(artifact) || ids.has(artifact.id)) return false;
    ids.add(artifact.id);
    return true;
  }) && (value.diagnostics === undefined || isStringArray(value.diagnostics));
}

export function isWorkflowSnapshotBoundTo(
  value: unknown,
  binding: WorkflowBindingIdentity,
  changeName?: string
): value is ChangeWorkflowSnapshot {
  return isChangeWorkflowSnapshot(value, getWorkflowBindingKey(binding), changeName);
}

/** Rebinds a valid status snapshot to the root that actually produced it. */
export function bindWorkflowSnapshot(
  value: unknown,
  binding: WorkflowBindingIdentity,
  changeName?: string
): ChangeWorkflowSnapshot | undefined {
  const bindingKey = getWorkflowBindingKey(binding);
  if (isRecord(value) && value.bindingKey !== undefined && value.bindingKey !== bindingKey) {
    return undefined;
  }
  const candidate = isRecord(value) && value.bindingKey === undefined
    ? { ...value, bindingKey }
    : value;
  if (!isChangeWorkflowSnapshot(candidate, undefined, changeName)) return undefined;
  return {
    ...candidate,
    bindingKey,
  };
}
