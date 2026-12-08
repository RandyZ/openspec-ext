import * as vscode from 'vscode';
import { t } from '../../i18n';
import { logger } from './logger';

const DEFAULT_TOAST_MAX = 140;

export function summarizeMessageForToast(text: string, maxLen = DEFAULT_TOAST_MAX): string {
  const oneLine = text.replace(/\s+/g, ' ').trim();
  if (oneLine.length <= maxLen) return oneLine;
  return `${oneLine.slice(0, Math.max(0, maxLen - 1))}…`;
}

export interface RecoverableUserMessageOptions {
  /** Short text for VS Code toast / notification center. */
  toastMessage: string;
  /** Full text (logged and shown via actions). */
  detailMessage: string;
  logMessage?: string;
  severity?: 'warning' | 'error';
}

async function handleRecoverableAction(
  selection: string | undefined,
  detailMessage: string,
): Promise<void> {
  if (!selection) return;
  const showLabel = t('notification.showFullMessage');
  const copyLabel = t('notification.copyFullMessage');
  const outputLabel = t('notification.openOutputChannel');
  if (selection === showLabel) {
    const doc = await vscode.workspace.openTextDocument({
      content: detailMessage,
      language: 'plaintext',
    });
    await vscode.window.showTextDocument(doc, { preview: false });
    return;
  }
  if (selection === copyLabel) {
    await vscode.env.clipboard.writeText(detailMessage);
    void vscode.window.showInformationMessage(t('notification.copiedFullMessage'));
    return;
  }
  if (selection === outputLabel) {
    logger.show();
    logger.info(`--- full message ---\n${detailMessage}`);
  }
}

/**
 * VS Code truncates long notification text. Keep toast short; full text via log + actions.
 */
export function showRecoverableUserMessage(options: RecoverableUserMessageOptions): void {
  const {
    toastMessage,
    detailMessage,
    logMessage,
    severity = 'warning',
  } = options;
  logger.warn(logMessage ?? toastMessage);
  if (detailMessage !== toastMessage) {
    logger.info(detailMessage);
  }

  const showLabel = t('notification.showFullMessage');
  const copyLabel = t('notification.copyFullMessage');
  const outputLabel = t('notification.openOutputChannel');
  const show =
    severity === 'error'
      ? vscode.window.showErrorMessage.bind(vscode.window)
      : vscode.window.showWarningMessage.bind(vscode.window);

  void show(toastMessage, showLabel, copyLabel, outputLabel).then((picked) =>
    handleRecoverableAction(picked, detailMessage),
  );
}