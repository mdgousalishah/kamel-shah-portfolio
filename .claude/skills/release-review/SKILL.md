---
name: release-review
description: Review the changes in this portfolio before a release - diff, security, tests, build and design - and report what was found.
disable-model-invocation: true
---

Review the changes since the last release and report. Do not change, commit or push anything unless asked.

1. **Diff.** Compare with `origin/main` (uncommitted changes too): `git status --short`, `git diff origin/main`. If there is nothing, review the last commit.
2. **Secrets.** In the diff, look for keys, passwords, tokens and `.env` files, and for server settings used in browser code (`import.meta.env`, a `VITE_` prefix). Name the file and line, never the value.
3. **API.** Every handler in `api/` must check its input, limit repeat requests and never show internal errors. JSON endpoints go through `createJsonPostHandler` in `src/server/http.ts`. Imports used by `api/` need the `.js` extension, or they fail on Vercel only.
4. **Checks.** Run `npm ci` if needed, then `npm run check` and `npm run test:e2e`. Run `npm audit`.
5. **Design.** For any visual change, compare before and after at 390 px and 1366 px, in dark and light mode. The design, assets and responsive layout must stay as they are unless the change was meant to alter them.
6. **Report**, short and in this order: a verdict (ready / fix first); problems, worst first, with file, root cause and fix; what was run and its result; what was not tested. Email delivery counts as tested only if a real message arrived in the inbox.
