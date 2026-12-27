import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, expect, it } from 'vitest';

const WEBVIEW_ENTRY_IMPORTS = [
  resolve(__dirname, '../../src/webview/components/Header.tsx'),
  resolve(__dirname, '../../src/shared/workspaceProjectSelector.ts'),
];

const NODE_BUILTIN_IMPORT =
  /(?:from\s+['"](?:os|path|fs|node:os|node:path|node:fs)['"]|require\(\s*['"](?:os|path|fs)['"]\s*\))/;

const WEBVIEW_BUNDLE_FORBIDDEN =
  /(?:require|from)\s*\(\s*['"](?:os|path|fs|node:os|node:path)['"]\s*\)/;

describe('webview bundle excludes node builtins', () => {
  it('webview-reachable source files do not import node builtins', () => {
    for (const filePath of WEBVIEW_ENTRY_IMPORTS) {
      const source = readFileSync(filePath, 'utf8');
      expect(source, filePath).not.toMatch(NODE_BUILTIN_IMPORT);
    }
  });

  it('dist/webview/index.js does not embed node builtin requires', () => {
    const bundlePath = resolve(__dirname, '../../dist/webview/index.js');
    if (!existsSync(bundlePath)) {
      throw new Error(
        'dist/webview/index.js is missing — run `pnpm run build` before this gate test',
      );
    }
    const bundle = readFileSync(bundlePath, 'utf8');
    expect(bundle).not.toMatch(WEBVIEW_BUNDLE_FORBIDDEN);
    expect(bundle).not.toMatch(/\bfrom\s*["']os["']/);
    expect(bundle).not.toMatch(/\bfrom\s*["']path["']/);
  });
});