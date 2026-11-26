# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Report them privately through GitHub:
**[Report a vulnerability]({{REPO_URL}}/security/advisories/new)**

If that isn't possible, email {{OWNER_EMAIL}} with "SECURITY" in the subject.

Please include:

- what the problem is and where (URL, file or endpoint);
- steps to reproduce it;
- the impact you think it has.

You'll get a reply as soon as possible. Please give a reasonable time to fix the issue before disclosing it anywhere.

## Please don't

- scan, brute-force or load-test the live site or its services;
- probe, log in to or try to bypass {{ADMIN_AREA}} (for example `/admin` or the admin API);
- access, change or delete data that isn't yours.

## Scope

Only the code in this repository and the site deployed from it ({{LIVE_URL}}) are in scope.
