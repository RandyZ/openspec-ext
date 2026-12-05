/**
 * Workflow-layer handler: produces the prompt for a modern OpenSpec skill command.
 * OpenSpec skills are self-contained — they read context files, tasks,
 * and instructions via CLI. The prompt only needs command + change name.
 */

import { buildWorkflowCommand } from '../../shared/workflowCommand';

export type FlowType = 'apply';

export interface GetPromptForFlowParams {
  flow: FlowType;
  changeName: string;
  taskIndex?: number;
  taskText?: string;
  contextFiles?: string[];
  workspaceRoot: string;
  commandTarget?: Parameters<typeof buildWorkflowCommand>[0]['target'];
}

export async function getPromptForFlow(
  params: GetPromptForFlowParams,
  _cliService: unknown,
): Promise<string> {
  return buildWorkflowCommand({
    action: params.flow,
    changeName: params.changeName,
    target: params.commandTarget ?? 'generic',
  });
}
