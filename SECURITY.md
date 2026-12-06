# Security policy

## Reporting a vulnerability

**Please do not open a public issue.**

Report it privately through GitHub:
[Report a vulnerability](https://github.com/tisankanj/slop-check/security/advisories/new).
Only the maintainer can see the report. If you cannot use GitHub, email
[hello@tisankan.dev](mailto:hello@tisankan.dev) instead.

Please include:

- The slop-check version, and whether you used the CLI, the GitHub Action or the
  pre-commit hook
- What an attacker can do
- Steps to reproduce it
- Anything you have already tried

You will get an acknowledgement within 72 hours. If the report is valid, you
will get an estimate for the fix, and the fix ships with a GitHub security
advisory that credits you, unless you ask otherwise.

## Scope

slop-check reads the lines a git diff adds and, in the GitHub Action, posts a
report to the pull request. In scope is anything that turns that into more, for
example:

- Making slop-check run code from the repository it checks
- Injecting options or commands into the `git` calls it makes, through a file
  name, branch name, config value or Action input
- Making the Action leak its token, or use it for anything other than its own
  pull request comment
- Making the Action edit or delete a comment it did not write

Out of scope, and welcome as normal issues instead:

- A rule that misses some slop or flags human code. Use the `false positive`
  label for the second.
- A score or `--max-score` result that is wrong because of a bug in how the
  diff is read, unless an attacker can trigger it on purpose to get past a gate

## Supported versions

Security fixes go into the latest release on npm and the `v1` tag of the
GitHub Action. Please upgrade rather than expect fixes on older versions.
