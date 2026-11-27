// PreToolUse hook: the guardrails that settings.json deny rules can't express.
//   deny: shell commands that read secret files, skip git hooks (--no-verify,
//         git commit -n), change core.hooksPath, or force-push (--force, -f, +ref)
//   ask:  any change to the files that hold the guardrails (Claude settings and
//         hooks, global git hooks, git config)
// These are pattern checks. They catch the usual ways, not every way: this is not a sandbox.

const SECRET_MSG = 'Guardrail: this command could read a secret file (.env, .dev.vars, keys, credentials). Ask the user to check it themselves. For other files, use the Read, Grep or Glob tools.';
const NO_VERIFY_MSG = 'Guardrail: skipping git hooks (--no-verify, git commit -n) also skips the gitleaks secret check. Ask the user to run it themselves.';
const HOOKS_PATH_MSG = 'Guardrail: changing core.hooksPath turns off the global git hooks, including the gitleaks secret check. Ask the user.';
const FORCE_MSG = 'Guardrail: force pushes (--force, -f, +branch) are blocked. Ask the user to run it themselves.';
const GUARD_FILE_MSG = 'This changes a guardrail file (Claude settings or hooks, git hooks or git config), so the user approves it.';

const SECRET = [
  /^\.env(\..+)?$/,
  /^\.dev\.vars(\..+)?$/,
  /.\.(pem|key|p12|pfx)$/,
  /^(\.?credentials.*|service-account.*)\.json$/,
  /^id_(rsa|dsa|ecdsa|ed25519)$/,
];
const NOT_SECRET = /\.(example|sample|template)$/;
// Names a glob such as `.e*` or `*.pem` is checked against.
const SAMPLES = ['.env', '.env.local', '.dev.vars', 'a.pem', 'a.key', 'a.p12', 'a.pfx',
  '.credentials.json', 'credentials.json', 'service-account.json', 'id_rsa', 'id_ed25519'];
const GUARD_PATHS = /\.claude\/(settings|hooks)|\.githooks|\.config\/git\b|\.gitconfig|\.git\/(config|hooks)/;

// Commands that list or test files: they neither print content nor change anything.
const LISTING = ['ls', 'dir', 'gci', 'get-childitem', 'stat', 'test', '[', '[[', 'test-path'];
const GIT_LISTING = ['status', 'ls-files', 'check-ignore'];
// Allowed to name a secret file: they never print its content.
const NAME_ONLY = new Set([...LISTING, 'echo', 'printf', 'write-output', 'write-host', 'touch', 'chmod', 'find']);
const GIT_NAME_ONLY = new Set([...GIT_LISTING, 'rm', 'commit']);
const COPY = new Set(['cp', 'mv', 'copy', 'move', 'copy-item', 'move-item', 'cpi', 'mi']);
const SEARCH = new Set(['grep', 'egrep', 'rg', 'findstr']); // first argument is the pattern
// Allowed to touch a guardrail file: they never change it.
const READ_ONLY = new Set([...LISTING, 'cat', 'type', 'get-content', 'gc', 'head', 'tail', 'less', 'more',
  'diff', 'cmp', 'wc', 'file', 'select-string', 'sls', ...SEARCH]);
const GIT_READ_ONLY = new Set([...GIT_LISTING, 'diff', 'log', 'show', 'blame', 'grep']);
const WRAPPERS = new Set(['sudo', 'command', 'builtin', 'exec', 'nohup', 'time', 'env']);
// Short options per git subcommand: the one that skips hooks or forces, the ones whose
// value may be the next word, and the ones whose value is always attached (-uno).
const SHORT = {
  commit: { bad: 'n', msg: NO_VERIFY_MSG, value: 'mFcCt', attached: 'uS' },
  push: { bad: 'f', msg: FORCE_MSG, value: 'o', attached: '' },
};
// Long git options that take the next word as their value.
const LONG_VALUE = new Set(['message', 'file', 'author', 'date', 'template', 'trailer', 'reuse-message',
  'reedit-message', 'fixup', 'squash', 'cleanup', 'push-option', 'repo', 'receive-pack', 'exec']);

const norm = (s) => String(s || '').replace(/\\/g, '/').toLowerCase();
const verbName = (t) => norm(t).split('/').pop().replace(/\.exe$/, '');
const result = (decision, reason) =>
  ({ hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: reason });

// A shell or interpreter on the line: a heredoc it reads is code, not text.
const INTERPRETER = /(^|[\s|;&(])((ba|z|da|k)?sh|pwsh|powershell|cmd|node|deno|bun|python[\d.]*|py|perl|ruby|php|source|eval|xargs)(\.exe)?(?=[\s|;&)]|$)/i;

// Bodies of quoted heredocs (<<'EOF') are plain text, such as a commit message.
function stripHeredocs(cmd) {
  let end = null;
  return cmd.split('\n').filter((line) => {
    if (end) {
      if (line.trim() === end) end = null;
      return false;
    }
    const m = line.match(/<<-?\s*(['"])([\w-]+)\1/);
    if (m && !INTERPRETER.test(line)) end = m[2];
    return true;
  }).join('\n');
}

// Split on ; | & ( ) and newlines outside quotes, keeping 2>&1 and &> whole.
// esc: backslash escapes the next character (bash, not PowerShell).
function segments(cmd, esc) {
  const out = [];
  let cur = '', quote = '';
  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i];
    if (esc && c === '\\' && quote !== "'") {
      cur += c + (cmd[++i] ?? '');
      continue;
    }
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (';|()\n'.includes(c) || (c === '&' && cmd[i - 1] !== '>' && cmd[i + 1] !== '>')) {
      out.push(cur);
      cur = '';
      continue;
    }
    cur += c;
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
}

const BASH_TOKEN = /(?:"(?:\\.|[^"\\])*"|'[^']*'|\\.|[^\s"'\\])+/g;
const PLAIN_TOKEN = /(?:"[^"]*"|'[^']*'|[^\s"'])+/g;
const tokens = (seg, esc) => (seg.match(esc ? BASH_TOKEN : PLAIN_TOKEN) || [])
  .map((t) => t.replace(/"((?:\\.|[^"\\])*)"|'([^']*)'/g, '$1$2'));

const globRe = (glob) => new RegExp('^' + glob.replace(/\[[^\]]*\]|./g, (t) =>
  t === '*' ? '.*' : t === '?' || t.length > 1 ? '.' : t.replace(/[.+^${}()|[\]\\]/, '\\$&')) + '$');

function isSecret(word) {
  const name = word.split('/').pop();
  if (!name || NOT_SECRET.test(name)) return false;
  if (!/[*?[]/.test(name)) return SECRET.some((re) => re.test(name));
  if (/^[*.]*$/.test(name) && name !== '.*') return false; // *, **, *.*: too broad to judge
  const re = globRe(name);
  return SAMPLES.some((s) => re.test(s) && (name[0] === '.' || s[0] !== '.'));
}

const mentionsSecret = (tok) => (norm(tok).match(/[^\s'"`;|&<>(){}=$,:]+/g) || []).some(isSecret);

// An unquoted > that isn't 2>&1 or a redirect to /dev/null or $null.
const writes = (seg) => />/.test(seg.replace(/"[^"]*"|'[^']*'/g, '')
  .replace(/\d?>\s*(&\d|\/dev\/null|nul|\$null)\b/gi, ''));

// Drop leading VAR=value assignments and wrappers such as sudo.
function command(toks) {
  let i = 0;
  while (i < toks.length && (/^[a-z_]\w*=/i.test(toks[i]) || WRAPPERS.has(verbName(toks[i])))) i++;
  return toks.slice(i);
}

// git's own options come before the subcommand; -C, -c and friends take a value.
function gitSub(args) {
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (['-c', '-C', '--git-dir', '--work-tree', '--namespace', '--config-env'].includes(a)) i++;
    else if (!a.startsWith('-')) return { sub: a.toLowerCase(), rest: args.slice(i + 1) };
  }
  return { sub: '', rest: [] };
}

function gitProblem(sub, rest) {
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--') break;
    if (a.startsWith('--')) {
      const name = a.slice(2).split('=')[0].toLowerCase();
      if (name.length >= 4 && 'no-verify'.startsWith(name)) return NO_VERIFY_MSG;
      if (sub === 'push' && /^for(c|ce.*)?$/.test(name)) return FORCE_MSG; // --for, --forc: git takes prefixes
      if (!a.includes('=') && LONG_VALUE.has(name)) i++;
    } else if (a.startsWith('-') && a.length > 1 && SHORT[sub]) {
      // A cluster of short options, such as -anm or -uf.
      const s = SHORT[sub];
      for (let j = 1; j < a.length; j++) {
        const c = a[j];
        if (c === s.bad) return s.msg;
        if (s.attached.includes(c)) break;
        if (s.value.includes(c)) {
          if (j === a.length - 1) i++; // value is the next word
          break;
        }
      }
    } else if (sub === 'push' && a.startsWith('+')) {
      return FORCE_MSG;
    }
  }
  return null;
}

function configRead(rest) {
  const pos = [];
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (/^--(unset|add|replace-all|edit|rename-section|remove-section)/.test(a) || a === '-e') return false;
    if (['-f', '--file', '--blob', '--type', '--default'].includes(a)) i++;
    else if (!a.startsWith('-')) pos.push(a.toLowerCase());
  }
  return !['set', 'unset', 'edit', 'rename-section', 'remove-section'].includes(pos[0])
    && (['get', 'list'].includes(pos[0]) || pos.length <= 1);
}

function namesOnly(verb, args, hits, git) {
  // git commit -F/--file/-t/--template reads a file into the commit message.
  if (git) return GIT_NAME_ONLY.has(git.sub)
    && !(git.sub === 'commit' && git.rest.some((a) => /^(-[a-zA-Z]*[Ft]|--file|--template)/.test(a)));
  if (verb === 'find') return !args.some((a) => /^-(exec|execdir|ok|okdir)$/.test(a));
  if (COPY.has(verb)) return hits.indexOf(true) === hits.length - 1; // secret is only the destination
  return NAME_ONLY.has(verb);
}

// ctx: { esc, substitution, piped } for the whole command.
function checkSegment(seg, ctx) {
  const all = tokens(seg, ctx.esc);
  const toks = command(all);
  // A secret in an assignment, a wrapper or the verb itself, as in F=.env or $(<.env).
  if (all.slice(0, all.length - toks.length + 1).some(mentionsSecret)) return result('deny', SECRET_MSG);
  if (!toks.length) return null;
  const verb = verbName(toks[0]);
  const args = toks.slice(1);
  const git = verb === 'git' ? gitSub(args) : null;

  // Naming a secret is fine on its own, not when the name flows into $(...) or a pipe (| xargs cat).
  const pattern = SEARCH.has(verb) ? args.findIndex((a) => !a.startsWith('-')) : -1;
  const hits = args.map((a, i) => i !== pattern && mentionsSecret(a));
  if (hits.includes(true) && (ctx.substitution || ctx.piped || !namesOnly(verb, args, hits, git))) {
    return result('deny', SECRET_MSG);
  }

  if (git) {
    const problem = gitProblem(git.sub, git.rest);
    if (problem) return result('deny', problem);
  }
  const readOnly = !writes(seg) && (git
    ? GIT_READ_ONLY.has(git.sub) || (git.sub === 'config' && configRead(git.rest))
    : READ_ONLY.has(verb));
  const text = norm(seg);
  if (text.includes('hookspath') && !readOnly) return result('deny', HOOKS_PATH_MSG);
  if (GUARD_PATHS.test(text) && !readOnly) return result('ask', GUARD_FILE_MSG);
  return null;
}

function decide({ tool_name, tool_input }) {
  const input = tool_input ?? {};
  if (tool_name === 'Bash' || tool_name === 'PowerShell') {
    const cmd = stripHeredocs(String(input.command || ''));
    const ctx = {
      esc: tool_name === 'Bash',
      substitution: /\$\(|`|<\(/.test(cmd),
      piped: /(^|[^|])\|(?!\|)/.test(cmd.replace(/"[^"]*"|'[^']*'/g, '')),
    };
    let found = null;
    for (const seg of segments(cmd, ctx.esc)) {
      const r = checkSegment(seg, ctx);
      if (r?.permissionDecision === 'deny') return r;
      found ||= r;
    }
    return found;
  }
  const path = norm(input.file_path || input.notebook_path);
  return path && GUARD_PATHS.test(path) ? result('ask', GUARD_FILE_MSG) : null;
}

module.exports = { decide };

if (require.main === module) {
  let raw = '';
  process.stdin.on('data', (c) => (raw += c));
  process.stdin.on('end', () => {
    let input, out;
    try {
      input = JSON.parse(raw);
    } catch {
      return; // not a hook payload
    }
    try {
      out = decide(input);
    } catch (e) {
      out = result('ask', `The guardrails hook failed (${e.message}), so it could not check this call.`);
    }
    if (out) process.stdout.write(JSON.stringify({ hookSpecificOutput: out }));
  });
}
