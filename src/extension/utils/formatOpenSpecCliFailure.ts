import { OpenSpecCliError } from '../services/types';

const MAX_IO_EXCERPT = 4000;

function excerpt(text: string): string {
  const trimmed = text.trim();
  if (trimmed.length <= MAX_IO_EXCERPT) return trimmed;
  return `${trimmed.slice(0, MAX_IO_EXCERPT)}…`;
}

/**
 * Single-line detail for OpenSpec output channel logs when a CLI invocation fails.
 */
export function formatOpenSpecCliFailureDetail(
  error: unknown,
  commandParts: readonly string[],
): string {
  const command = commandParts.join(' ');
  if (error instanceof OpenSpecCliError) {
    const stderr = excerpt(error.stderr ?? '');
    const stdout = excerpt(error.stdout ?? '');
    const parts = [
      `command=${command}`,
      `exitCode=${error.exitCode}`,
    ];
    if (stderr) parts.push(`stderr=${JSON.stringify(stderr)}`);
    if (stdout) parts.push(`stdout=${JSON.stringify(stdout)}`);
    return parts.join(' ');
  }
  const message = error instanceof Error ? error.message : String(error);
  return `command=${command} error=${JSON.stringify(message)}`;
}