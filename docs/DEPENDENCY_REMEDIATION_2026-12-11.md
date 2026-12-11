# Dependency alert remediation — December 11, 2026

## Review and changes

Baseline: commit `0d9998b`, extension version `0.2.0`. GitHub reported 25 open alerts: 20 high and five medium, representing 23 distinct advisories. The four DOMPurify alerts duplicate two advisories across the manifest and lockfile. The initial npm audit also found ten additional advisory IDs beyond GitHub's list.

| Package | Before | After | Exposure |
| --- | --- | --- | --- |
| DOMPurify | 3.4.17 | 3.5.1 | Runtime HTML, math, and Mermaid sanitization |
| tar | 7.5.22 | 8.1.7 | Development-only native-build tooling |
| cross-spawn | 7.0.6 | 7.1.2 | Development-only subprocess handling |
| minimatch | 11.0.3 | 11.0.12 | Development-only test and packaging patterns |
| glob | 14.0.3 | 14.0.9 | Development-only test discovery and coverage exclusions |
| node-gyp | 13.1.0 | 13.2.0 | Parent tool updated to support tar's new API |

The existing node-gyp override now selects 13.2.0, which declares tar 8 support. tar 8 is an API-breaking update; forcing it beneath the older parent was avoided. The supported build environment remains Node.js 24 LTS. Glob stays on its existing major version. Transitive brace-expansion and nonrecursive-glob-match updates accompany the patched glob/minimatch graph. No unrelated editor, math, or diagram engine updates were introduced.

Installation used `npm ci --ignore-scripts`. All four existing install-script package approvals remain unchanged and scripts remain disabled. Registry origins, SHA-512 integrity, licenses, and manifest/lock consistency pass the existing dependency policy. All installed copies of the five affected packages meet the new regression-test security floors.

DOMPurify 3.5.1 permits a null fragment result in its types. The renderer now handles that result by displaying inert source text; a missing fragment cannot crash the note's rendering plugin. Unit tests cover null, sanitizer failure, and direct safe-fragment insertion without serialization/reparsing.

## Risk assessment

The [DOMPurify nested-form advisory](https://github.com/cure53/DOMPurify/security/advisories/GHSA-hrxw-jjj6-2g2j) describes a bypass of `SAFE_FOR_TEMPLATES` followed by a reparsed result compiled by a template engine. The extension does not use that option or compile note HTML with a template engine. Its HTML renderer forbids forms and active elements, removes attributes, and appends a sanitized fragment directly. Those facts limit applicability of the published exploit to the current rendering path; the dependency was still upgraded in both the extension and Mermaid's deduplicated copy.

The development alerts include archive path escapes, parsing/resource-exhaustion issues, Windows command/argument injection, and glob/matcher correctness and resource limits. They are absent from the production dependency graph and VSIX runtime, but could affect affected tools processing untrusted inputs during development or builds. They were fixed rather than dismissed. Current npm advisories include a critical Windows cross-spawn issue as well as newer tar, glob, and minimatch findings; the chosen versions also eliminate those audit findings.

The [tar 8 release notes](https://github.com/isaacs/node-tar/releases/tag/v8.0.0) document its Node.js 22 minimum and API changes, which are why its parent tool was updated. This QA ran on macOS; passing local tests does not establish Windows-specific execution coverage.

## All 25 GitHub alerts

Versions below are the baseline alert's minimum patched version and the actual resolved version after this change. No alert was manually dismissed.

| Alert | Package | Manifest | GitHub severity | Advisory | Minimum patch | Resolved |
| --- | --- | --- | --- | --- | --- | --- |
| [#12](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/12) | `glob` | `package-lock.json` | medium | [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c) | 14.0.6 | 14.0.9 |
| [#13](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/13) | `minimatch` | `package-lock.json` | high | [GHSA-cf2h-pxjq-68xw](https://github.com/advisories/GHSA-cf2h-pxjq-68xw) | 11.0.7 | 11.0.12 |
| [#14](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/14) | `tar` | `package-lock.json` | high | [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm) | 8.0.0 | 8.1.7 |
| [#15](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/15) | `tar` | `package-lock.json` | high | [GHSA-98v3-7xjr-fg83](https://github.com/advisories/GHSA-98v3-7xjr-fg83) | 8.0.0 | 8.1.7 |
| [#16](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/16) | `tar` | `package-lock.json` | high | [GHSA-6wwr-g865-f46r](https://github.com/advisories/GHSA-6wwr-g865-f46r) | 8.0.0 | 8.1.7 |
| [#18](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/18) | `tar` | `package-lock.json` | high | [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6) | 8.0.0 | 8.1.7 |
| [#19](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/19) | `tar` | `package-lock.json` | high | [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339) | 8.0.0 | 8.1.7 |
| [#20](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/20) | `tar` | `package-lock.json` | high | [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73) | 8.0.0 | 8.1.7 |
| [#21](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/21) | `tar` | `package-lock.json` | high | [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x) | 8.0.0 | 8.1.7 |
| [#22](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/22) | `tar` | `package-lock.json` | high | [GHSA-ph3c-p786-j4rp](https://github.com/advisories/GHSA-ph3c-p786-j4rp) | 7.5.24 | 8.1.7 |
| [#23](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/23) | `tar` | `package-lock.json` | medium | [GHSA-p96f-8xj2-g85p](https://github.com/advisories/GHSA-p96f-8xj2-g85p) | 8.0.0 | 8.1.7 |
| [#24](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/24) | `dompurify` | `package.json` | medium | [GHSA-qm7q-q8h9-jg8q](https://github.com/advisories/GHSA-qm7q-q8h9-jg8q) | 3.4.18 | 3.5.1 |
| [#25](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/25) | `dompurify` | `package-lock.json` | medium | [GHSA-qm7q-q8h9-jg8q](https://github.com/advisories/GHSA-qm7q-q8h9-jg8q) | 3.4.18 | 3.5.1 |
| [#26](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/26) | `dompurify` | `package.json` | high | [GHSA-hrxw-jjj6-2g2j](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j) | 3.5.0 | 3.5.1 |
| [#27](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/27) | `dompurify` | `package-lock.json` | high | [GHSA-hrxw-jjj6-2g2j](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j) | 3.5.0 | 3.5.1 |
| [#28](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/28) | `cross-spawn` | `package-lock.json` | high | [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) | 7.1.0 | 7.1.2 |
| [#29](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/29) | `tar` | `package-lock.json` | high | [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg) | 8.0.0 | 8.1.7 |
| [#30](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/30) | `tar` | `package-lock.json` | high | [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv) | 8.0.0 | 8.1.7 |
| [#31](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/31) | `tar` | `package-lock.json` | high | [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27) | 8.0.0 | 8.1.7 |
| [#32](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/32) | `tar` | `package-lock.json` | high | [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m) | 8.0.0 | 8.1.7 |
| [#33](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/33) | `tar` | `package-lock.json` | high | [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5) | 8.0.0 | 8.1.7 |
| [#34](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/34) | `tar` | `package-lock.json` | high | [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh) | 8.0.0 | 8.1.7 |
| [#35](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/35) | `tar` | `package-lock.json` | high | [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp) | 8.0.2 | 8.1.7 |
| [#36](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/36) | `tar` | `package-lock.json` | high | [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4) | 8.0.0 | 8.1.7 |
| [#39](https://github.com/ArronJablonowski/local-markdown-vault-vscode/security/dependabot/39) | `minimatch` | `package-lock.json` | medium | [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | 11.0.8 | 11.0.12 |

## Validation

- Initial full npm audit: eight affected dependency graph entries, including transitive parent reports; one critical, three high, four moderate.
- Updated full npm audit: zero vulnerabilities across development and production dependencies.
- An independent semver comparison verifies that every installed lockfile copy falls outside every one of the 25 baseline GitHub vulnerability ranges.
- Clean install, compilation, and package verification passed.
- Dependency policy: 641 locked packages, 181 production packages, four unchanged disabled install-script approvals.
- Reproducible production SBOM generation and schema validation passed.
- All 2,428 deterministic unit tests passed.
- Twelve added browser scenarios passed: nested-form/parser-repair payloads in locked/editing modes, no execution or network requests, and mixed HTML/math/Mermaid/draw.io/callout/table/YAML rendering in dark/light and locked/editing modes.
- The final packaged VS Code 1.150.0 suite passed all 60 cases: 32 trusted, 27 restricted, and one disabled-workspace check.
- All 20 native save-durability checks passed, including immediate close/reopen, rapid switching, uncommitted drafts, delayed saves, undo/redo, byte preservation, and failed-write recovery.
- The complete browser suite passed all 3,014 tests against the packaged production renderer, including Markdown formatting, HTML, math, Mermaid, draw.io, callouts, YAML, lists, tables/resizing, keyboard/mouse interaction, clipboard, large notes, and locks.
- US English verification, staged secret scanning, and whitespace checks passed. The updated VSIX is verified and its SHA-256 is recorded in `releases/SHA256SUMS`.

The initial packaged run failed two existing assertions: a save-return boolean and a vault-tree row timeout. A controlled comparison reran the complete trusted-workspace suite against the previous VSIX and the updated VSIX; both passed all 32 cases. No dependency-related reproduction was established, and tests were not weakened or skipped. The final full packaged run and separate save-durability suite provide additional checks of the updated build.

The separate save suite initially attempted property edits while YAML was collapsed, reflecting an older UI default. Its fixture helper now expands YAML through the normal disclosure button before those interactions. The initial setup-invalid run was stopped; the complete corrected suite passed without changing any save assertions or product preferences.

Temporary local evidence uses `/tmp/dep-*.log` and generated browser screenshots. Test notes are disposable; no user notes were modified.
