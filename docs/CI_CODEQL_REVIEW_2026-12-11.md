# GitHub CI and CodeQL review — December 11, 2026

## Baseline

Reviewed commit `746d275`. [CI failed](https://github.com/ArronJablonowski/local-markdown-vault-vscode/actions/runs/48830593365) with 108 browser failures across 17 test files. Its supply-chain job passed. [CodeQL completed successfully](https://github.com/ArronJablonowski/local-markdown-vault-vscode/actions/runs/48830593473), but published nine open high-severity findings. A completed analysis job is not a clean findings report.

## Confirmed problems and changes

- **Find selections became native text drags on Ubuntu.** Reproduced on the Ubuntu NOC system in an isolated headless browser. Chromium began `dragstart` inside the existing Find selection, then dropped the remaining sweep events. Selection ended as only the first one or two characters, or scrolling moved the target out of the viewport. A view plugin records Find provenance at mouse-down and cancels native drag-start for that gesture. Regular selections retain native text drag-and-drop. Shift-selection and edge scrolling remain available. No private CodeMirror fields are changed.
- **Shift+Undo could invoke Undo on lowercase key events.** Linux Chromium reported lowercase `z` with Shift held, which CodeMirror matched against its unshifted binding first. Note history is now resolved from explicit modifiers at the document capture boundary, before that ambiguity. Native input, textarea, select, and embedded editable-field history remain local; composition and alternate chords remain excluded. Handled note history is stopped exactly once and retains the ordered save/history queue and lock enforcement.
- **Ambiguous quote/list prefix regexes.** Replaced with one linear scanner shared by indentation, line-start navigation, empty-section escape, bullet completion, and rendering. This removes the [backtracking risk identified by CodeQL](https://codeql.github.com/codeql-query-help/javascript/js-redos/) without changing note content. Tests cover nesting, indentation, all list markers, task markers, generated combinations, and long adversarial input.
- **Two test-only static findings.** Replaced a negative HTML-tag regex assertion with explicit forbidden-tag assertions, and replaced a pipe-escaping expectation derived by a replacement regex with exact expected values. These assertions were not production HTML filtering or escaping; neither finding justified weakening the renderer or disabling a query.
- **An ambiguous mixed-diagram test selector.** The test matched both Mermaid and draw.io SVGs through a shared diagram wrapper class. It now targets the actual flowchart SVG; both diagram renderers remain covered.
- **Distant highlighted tasks lost continuation under CPU load.** The expanded Ubuntu run reproduced one remaining failure. Instrumentation confirmed that the 20 ms context parse expired at Enter (22.2 ms elapsed with no returned tree), so normal editing split the highlighted text without its task marker. The highlight command now uses CodeMirror's bounded 100 ms foreground parsing budget. It still refuses Markdown-specific handling if context cannot be confirmed or the caret is in code.
- **Two direct Linux test launchers could abort before running tests.** The save-durability and packaged-VSIX runners omitted the Linux flags already used by the other isolated runners and the upstream test CLI. Downloaded Electron has no configured root-owned setuid helper on an ordinary Ubuntu account. These two runners now match the existing disposable-test launch policy. The switches are Linux-only, test-only, and absent from the VSIX; installed VS Code, extension CSP, and webview security are unchanged. No system helper permissions or system security settings were modified.
- **CI execution budget.** The full suite now contains more than 3,000 browser cases followed by multiple cold native VS Code profiles. CI uses three browser workers, matching the validated local full-suite run. The existing 30-minute job limit, individual test limits, required stages, and security checks remain unchanged; no tests are removed to shorten the run.
- **Native automation handoffs.** A CDP keyboard receipt can precede delivery to Electron's guest renderer, so an immediate host-API close could overtake the last requested key. The strict close/switch tests now acknowledge the last trusted renderer keyup before issuing that command, without waiting for autosave, a host edit acknowledgment, a renderer query, or an idle pause. Exact disk-content assertions are unchanged. The public recovery picker may briefly show a memory-only copy while its native editor finishes opening; the quota test now waits for that handoff to settle while still requiring all 20 persistent copies to remain. The save implementation and persistent recovery quota were not relaxed.
- **Linux packaged-test attachment order.** Three cold profiles reproduced an empty CDP frame when automation connected after the first webview had already been created; subsequent webviews remained discoverable. Attaching the debugger before opening the first note passed all four large-file reload cases. The packaged test suite now establishes that connection in Linux setup, preserving the original rendering, reload, and exact-content assertions without extending timeouts or retrying failed tests. GitHub reproduced the identical first-open failure at `e17bd1e` after every earlier stage passed.
- **Quick Switcher navigation handoff in packaged QA.** A tab's URI is published before the opened webview finishes initializing and taking focus. Opening a transient picker during that handoff could close it, and the test's keyboard input then missed the picker. Packaged QA now waits for the target document's actual editor state before opening Quick Switcher, rather than treating a tab URI as a completed navigation. All 60 macOS packaged checks passed afterward; no picker, focus, or autosave implementation was relaxed.
- **Integration-mode setup and save-event ordering.** The new packaged setup initially also ran when the ordinary integration suite discovered its skipped tests without a packaged-test mode. Setup now explicitly requires `trusted` or `restricted` mode. The same hosted run exposed a separate premature save assertion: disk bytes became readable before the native save event and cleared dirty flag were published. The existing bounded wait now requires all three signals together, retaining the exact disk-content and final save-event assertions. Neither change alters the extension's save implementation.

## CodeQL traceability

| Alert | Rule | Original location | Resolution |
| --- | --- | --- | --- |
| #5 | `js/redos` | `sectionEditing.ts` | Linear prefix scanner |
| #8, #11, #12 | `js/redos` | `quotedListIndent.ts` | Linear prefix scanner |
| #9 | `js/redos` | `livePreviewPlugin.ts` | Linear prefix scanner |
| #10 | `js/redos` | `listLineStart.ts` | Linear prefix scanner |
| #14 | `js/redos` | `headingSpacePlugin.ts` | Linear prefix scanner |
| #6 | `js/incomplete-sanitization` | `tableCellEdit.test.ts` | Exact expected fixtures |
| #13 | `js/bad-tag-filter` | `tableCellLists.test.ts` | Explicit forbidden-tag assertions |

No findings were dismissed, no rules were disabled, and no tests were skipped to obtain passing results.

## Validation

- Compilation and all 2,451 deterministic unit tests passed.
- 164 focused macOS browser checks passed.
- All 140 focused Ubuntu pointer/selection/history checks passed after reproducing the failures before the fix.
- Six additional browser scenarios verify Find-to-selection handoff, preservation of ordinary dragging, and both modifier/key-case combinations for redo.
- The complete macOS browser suite passed all 3,020 tests for the selection/history/scanner fixes. After the final foreground-parse adjustment, all 47 relevant meeting-note, lock, and history scenarios passed again.
- Expanded Ubuntu testing passed 360 of 361 scenarios and exposed the distant-highlight timing issue. Instrumented repetitions reproduced it three times in 20 runs with the old budget; all 40 repeated cases passed after the fix.
- The packaged selection/history/scanner build passed all 60 native VS Code checks and all 20 separate save-durability checks. The final timing-adjusted package also passed all 60 macOS packaged checks and was installed locally; all 31 installed distribution files match the committed VSIX byte-for-byte.
- CodeQL's new analysis closed all nine findings; zero open code-scanning or dependency alerts remained after that analysis.
- Final Ubuntu workflow execution is tracked in the repository's [CI history](https://github.com/ArronJablonowski/local-markdown-vault-vscode/actions/workflows/ci.yml). Changes are not considered complete until that workflow is checked, beyond the successful CodeQL job.
- The separate Ubuntu native integration run passed 96 checks. After correcting the two launcher omissions and the automation handoffs, all 20 native save-durability cases passed on Ubuntu as well.
- After correcting attachment order, the complete Ubuntu packaged-VSIX suite passed all 59 applicable checks: 31 trusted, 27 restricted, and one disabled-extension check. Separate Ubuntu vault-history (25), vault-search (13), cache-restart (two launches), and restricted-integration (four) checks also passed.

Ubuntu work used a separate project directory under the test account's cache. Tests used generated notes and disposable browser profiles; the NOC VS Code installation and user notes were not changed.
