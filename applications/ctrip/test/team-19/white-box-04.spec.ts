// requirements: REQ-3.8, REQ-3.9
// Workbench bridge for backend unit tests; displayed browser coverage does NOT
// include the separate Python subprocess. No browser-clock/server-clock mixing.
import { test, expect, type TestInfo } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

async function runBackendCase(method: string, info: TestInfo) {
  let root = process.cwd();
  const relative = 'applications/ctrip/test/team-19/white-box-04.py';
  while (!existsSync(resolve(root, relative))) {
    const parent = dirname(root);
    if (parent === root) throw new Error('Run from the complete course repository; white-box-04.py is required.');
    root = parent;
  }
  // The workbench strips WHITEBOX_PYTHON from its test worker environment.
  // TEAM19_PYTHON can override discovery without changing the teacher tool.
  const candidates: [string, string[]][] = process.env.TEAM19_PYTHON
    ? [[process.env.TEAM19_PYTHON, []]]
    : [['python', []], ['python3', []], ['py', ['-3']]];
  let python: [string, string[]] | undefined;
  for (const candidate of candidates) {
    const probe = spawnSync(candidate[0], [...candidate[1], '-c',
      'import sys,sqlite3; sys.exit(0 if sys.version_info >= (3,8) else 1)'],
      { encoding: 'utf8', windowsHide: true, timeout: 5000 });
    if (probe.status === 0) { python = candidate; break; }
  }
  if (!python) throw new Error('No Python 3.8+ with SQLite. Set TEAM19_PYTHON before starting the workbench.');
  const result = spawnSync(python[0], [...python[1], '-B', resolve(root, relative),
    `PaymentDeadlineTests.${method}`],
    { encoding: 'utf8', windowsHide: true, timeout: 10000 });
  const output = `${result.stdout || ''}\n${result.stderr || ''}`;
  console.log(output);
  await info.attach('backend-unittest-output', { body: output, contentType: 'text/plain' });
  if (result.error) throw result.error;
  // Distinguish an assertion failure from a missing file/interpreter/import.
  expect(output, 'Python unit test must actually execute').toContain('Ran 1 test');
  expect(output, 'Python unit test must not have an environment error').not.toContain('ERROR:');
  expect(result.status, `Backend requirement assertion:\n${output}`).toBe(0);
}

test('Team 19: expired order must reject direct payment', async ({ page }, info) => {
  await page.goto('/');
  await runBackendCase('test_expired_order_cannot_be_paid_without_intermediate_read', info);
});
