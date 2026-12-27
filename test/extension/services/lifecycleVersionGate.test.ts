import { describe, expect, it, vi } from 'vitest';
import { DataManager } from '@extension/services/dataManager';

vi.mock('vscode', () => ({
  Disposable: class {
    constructor(private readonly disposeFn: () => void) {}
    dispose(): void {
      this.disposeFn();
    }
  },
  workspace: {
    getConfiguration: vi.fn(() => ({
      get: vi.fn(() => false),
    })),
    createFileSystemWatcher: vi.fn(() => ({
      onDidCreate: vi.fn(),
      onDidChange: vi.fn(),
      onDidDelete: vi.fn(),
      dispose: vi.fn(),
    })),
  },
  window: {
    createOutputChannel: () => ({
      appendLine: vi.fn(),
      show: vi.fn(),
      dispose: vi.fn(),
    }),
    showErrorMessage: vi.fn(() => Promise.resolve()),
    showInformationMessage: vi.fn(() => Promise.resolve()),
  },
  env: {
    openExternal: vi.fn(() => Promise.resolve()),
  },
  commands: {
    executeCommand: vi.fn(() => Promise.resolve()),
  },
  Uri: {
    file: (fsPath: string) => ({ fsPath }),
  },
  RelativePattern: class {
    constructor(
      public readonly base: string,
      public readonly pattern: string,
    ) {}
  },
}));

vi.mock('@extension/utils/logger', () => ({
  logger: {
    debug: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
  },
}));

function createManager(cli: Record<string, unknown>) {
  const manager = new DataManager('/tmp/openspec-ext-lifecycle-gate');
  Object.assign(manager as unknown as Record<string, unknown>, {
    cliService: cli,
  });
  return manager;
}

describe('lifecycle query version gate', () => {
  it('does not query lifecycle or surface lifecycleError when CLI is 2.2.0', async () => {
    const getLifecycleActions = vi.fn().mockResolvedValue({
      hooks: [],
      lifecycleError: "error: unknown command 'lifecycle'",
    });
    const getLifecycleForWorkflowAction = vi.fn().mockResolvedValue({
      hooks: [],
      lifecycleError: "error: unknown command 'lifecycle'",
    });
    const manager = createManager({
      getVersion: vi.fn().mockResolvedValue('2.2.0'),
      getLifecycleActions,
      getLifecycleForWorkflowAction,
    });

    await expect(manager.getScopeLifecycleView()).resolves.toEqual({});
    await expect(manager.getLifecyclePreviewForAction('propose')).resolves.toEqual({ hooks: [] });
    expect(getLifecycleActions).not.toHaveBeenCalled();
    expect(getLifecycleForWorkflowAction).not.toHaveBeenCalled();
  });

  it('does not query lifecycle when the CLI version cannot be read', async () => {
    const getLifecycleActions = vi.fn();
    const getLifecycleForWorkflowAction = vi.fn();
    const manager = createManager({
      getVersion: vi.fn().mockRejectedValue(new Error('cli missing')),
      getLifecycleActions,
      getLifecycleForWorkflowAction,
    });

    await expect(manager.getScopeLifecycleView()).resolves.toEqual({});
    await expect(manager.getLifecyclePreviewForAction('apply')).resolves.toEqual({ hooks: [] });
    expect(getLifecycleActions).not.toHaveBeenCalled();
    expect(getLifecycleForWorkflowAction).not.toHaveBeenCalled();
  });

  it('keeps lifecycle preview and invalid-config errors on CLI 2.3.0', async () => {
    const hooks = [{ hook: 'pre-propose', title: 'Plan', mode: 'agent' }];
    const getLifecycleActions = vi.fn().mockResolvedValue({ hooks });
    const getLifecycleForWorkflowAction = vi.fn().mockResolvedValue({ hooks });
    const manager = createManager({
      getVersion: vi.fn().mockResolvedValue('2.3.0'),
      getLifecycleActions,
      getLifecycleForWorkflowAction,
    });

    const view = await manager.getScopeLifecycleView();
    expect(getLifecycleActions).toHaveBeenCalledTimes(1);
    expect(view.configuredHooks).toEqual(hooks);
    expect(view.lifecycleError).toBeUndefined();

    await expect(manager.getLifecyclePreviewForAction('propose')).resolves.toEqual({ hooks });
    expect(getLifecycleForWorkflowAction).toHaveBeenCalledTimes(1);
  });

  it('still reports a real invalid lifecycle config on CLI 2.3.0', async () => {
    const getLifecycleActions = vi.fn().mockResolvedValue({
      hooks: [],
      lifecycleError: 'lifecycle hook is invalid',
    });
    const manager = createManager({
      getVersion: vi.fn().mockResolvedValue('2.3.1'),
      getLifecycleActions,
      getLifecycleForWorkflowAction: vi.fn(),
    });

    await expect(manager.getScopeLifecycleView()).resolves.toMatchObject({
      lifecycleError: 'lifecycle hook is invalid',
    });
    expect(getLifecycleActions).toHaveBeenCalledTimes(1);
  });
});
