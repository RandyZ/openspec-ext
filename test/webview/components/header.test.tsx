import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Header, type HeaderProps } from '../../../src/webview/components/Header';
import { setLocale } from '../../../src/i18n';

type ActionButton = React.ReactElement<HeaderProps & {
  'aria-describedby'?: string;
  'aria-label'?: string;
  'aria-pressed'?: boolean;
  'data-project-action'?: string;
  disabled?: boolean;
  onClick?: () => void;
  title?: string;
}>;

function collectProjectActionButtons(node: React.ReactNode): ActionButton[] {
  if (Array.isArray(node)) return node.flatMap(collectProjectActionButtons);
  if (!React.isValidElement(node)) return [];

  const props = node.props as { children?: React.ReactNode; 'data-project-action'?: string };
  const children = React.Children.toArray(props.children).flatMap(collectProjectActionButtons);
  return node.type === 'button' && props['data-project-action']
    ? [node as ActionButton]
    : children;
}

function createProjectHeader(overrides: Partial<HeaderProps> = {}): React.ReactElement {
  return Header({
    onRefresh: vi.fn(),
    loading: false,
    project: { id: '/projects/current', label: 'Current Project', projectPath: '/projects/current' },
    ...overrides,
  }) as React.ReactElement;
}

describe('Project-first Header', () => {
  afterEach(() => setLocale('en'));

  it('renders the three nav rows in a vertical list (not tablist tiles)', () => {
    const html = renderToStaticMarkup(
      <Header
        onRefresh={vi.fn()}
        onNewChange={vi.fn()}
        loading={false}
        project={{ id: '/projects/current', label: 'Current Project', projectPath: '/projects/current' }}
        onOpenSpecs={vi.fn()}
        onOpenWorksets={vi.fn()}
        onOpenDashboard={vi.fn()}
        activeProjectTab="specs"
      />
    );

    expect(html).toContain('data-project-nav-list');
    expect(html).not.toContain('data-project-action-grid');
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain('data-project-action="changes"');
    expect(html).toContain('aria-pressed="true"');
    expect(html.indexOf('data-project-action="dashboard"')).toBeLessThan(
      html.indexOf('data-project-action="specs"'),
    );
    expect(html.indexOf('data-project-action="specs"')).toBeLessThan(
      html.indexOf('data-project-action="worksets"'),
    );
  });

  it('keeps the Worksets row visible and disabled when navigation is unavailable', () => {
    const html = renderToStaticMarkup(
      <Header
        onRefresh={vi.fn()}
        onNewChange={vi.fn()}
        loading={false}
        project={{ id: '/projects/current', label: 'Current Project', projectPath: '/projects/current' }}
        onOpenSpecs={vi.fn()}
        activeProjectTab="changes"
      />
    );

    expect(html).toMatch(/data-project-action="worksets"[^>]*disabled/);
    expect(html).toMatch(/No trusted Workset membership|Worksets unavailable/i);
  });

  it('renders compact nav rows with short labels, badges, and trailing cues', () => {
    const header = createProjectHeader({
      onOpenSpecs: vi.fn(),
      onOpenWorksets: vi.fn(),
      onOpenDashboard: vi.fn(),
      worksetCount: 2,
      specsCount: 12,
      activeProjectTab: 'specs',
    });
    const buttons = collectProjectActionButtons(header);

    expect(buttons).toHaveLength(3);
    expect(buttons.map((button) => button.props['aria-label'])).toEqual([
      'Project Dashboard · Open in Editor',
      'Specs',
      'Browse Workset Projects (2)',
    ]);
    expect(buttons.map((button) => button.props['aria-pressed'])).toEqual([undefined, true, false]);
    expect(renderToStaticMarkup(header)).toContain('Project Dashboard');
    expect(renderToStaticMarkup(header)).toContain('Workset Projects');
    expect(renderToStaticMarkup(header)).toContain('codicon-link-external');
    expect(renderToStaticMarkup(header)).toContain('codicon-chevron-right');
    expect(renderToStaticMarkup(header)).not.toContain('data-project-action-supporting');
  });

  it('includes an explicit Editor cue in the Dashboard accessible name', () => {
    const header = createProjectHeader({
      onOpenDashboard: vi.fn(),
    });
    const dashboard = collectProjectActionButtons(header).find(
      (button) => button.props['data-project-action'] === 'dashboard',
    );

    expect(dashboard?.props['aria-label']).toContain('Editor');
  });

  it('gives unavailable Worksets a complete reason and prevents navigation', () => {
    const onOpenWorksets = vi.fn();
    const header = createProjectHeader({
      onOpenSpecs: vi.fn(),
      onOpenDashboard: vi.fn(),
      worksetCount: 0,
      activeProjectTab: 'changes',
    });
    const worksets = collectProjectActionButtons(header).find(
      (button) => button.props['data-project-action'] === 'worksets',
    );

    expect(worksets).toBeDefined();
    expect(worksets?.props.disabled).toBe(true);
    expect(worksets?.props['aria-describedby']).toBeDefined();
    expect(worksets?.props.title).toContain('No trusted Workset membership available');
    expect(worksets?.props.onClick).toBeUndefined();
    if (worksets && !worksets.props.disabled) worksets.props.onClick?.();
    expect(onOpenWorksets).not.toHaveBeenCalled();
  });

  it('explains a capability-gated Worksets tab with the upgrade notice', () => {
    const header = createProjectHeader({
      worksetsCapabilityAvailable: false,
    });
    const worksets = collectProjectActionButtons(header).find(
      (button) => button.props['data-project-action'] === 'worksets',
    );

    expect(worksets?.props.disabled).toBe(true);
    expect(worksets?.props.title).toContain('Stores and worksets require OpenSpec 1.5.0 or newer.');
  });

  it('keeps Worksets available for zero worksets when an open handler exists', () => {
    const onOpenWorksets = vi.fn();
    const header = createProjectHeader({
      onOpenWorksets,
      worksetCount: 0,
      worksetsCapabilityAvailable: true,
    });
    const worksets = collectProjectActionButtons(header).find(
      (button) => button.props['data-project-action'] === 'worksets',
    );

    expect(worksets?.props.disabled).toBe(false);
    expect(worksets?.props.title).toContain('Browse Workset Projects');
    worksets?.props.onClick?.();
    expect(onOpenWorksets).toHaveBeenCalledTimes(1);
  });

  it('opens Dashboard in its Editor route without changing the selected local view', () => {
    const onOpenDashboard = vi.fn();
    const header = createProjectHeader({
      onOpenSpecs: vi.fn(),
      onOpenWorksets: vi.fn(),
      onOpenDashboard,
      worksetCount: 1,
      activeProjectTab: 'specs',
    });
    const buttons = collectProjectActionButtons(header);
    const dashboard = buttons.find((button) => button.props['data-project-action'] === 'dashboard');

    expect(dashboard?.props['aria-pressed']).toBeUndefined();
    dashboard?.props.onClick?.();
    expect(onOpenDashboard).toHaveBeenCalledTimes(1);
    expect(buttons.find((button) => button.props['data-project-action'] === 'specs')?.props['aria-pressed'])
      .toBe(true);
  });

  it('keeps project identity and explorer navigation in separate vertical regions', () => {
    const html = renderToStaticMarkup(
      <Header
        onRefresh={vi.fn()}
        onNewChange={vi.fn()}
        loading={false}
        project={{ id: '/projects/long-project', label: 'long-project', projectPath: '/projects/long-project' }}
        binding={{
          projectId: '/projects/long-project',
          commandCwd: '/projects/long-project',
          rootPath: '/projects/long-project',
          rootSource: 'nearest',
        }}
        onOpenSpecs={vi.fn()}
      />
    );

    expect(html).toContain('aria-label="Current Project"');
    expect(html).toContain('data-project-identity');
    expect(html).toContain('data-project-navigation');
    expect(html.indexOf('data-project-identity')).toBeLessThan(html.indexOf('data-project-navigation'));
    expect(html).toContain('data-project-navigation="true"');
  });

  it('exposes Worksets with a short visible label and descriptive accessible name', () => {
    const html = renderToStaticMarkup(
      <Header
        onRefresh={vi.fn()}
        onNewChange={vi.fn()}
        loading={false}
        project={{ id: '/projects/current', label: 'Current Project', projectPath: '/projects/current' }}
        onOpenWorksets={vi.fn()}
        worksetCount={1}
      />
    );

    expect(html).toContain('Workset Projects');
    expect(html).toContain('data-project-action="worksets"');
    expect(html).toContain('aria-label="Browse Workset Projects (1)"');
    expect(html).toContain('title="Browse Workset Projects"');
    expect(html.indexOf('data-project-identity')).toBeLessThan(html.indexOf('Workset Projects'));
  });

  it('keeps plain text for a single workspace candidate (AC-1)', () => {
    const html = renderToStaticMarkup(
      <Header
        onRefresh={vi.fn()}
        loading={false}
        project={{ id: '/ws/a', label: 'Only Project', projectPath: '/ws/a' }}
        workspaceProjects={[{ path: '/ws/a', label: 'Only Project' }]}
        onSelectWorkspaceProject={vi.fn()}
      />,
    );

    expect(html).not.toContain('data-project-workspace-select');
    expect(html).toContain('Only Project');
  });

  it('renders a full-width workspace select for multiple candidates (AC-2)', () => {
    const html = renderToStaticMarkup(
      <Header
        onRefresh={vi.fn()}
        loading={false}
        project={{ id: '/ws/a', label: 'Project A', projectPath: '/ws/a' }}
        binding={{
          projectId: '/ws/a',
          commandCwd: '/ws/a',
          rootPath: '/ws/a',
          rootSource: 'nearest',
        }}
        workspaceProjects={[
          { path: '/ws/a', label: 'Project A' },
          { path: '/ws/b', label: 'Project B' },
        ]}
        onSelectWorkspaceProject={vi.fn()}
      />,
    );

    expect(html).toContain('data-project-workspace-select');
    expect(html).toContain('aria-label="Switch current project"');
    expect(html).toContain('title="Project A — /ws/a"');
    expect(html).toContain('w-full min-w-0 truncate');
    expect(html).toContain('--vscode-dropdown-background');
    expect(html).toContain('nearest: /ws/a');
    expect(html).toContain('<option');
    expect(html).toContain('Project B');
  });

  it('prepends a Workset-labelled current project when it is outside workspace candidates', () => {
    const html = renderToStaticMarkup(
      <Header
        onRefresh={vi.fn()}
        loading={false}
        project={{ id: '/ext', label: 'Remote', projectPath: '/ext/remote' }}
        workspaceProjects={[
          { path: '/ws/a', label: 'Project A' },
          { path: '/ws/b', label: 'Project B' },
        ]}
        onSelectWorkspaceProject={vi.fn()}
      />,
    );

    expect(html.indexOf('Remote (Workset)')).toBeLessThan(html.indexOf('Project A'));
  });

  it('disables the select and shows switching copy while project-switch is in flight', () => {
    const html = renderToStaticMarkup(
      <Header
        onRefresh={vi.fn()}
        loading={true}
        loadingReason="project-switch"
        activity={{ kind: 'project-switch', targetProjectPath: '/ws/b' }}
        project={{ id: '/ws/a', label: 'Project A', projectPath: '/ws/a' }}
        workspaceProjects={[
          { path: '/ws/a', label: 'Project A' },
          { path: '/ws/b', label: 'Project B' },
        ]}
        onSelectWorkspaceProject={vi.fn()}
      />,
    );

    expect(html).toMatch(/<select[^>]*disabled/);
    expect(html).toContain('data-project-workspace-select');
    expect(html).toContain('data-project-switching-status');
    expect(html).toContain('Switching…');
  });

  it('translates workspace switch strings in zh-cn', () => {
    setLocale('zh-cn');
    const html = renderToStaticMarkup(
      <Header
        onRefresh={vi.fn()}
        loading={true}
        loadingReason="project-switch"
        activity={{ kind: 'project-switch', targetProjectPath: '/ws/b' }}
        project={{ id: '/ws/a', label: 'A', projectPath: '/ws/a' }}
        workspaceProjects={[
          { path: '/ws/a', label: 'A' },
          { path: '/ws/b', label: 'B' },
        ]}
        onSelectWorkspaceProject={vi.fn()}
      />,
    );

    expect(html).toContain('aria-label="切换当前项目"');
    expect(html).toContain('切换中…');
  });

  it('translates nav labels and keeps long copy in tooltips', () => {
    setLocale('zh-cn');
    const html = renderToStaticMarkup(
      <Header
        onRefresh={vi.fn()}
        onNewChange={vi.fn()}
        loading={false}
        project={{ id: '/projects/current', label: 'Current Project', projectPath: '/projects/current' }}
        onOpenSpecs={vi.fn()}
        onOpenDashboard={vi.fn()}
        onOpenWorksets={vi.fn()}
        worksetCount={4}
      />
    );

    expect(html).toContain('aria-label="项目导航"');
    expect(html).toContain('项目仪表盘');
    expect(html).toContain('Workset 项目');
    expect(html).toContain('title="浏览本地 Spec"');
    expect(html).toContain('title="在编辑器中打开项目仪表盘"');
    expect(html).not.toContain('aria-label="Project navigation"');
  });
});
