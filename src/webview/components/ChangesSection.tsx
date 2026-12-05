import React, { useEffect, useMemo, useReducer } from 'react';
import type { ChangeStatusCounts } from '../../shared/changeLifecycle';
import { ChangeInfo, ArchivedChangeInfo } from '../types/messages';
import { ChangeCard } from './ChangeCard';
import { ArchivedChangeCard } from './ArchivedChangeCard';
import { EmptyState } from './EmptyState';
import { ChangeStatusFilter, type LifecycleFilterValue } from './ChangeStatusFilter';
import { ChangeAdvancedFilters } from './ChangeAdvancedFilters';
import { ChangePagination } from './ChangePagination';
import { buildChangeListItems } from '../types/changeList';
import { buildVisibleChangePage } from '../utils/changeListPipeline';
import {
  changesViewReducer,
  DEFAULT_CHANGES_VIEW_STATE,
  maybeClampChangesViewPage,
  type ChangesViewAction,
  type ChangesViewState,
} from '../state/changesViewState';
import { t } from '../../i18n';
import type { WorkflowAction } from '../../shared/workflowCommand';
import type { WorkflowLaunchConfigView } from '../utils/workflowLaunchLabels';
import type { WorkflowActionReceipt } from '../../shared/changeWorkflow';
import { resolveChangeBindingKey } from '../utils/changeBindingKey';
import type { OpenSpecRootBinding, OpenSpecScopeView } from '../types/messages';
import { WorkflowLifecycleBanner } from './WorkflowLifecycleBanner';
import type { LifecycleConfiguredAction } from '../../shared/openspecLifecycle';
import type { ScopeLifecycleView } from '../../shared/openspecLifecycle';
import { ChangeScanRow } from './ChangeScanRow';
import { DashboardRecommendedCard } from './DashboardRecommendedCard';
import {
  selectScanHierarchyFocus,
  type ScanHierarchyFocus,
} from '../utils/dashboardScanHierarchy';

export type ChangesSectionLayout = 'wide' | 'narrow' | 'auto';

interface ChangesSectionProps {
  changes: ChangeInfo[];
  changeStatusCounts: ChangeStatusCounts;
  onOpenChange?: (changeName: string) => void;
  onRequestNewChange?: () => void;
  onCopyFf?: (changeName: string) => void;
  onCopyApply?: (changeName: string) => void;
  onLaunchWorkflow?: (action: WorkflowAction, changeName: string, bindingKey?: string) => void;
  workflowLaunchPendingKeys?: ReadonlySet<string>;
  workflowActionReceipts?: readonly WorkflowActionReceipt[];
  projectBinding?: OpenSpecRootBinding | null;
  archivedItems?: ArchivedChangeInfo[];
  onOpenArchivedChange?: (directoryName: string) => void;
  workflowLaunchConfig?: WorkflowLaunchConfigView | null;
  rootLabel?: string;
  /** Controlled view state for tests / Root persistence. */
  viewState?: ChangesViewState;
  onViewStateChange?: (state: ChangesViewState) => void;
  /**
   * When false, skip persisting a clamped page (e.g. stale old-root data while
   * the selected view Root has already switched).
   */
  allowPageClamp?: boolean;
  layout?: ChangesSectionLayout;
  compact?: boolean;
  /** Opens the bound Changes explorer in an editor panel (Project Sidebar only). */
  onOpenInEditor?: () => void;
  /** A-2 scan hierarchy: compact rows, bottom Recommended card, teaching empty state. */
  scanHierarchy?: boolean;
  onRefresh?: () => void;
  /** E3: CLI healthy and zero active changes — honest title + hint (not init/CLI failure). */
  healthyActiveEmpty?: boolean;
  scope?: Pick<OpenSpecScopeView, 'workflowProfile'>;
  onLaunchOpenspec?: () => void;
  lifecycleError?: string;
  lifecyclePreviews?: ScopeLifecycleView['lifecyclePreviews'];
  configuredLifecycleHooks?: readonly LifecycleConfiguredAction[];
}

function resolveEmptyMessage(
  state: ChangesViewState,
  rootLabel: string | undefined,
  hasDataset: boolean,
  healthyActiveEmpty: boolean,
): { message: string; hint?: string; offerCreate: boolean } {
  const hasQueryOrAttention = state.query.trim().length > 0 || state.attentionOnly;

  if (hasDataset && hasQueryOrAttention) {
    return {
      message: t('dashboard.emptySearchAndFilters'),
      offerCreate: false,
    };
  }

  switch (state.lifecycleStatus) {
    case 'planning':
      return { message: t('dashboard.emptyPlanning'), offerCreate: true };
    case 'ready-to-apply':
      return { message: t('dashboard.emptyReadyToApply'), offerCreate: true };
    case 'applying':
      return { message: t('dashboard.emptyApplying'), offerCreate: true };
    case 'ready-to-verify':
      return { message: t('dashboard.emptyReadyToVerify'), offerCreate: true };
    case 'archived':
      return {
        message: rootLabel
          ? t('dashboard.emptyArchivedInRoot', { root: rootLabel })
          : t('dashboard.emptyArchived'),
        offerCreate: false,
      };
    case 'all':
    default:
      if (!hasDataset) {
        if (healthyActiveEmpty && !hasQueryOrAttention) {
          return {
            message: t('projectSidebar.emptyActive'),
            hint: t('projectSidebar.emptyActiveHint'),
            offerCreate: false,
          };
        }
        return {
          message: rootLabel
            ? t('dashboard.emptyChangesInRoot', { root: rootLabel })
            : t('dashboard.emptyChanges'),
          offerCreate: true,
        };
      }
      return {
        message: t('dashboard.emptySearchAndFilters'),
        offerCreate: false,
      };
  }
}

export const ChangesSection: React.FC<ChangesSectionProps> = ({
  changes,
  changeStatusCounts,
  onOpenChange,
  onRequestNewChange,
  onCopyFf,
  onCopyApply,
  onLaunchWorkflow,
  workflowLaunchPendingKeys,
  workflowActionReceipts = [],
  projectBinding = null,
  archivedItems = [],
  onOpenArchivedChange,
  workflowLaunchConfig,
  rootLabel,
  viewState: controlledViewState,
  onViewStateChange,
  allowPageClamp = true,
  layout = 'auto',
  compact = false,
  onOpenInEditor,
  scanHierarchy = false,
  onRefresh,
  healthyActiveEmpty = false,
  scope,
  onLaunchOpenspec,
  lifecycleError,
  lifecyclePreviews,
  configuredLifecycleHooks,
}) => {
  const [internalState, dispatch] = useReducer(
    changesViewReducer,
    DEFAULT_CHANGES_VIEW_STATE
  );
  const state = controlledViewState ?? internalState;

  const applyAction = (action: ChangesViewAction) => {
    if (controlledViewState) {
      onViewStateChange?.(changesViewReducer(controlledViewState, action));
      return;
    }
    dispatch(action);
  };

  const listItems = useMemo(
    () => buildChangeListItems(changes, compact ? [] : archivedItems),
    [changes, archivedItems, compact]
  );

  const pageResult = useMemo(
    () => buildVisibleChangePage(listItems, state),
    [listItems, state]
  );
  const visibleItems = compact ? listItems : pageResult.items;

  // Persist pipeline-clamped page for the matching Root without resetting filters.
  useEffect(() => {
    if (!controlledViewState || !onViewStateChange) {
      return;
    }
    const clamped = maybeClampChangesViewPage(
      controlledViewState,
      pageResult.page,
      allowPageClamp
    );
    if (clamped) {
      onViewStateChange(clamped);
    }
  }, [
    allowPageClamp,
    controlledViewState,
    onViewStateChange,
    pageResult.page,
  ]);

  const hasDataset = listItems.length > 0;
  const showWide = !compact && (layout === 'wide' || layout === 'auto');
  const showNarrow = !compact && (layout === 'narrow' || layout === 'auto');
  const isNarrowOnly = layout === 'narrow';

  const scanFocus: ScanHierarchyFocus | null = scanHierarchy
    ? selectScanHierarchyFocus(changes, workflowActionReceipts, scope)
    : null;

  const empty = scanHierarchy && !hasDataset && !state.query.trim() && !state.attentionOnly
    ? {
      message: t('dashboard.emptyChangesTeaching'),
      offerCreate: true,
      teaching: true as const,
      title: t('dashboard.emptyChangesTitle'),
    }
    : compact && !hasDataset
      ? {
        message: t('projectSidebar.emptyActive'),
        hint: t('projectSidebar.emptyActiveHint'),
        offerCreate: false,
      }
      : resolveEmptyMessage(state, rootLabel, hasDataset, healthyActiveEmpty);

  const setLifecycle = (lifecycleStatus: LifecycleFilterValue) => {
    applyAction({ type: 'SET_LIFECYCLE_FILTER', lifecycleStatus });
  };

  return (
    <div
      className={scanHierarchy ? 'mb-6 flex min-h-0 flex-1 flex-col' : 'mb-6'}
      data-changes-section
      data-responsive={layout === 'auto' ? 'true' : undefined}
      style={{ containerType: 'inline-size' } as React.CSSProperties}
    >
      {scanHierarchy && (lifecycleError || lifecyclePreviews || configuredLifecycleHooks) && (
        <div className="mb-3 shrink-0" data-testid="project-sidebar-lifecycle-banner">
          <WorkflowLifecycleBanner
            compact
            lifecycleError={lifecycleError}
            lifecyclePreviews={lifecyclePreviews}
            configuredHooks={configuredLifecycleHooks}
          />
        </div>
      )}
      {!scanHierarchy && !compact && layout === 'auto' && (
        <style>{`
          [data-changes-section][data-responsive] [data-layout="wide"] { display: none; }
          [data-changes-section][data-responsive] [data-layout="narrow"] { display: block; }
          @container (min-width: 420px) {
            [data-changes-section][data-responsive] [data-layout="wide"] { display: block; }
            [data-changes-section][data-responsive] [data-layout="narrow"] { display: none; }
          }
        `}</style>
      )}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex min-w-0 items-center gap-1">
          <h2
            className={`font-semibold uppercase tracking-wide ${scanHierarchy ? 'text-[11px]' : 'text-base'}`}
            style={{ color: scanHierarchy ? 'var(--vscode-descriptionForeground)' : 'var(--vscode-foreground)' }}
          >
            {t('dashboard.changes', { count: changeStatusCounts.all })}
          </h2>
          {onOpenInEditor && (
            <button
              type="button"
              data-open-changes-in-editor
              className="codicon codicon-link-external shrink-0 rounded border border-transparent p-0.5 text-base opacity-70 hover:border-[var(--vscode-panel-border)] hover:bg-[var(--vscode-toolbar-hoverBackground)] hover:opacity-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--vscode-focusBorder)]"
              style={{ color: 'var(--vscode-icon-foreground)' }}
              aria-label={t('action.openInEditor')}
              title={t('action.openInEditor')}
              onClick={onOpenInEditor}
            />
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {onLaunchOpenspec && (
            <button
              type="button"
              className="px-2 py-1 text-xs rounded cursor-pointer border focus:outline-none focus:ring-1"
              style={{
                background: 'var(--vscode-button-secondaryBackground)',
                color: 'var(--vscode-button-secondaryForeground)',
                borderColor: 'var(--vscode-panel-border)',
                outlineColor: 'var(--vscode-focusBorder)',
              }}
              aria-label={t('workflow.openspecRouter')}
              title={t('workflow.openspecRouterHint')}
              onClick={onLaunchOpenspec}
            >
              {t('workflow.openspecRouter')}
            </button>
          )}
          {!scanHierarchy && onRequestNewChange && state.lifecycleStatus !== 'archived' && (
            <button
              type="button"
              className="px-2 py-1 text-xs rounded cursor-pointer border-none focus:outline-none focus:ring-1"
              style={{
                background: 'var(--vscode-button-background)',
                color: 'var(--vscode-button-foreground)',
                outlineColor: 'var(--vscode-focusBorder)',
              }}
              aria-label={t('dashboard.createNew')}
              title={t('dashboard.createNew')}
              onClick={onRequestNewChange}
            >
              {t('dashboard.createNew')}
            </button>
          )}
        </div>
      </div>

      {!scanHierarchy && showWide && (
        <div data-layout="wide">
          <ChangeStatusFilter
            variant="segments"
            value={state.lifecycleStatus}
            counts={changeStatusCounts}
            onChange={setLifecycle}
          />
        </div>
      )}

      {!scanHierarchy && showNarrow && (
        <div data-layout="narrow">
          <ChangeStatusFilter
            variant="compact"
            value={state.lifecycleStatus}
            counts={changeStatusCounts}
            onChange={setLifecycle}
          />
        </div>
      )}

      {!scanHierarchy && !compact && (hasDataset || state.query.length > 0 || state.attentionOnly) && (
        <>
          <input
            type="search"
            value={state.query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              applyAction({ type: 'SET_QUERY', query: e.target.value })
            }
            placeholder={t('dashboard.searchPlaceholder')}
            aria-label={t('dashboard.searchLabel')}
            title={t('dashboard.searchLabel')}
            className="w-full mb-3 px-2 py-1.5 text-xs rounded focus:outline-none focus:ring-1"
            style={{
              background: 'var(--vscode-input-background)',
              color: 'var(--vscode-input-foreground)',
              border: '1px solid var(--vscode-input-border)',
              outlineColor: 'var(--vscode-focusBorder)',
            }}
          />
          <ChangeAdvancedFilters
            sort={state.sort}
            attentionOnly={state.attentionOnly}
            needsAttentionCount={changeStatusCounts.needsAttention}
            compact={isNarrowOnly}
            onSortChange={(sort) => applyAction({ type: 'SET_SORT', sort })}
            onAttentionChange={(attentionOnly) =>
              applyAction({ type: 'SET_ATTENTION_FILTER', attentionOnly })
            }
          />
        </>
      )}

      {pageResult.totalItems === 0 ? (
        <EmptyState
          variant={'teaching' in empty && empty.teaching ? 'teaching' : 'default'}
          title={'title' in empty ? empty.title : undefined}
          message={empty.message}
          hint={empty.hint}
          actionLabel={
            empty.offerCreate
              ? (scanHierarchy ? t('dashboard.proposeWithAgent') : t('dashboard.createNew'))
              : undefined
          }
          onAction={empty.offerCreate ? onRequestNewChange : undefined}
          secondaryActionLabel={scanHierarchy && onRefresh ? t('action.refresh') : undefined}
          onSecondaryAction={scanHierarchy ? onRefresh : undefined}
        />
      ) : scanHierarchy ? (
        <div className="flex min-h-0 flex-1 flex-col" data-scan-change-list>
          <div className="min-h-0 flex-1">
            {visibleItems.map((item) =>
              item.kind === 'active' ? (
                <ChangeScanRow
                  key={item.id}
                  change={item.change}
                  highlighted={scanFocus?.change.name === item.change.name
                    && scanFocus?.change.workflowSnapshot?.bindingKey
                      === item.change.workflowSnapshot?.bindingKey}
                  onOpen={onOpenChange}
                  workflowProfile={scope?.workflowProfile}
                />
              ) : null,
            )}
          </div>
          {scanFocus && onOpenChange && onLaunchWorkflow && (
            <DashboardRecommendedCard
              focus={scanFocus}
              scope={scope}
              workflowLaunchConfig={workflowLaunchConfig}
              workflowLaunchPendingKeys={workflowLaunchPendingKeys}
              projectBinding={projectBinding}
              onOpenChange={onOpenChange}
              onLaunchWorkflow={onLaunchWorkflow}
            />
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {visibleItems.map((item) =>
            item.kind === 'active' ? (
              <ChangeCard
                key={item.id}
                change={item.change}
                onClick={onOpenChange}
                onCopyFf={onCopyFf}
                onCopyApply={onCopyApply}
                onLaunchWorkflow={onLaunchWorkflow}
                workflowLaunchConfig={workflowLaunchConfig}
                workflowLaunchPendingKeys={workflowLaunchPendingKeys}
                projectBinding={projectBinding}
                workflowProfile={scope?.workflowProfile}
                workflowLaunchFailureHint={(() => {
                  const bindingKey = resolveChangeBindingKey(item.change, projectBinding);
                  if (!bindingKey) return null;
                  const failed = workflowActionReceipts.find((receipt) =>
                    receipt.changeName === item.change.name
                    && receipt.bindingKey === bindingKey
                    && receipt.status === 'failed'
                    && receipt.message,
                  );
                  return failed?.message ? { message: failed.message } : null;
                })()}
              />
            ) : (
              <ArchivedChangeCard
                key={item.id}
                archive={item.archive}
                onOpen={onOpenArchivedChange}
              />
            )
          )}
        </div>
      )}

      {!scanHierarchy && !compact && (
        <ChangePagination
          page={pageResult.page}
          pageSize={state.pageSize}
          totalItems={pageResult.totalItems}
          totalPages={pageResult.totalPages}
          startIndex={pageResult.startIndex}
          endIndex={pageResult.endIndex}
          compact={isNarrowOnly}
          onPageChange={(page) => applyAction({ type: 'SET_PAGE', page })}
          onPageSizeChange={(pageSize) =>
            applyAction({ type: 'SET_PAGE_SIZE', pageSize })
          }
        />
      )}
    </div>
  );
};
