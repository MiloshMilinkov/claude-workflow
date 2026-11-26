// PostToolUse hook: when a file mirrored in claude-workflow changes, remind
// Claude to run that repo's sync script. The mirrored paths come from the
// repo's scripts/mirror.json, the same list sync.sh uses.
const fs = require('fs');
const { posix } = require('path');

const REPO = 'D:/Projects/claude-workflow';
const norm = (p) => p.replace(/\\/g, '/').toLowerCase();
const home = norm(process.env.USERPROFILE || process.env.HOME || '');

let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let path, mirror;
  try {
    path = norm(JSON.parse(raw).tool_input?.file_path || '');
    mirror = JSON.parse(fs.readFileSync(`${REPO}/scripts/mirror.json`, 'utf8'));
  } catch {
    return;
  }
  const roots = mirror.map(({ src }) =>
    src.startsWith('~/') ? `${home}/${norm(src.slice(2))}` : norm(posix.join(REPO, src))
  );
  if (!path || !roots.some((r) => path === r || path.startsWith(`${r}/`))) return;
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PostToolUse',
        additionalContext: `This file is mirrored in ${REPO}. Before you finish, run \`bash scripts/sync.sh\` there, review the diff, and commit it (push only when asked).`,
      },
    })
  );
});
