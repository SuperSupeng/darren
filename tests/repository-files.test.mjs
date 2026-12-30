import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import test from 'node:test';

const checkout = { skip: !existsSync('.git') };

test('project rules keep local settings and design drafts out of Git', checkout, () => {
  const local = [
    '.claude/settings.local.json', '.env.local', '.env.production',
    'docs/cloud-studio.md', 'docs/cloud-studio-garden.md', 'docs/internal/notes.md',
    'output/review.png', 'local-assets/original.png', 'generated_images/draft.png',
  ];
  const shared = ['.env.example', 'docs/architecture.md', 'src/app/[locale]/build/page.tsx'];
  const ignored = execFileSync('git', [
    '-c', 'core.excludesFile=', 'check-ignore', '--no-index', '--stdin', '-z',
  ], { input: [...local, ...shared, ''].join('\0'), encoding: 'utf8' });
  assert.deepEqual(ignored.split('\0').filter(Boolean), local);
});

test('no files ignored by project rules are tracked, even after a forced add', checkout, () => {
  const tracked = execFileSync('git', [
    'ls-files', '--cached', '--ignored', '--exclude-per-directory=.gitignore', '-z',
  ], { encoding: 'utf8' });
  assert.deepEqual(tracked.split('\0').filter(Boolean), []);
});
