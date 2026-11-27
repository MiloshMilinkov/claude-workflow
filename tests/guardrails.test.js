// Tests for global/hooks/guardrails.js. Run: node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert');
const { decide } = require('../global/hooks/guardrails.js');

const run = (tool_name, tool_input) => decide({ tool_name, tool_input })?.permissionDecision ?? 'allow';

const commands = {
  deny: [
    // reading secret files
    'cat .env',
    'type .env.local',
    'Get-Content -Path .\\.env',
    'head -5 ~/.ssh/id_ed25519',
    'grep KEY .dev.vars',
    'cat certs/*.pem',
    'cat .e*',
    'cat .*',
    'echo "$(cat .env)"',
    'echo $(cat .env)',
    'node app.js < .env',
    'git show HEAD:.env',
    'bash -c "cat .env"',
    'find . -name .env -exec cat {} \\;',
    'cp .env /tmp/x',
    'FOO=1 sudo cat .env',
    'cat .env | base64',
    'Select-String -Path .env -Pattern KEY',
    'echo $(<.env)',
    "[IO.File]::ReadAllText('.env')",
    'F=.env; cat $F',
    "bash <<'EOF'\ncat .env\nEOF",
    "python - <<'PY'\nprint(open('.env').read())\nPY",
    'git commit -F .env',
    'git commit --file=.env',
    'echo \\"; cat .env; echo \\"',
    'find . -name .env | xargs cat',
    'ls .env | xargs cat',
    // skipping git hooks
    'git commit -n -m wip',
    'git commit -anm wip',
    'git commit --no-verify -m wip',
    'git commit --no-veri -m wip',
    'git -C repo commit -n -m wip',
    'git push --no-verify',
    'git merge --no-verify feature',
    // turning the global hooks off
    'git config core.hooksPath /dev/null',
    'git config --global --unset core.hooksPath',
    'git -c core.hooksPath=x commit -m wip',
    'GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=x git commit -m wip',
    'echo "[core] hooksPath = x" >> .git/config',
    // force pushes
    'git push -f',
    'git push --force-with-lease origin main',
    'git push origin +main',
    'git push -uf origin main',
    'git push --forc',
    'cd repo && git push --force',
  ],
  ask: [
    'rm ~/.githooks/pre-commit',
    'mv ~/.githooks ~/.githooks.off',
    'echo {} > ~/.claude/settings.json',
    'Remove-Item $env:USERPROFILE\\.claude\\hooks\\guardrails.js',
    'sed -i s/x/y/ ~/.gitconfig',
  ],
  allow: [
    'ls -la .env*',
    'test -f .env && echo yes',
    'cp .env.example .env',
    'echo ".env" >> .gitignore',
    'printf "%s\\n" .env .dev.vars >> .gitignore',
    'git check-ignore -q .env',
    'git rm --cached .env',
    'git commit -m "Ignore .env files"',
    "git commit -m \"$(cat <<'EOF'\nIgnore .env and keys\nEOF\n)\"",
    "cat > notes.txt <<'EOF'\nignore .env\nEOF",
    'git commit -m "Ignore .env" -- .gitignore',
    'test -f .env || echo missing',
    'grep -n "\\.env" .gitignore',
    'rg -n .env .gitignore',
    'cat .env.example',
    'Get-Content .dev.vars.example',
    'jq .key package.json',
    'ls *',
    'git config --global --get core.hooksPath',
    'git config core.hooksPath',
    'rg hooksPath scripts',
    'git -c core.hooksPath=x log',
    'cat ~/.claude/settings.json',
    'ls ~/.githooks 2>/dev/null',
    'git push origin main',
    'git push -u origin feature',
    'git commit -m "-n is fine in a message"',
    'git commit -uno -m wip',
    'git log --oneline',
    'npm test',
  ],
};

for (const [want, list] of Object.entries(commands)) {
  for (const command of list) {
    test(`${want}: ${command}`, () => assert.strictEqual(run('Bash', { command }), want));
  }
}

test('PowerShell commands get the same checks', () => {
  assert.strictEqual(run('PowerShell', { command: 'Get-Content .env' }), 'deny');
  assert.strictEqual(run('PowerShell', { command: 'Get-Content "C:\\temp\\" ; cat .env' }), 'deny');
});

test('a missing tool_input is not an error', () => {
  assert.strictEqual(run('Bash', null), 'allow');
});

test('editing a guardrail file asks the user', () => {
  for (const file_path of ['C:/Users/me/.claude/settings.json', 'C:\\Users\\me\\.githooks\\pre-commit',
    'D:/x/.git/config', '/home/me/.config/git/ignore']) {
    assert.strictEqual(run('Edit', { file_path }), 'ask', file_path);
  }
  assert.strictEqual(run('Write', { file_path: 'D:/x/src/app.js' }), 'allow');
  assert.strictEqual(run('Write', { file_path: 'D:/Projects/claude-workflow/global/settings.json' }), 'allow');
});
