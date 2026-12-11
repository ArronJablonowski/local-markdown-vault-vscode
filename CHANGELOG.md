# Changelog

- Preserve distant Find matches when Escape closes the panel during a viewport redraw. Keep guarded Undo/Redo inside the note when a rendered HTML control leaves focus on the page, including locked mode.

- Fix Ubuntu Find-to-mouse selection handoff and Shift+Undo redo routing. Replace ambiguous quote/list prefix expressions with a shared linear scanner, preserve normal text dragging, and clarify security assertions and diagram test targeting flagged by GitHub checks.

- Preserve task continuation when Enter immediately follows navigation into a distant highlight on slower systems. Use CodeMirror's bounded foreground parse budget while retaining the literal-code and parse-timeout safeguards.

- Update DOMPurify to 3.5.1 and patched packaging/test dependencies to resolve the reported GitHub dependency alerts and additional current audit findings. Retain inert-text fallback if HTML sanitization returns no fragment; verify mixed HTML, math, Mermaid, draw.io, callout, table, YAML, and list rendering.

- Display ordered-list siblings sequentially after insertions and deletions, retaining original Markdown source. Count numbered list parents when choosing nested bullet shapes, and prevent an extra asterisk when typing a `*` bullet inside a callout.

- Prevent Space and Shift+Space from scrolling locked notes unexpectedly while preserving keyboard activation of controls and search-field input.

- Preserve a column's original resize limits through cell edits, sorting, and row insertion. Keep reverse resizing and accessible bounds consistent when table widgets rebuild, without changing Markdown content or retaining deleted widgets.

- Restore Markdown Live Preview after VS Code recreates a webview instead of leaving it blank. Distinguish replacement contexts from duplicate startup messages, settle pending drafts before reinitializing, bound startup retries, and attach host handlers before loading the renderer. Add large-file Preview and reload/save-recovery regressions.

- Render balanced, attribute-free HTML emphasis and keyboard labels inside table list items. Keep malformed tags, active HTML, attributed elements, escaped examples, and excessive nesting inert.

- Prevent table columns from snapping in the wrong direction when their natural content or theme sizes fall outside manual resize limits. Cover mouse and keyboard resizing alongside collapsed YAML, nested callouts, bullets, rich cell edits, and automatic row heights.

- Add the default-enabled **Collapse YAML by default** setting for YAML properties and fenced `yaml`/`yml` blocks. Keep six code lines visible and preserve manual expansion choices within an open note.

- Highlight YAML and other supported fenced languages inside callouts and list containers using parser-owned code spans. Preserve YAML indentation and native LF/CRLF token offsets without coloring Markdown quote or list markers.

- Complete quoted code fences without inserting an extra inline closing backtick that can follow the cursor into later callout lines.

- Prevent deleted callouts from transferring their fold state to identical neighboring callouts. Cover nested mixed-content survivors, retained table widths, and full-block rewrites.

- Keep selected list continuation lines with their owning bullet during Tab/Shift+Tab, preserving callout quote markers and legacy indentation levels.

- Refresh accessible column-width values when theme fonts, spacing, or padding change table geometry. Add nested-table theme-change and rich-content height restoration regressions.

- Refresh accessible table-column width values after resetting automatic widths. Add mixed-format, nested-callout, pending-edit, mouse/keyboard resize, wrapping-height, collapse, and reset regressions.

- Restore table collapse controls after preview patches move or reinsert tables. Remove stale copy, language, and collapse controls when a code block disappears, without deleting surrounding content.

- Preserve collapsed Markdown Preview code blocks when VS Code replaces their rendered code node. Keep seven-line replacements expandable, reveal all six-or-fewer lines, and copy only the current source.

- Wait for parser-confirmed context before drawing inline tags, and refresh tag styling when deferred parsing finishes. Prevent temporary tag chips inside code during large-note parsing.

- Correct six-line code previews after line insertions/deletions without moving an active code-editing cursor. Keep a local Expand control for shortened folded blocks and fix global table folding inside quotes, callouts, and lists. Add mixed-fold, duplicate-table, sticky-header, preview-refresh, and native source-preservation regressions.

- Keep the first six code lines visible when collapsing fenced or indented blocks, including global folding and Markdown Preview. Preserve complete source and full-block copy behavior.

- Add view-only table collapse controls that retain the header and first five data rows in Live Preview, embedded notes, and Markdown Preview. Include long tables in global folding, preserve source content and pending edits, and expand automatically when keyboard navigation enters a hidden row.

- Add a local-only, read-only CSV Table editor with stable numeric/natural sorting, header and separator controls, paged rows, sticky headings, source access, strict quoted-field parsing, and resource limits. Display formulas, HTML, and URLs as inert text; sorting never rewrites the source file.

- Keep keyboard focus in Find/Replace when its chevron is activated. Opening Replace now focuses the replacement field instead of the note, preventing immediate replacement-value typing from overwriting the selected search match. Closing Replace returns focus to Find. Add mouse/Enter/Space, locked-mode, bottom-edge selection, and native exact-save regressions.

- Disable automatic HTML closing-tag insertion in Live Preview so individual-key entry does not save untyped tags. Patch RE2JS search denial of service and compatible URI/query/serialization tooling dependencies; retain explicit dependency floors.

- Render valid HTML lists, tables, and paragraphs with optional closing tags instead of treating them as malformed source. Keep sanitization, resource exclusions, and nesting/token/output limits; add omitted-tag, nested-search, malicious-input, and native character-by-character editing/save regressions.

- Preserve nested HTML disclosure state across viewport eviction and source/preview round trips. Map bounded editor-only snapshots across unrelated edits, discard stale snapshots after HTML changes, and observe native open-state mutations before deferred toggle events. Cover keyboard/mouse activation, default summaries, locked mode, theme/viewport changes, and native exact-save checks.

- Keep expanded HTML sections open when edits above them move their source range. Resolve the source button's location from the current widget DOM instead of retaining an outdated offset. Extend native arrow-navigation and object-boundary editing QA to HTML alongside Markdown objects, and cover identical independent sections with regression tests.

- Harden HTML/Markdown interactions: preserve mouse selections across HTML previews, use the shared source control, retain double-click word selection, remeasure expanded details, and scroll wide HTML tables horizontally. Bound HTML nesting before sanitization and fall back to literal source on parser failures. Add mixed-object, locked, oversized, narrow/wide, and native save/Undo/Redo QA.

- Render a bounded, sanitized formatting-only subset of standalone HTML blocks in Live Preview and embedded notes. Keep all attributes, resource loads, scripts, CSS, forms, SVG, and MathML disabled; provide an HTML source editing button.

- Update DOMPurify to 3.4.17 for newly reported sanitizer advisories; retain the existing string-output sanitization and strict rendering boundaries, and prevent older copies from returning through dependency-graph tests.

- Preserve parser-owned code indentation when pasting multiple lines or using Shift+Enter inside callouts and fenced code. Keep literal dashes, callout-like text, and HTML inside code instead of interpreting them as Markdown containers. Extend native large-note redrafts, settings coverage, and rendering regressions.

- Update vulnerable packaging/test dependencies, share patched KaTeX 0.18.7 with Mermaid, and remove the legacy HTTP cache build-tool chain. Retain the Mermaid 11 renderer to minimize presentation changes. Add dependency-graph/trust regressions and refresh large-note UI QA expectations for raw table source and four-space list indentation.

- Keep multiline plain-text pastes inside their callout, including blank paragraph separators, nested quotes, list/task continuation, and fenced code. Bound quote expansion before allocation, retain locked-document protection and spreadsheet paste precedence, and add large-payload browser and native Ubuntu clipboard/save/reopen regressions.

- Treat custom callout names as own dictionary keys, preventing names such as `constructor` and `__proto__` from resolving inherited JavaScript objects and interrupting rendering. Add narrow/wide nested-object redrafts and native Ubuntu mixed-callout editing, folding, clipboard, and save checks.

- Recover rapid edits after native window shutdown when the file saved either exact side of an in-flight edit batch. Retain the acknowledged baseline alongside the pending baseline, validate both at runtime, and use the same checks during host shutdown flushing. Add Ubuntu whole-window close/relaunch tests for callouts, tables, and code blocks at small, 120 KB, and 450 KB sizes.

- Save rendered-table typing, cuts, and deletions without waiting for blur. Retain the active cell's cursor, in-progress spaces, column widths, Escape cancellation, and normal mouse placement in surrounding prose. Preserve empty-cell padding through cut/paste. Extend native Ubuntu clipboard/save QA to external GTK clipboard data, large notes, and immediate tab-close/reopen workflows.

- Preserve styled callout titles and folding controls while editing their bodies. Add native Ubuntu/NOC tests for Enter, Tab/Shift+Tab, nested bullets/tasks, cursor alignment, saved text, folding, and meeting-heading soft breaks.

- Keep new bullets and task items aligned inside callouts while typing, including nested and tab-indented lists. Reveal prefixes only when editing the markers themselves, and preserve Home/Shift+Home access to the full list source for replacement and deletion.

- Apply the configured default editor before exposing Vault commands during startup, preventing Quick Open from racing delayed index/style initialization on fresh profiles. Qualify Ubuntu/Snap on a short NOC display; support Wayland/X11 clipboard probes, isolated window managers, and native file/folder QA in the Linux runners.

- Preserve all nested quote containers when Shift+Enter continues inside list-nested callout bodies. Retain task continuation alignment without carrying it into subsequent tables. Add meeting redrafts with mouse selections, arrow corrections, deletion, nested bullets, checked tasks, tables, folding, and exact edit-stream checks.

- Expand a callout's displayed body when Shift+Enter continues from its heading, including collapsed meeting sections. Preserve saved fold markers and quote/list containers, and keep locked content read-only. Add multi-meeting keyboard, table, task, and folding regressions at narrow and wide widths.

- Stop treating already-saved opening and edit snapshots as unsaved recovery drafts after later changes. Retire only exact, clean, open-document matches; retain dirty snapshots, newer typing tails, and separately preserved field drafts. Keep genuine conflict and write-failure recovery intact.

- Use a four-space tab width for bullet and checkbox indentation. Render each nesting level one full tab apart, keep wrapped text aligned, preserve legacy source indentation, and outdent older two-space lists one level at a time. Prevent first-item indentation from accidentally creating a code block.

- Render callouts beginning inside bulleted/numbered lists, including nested quote/list containers. Keep list markers visible and reserve their width beside the callout title so clicking the body edits the correct line; preserve fold state during subsequent edits.

- Fix four confirmed vault rename defects: reject new wikilink-delimiter names, preserve indented/quoted/multiline code examples, update case-insensitive wikilinks with resolver-equivalent ambiguity rules, and preserve unmoved same-name notes during folder renames. Add real filesystem rename/undo/redo regressions and keep ordinary Markdown paths case-sensitive.

- Keep backticks literal inside fenced code instead of applying Markdown inline-code pairing or wrapping. Add meeting-note revision checks for narrow and wide panes and trailing tags.

- Commit active callout field edits before collapsing, keep the cursor on a visible header, and preserve invalid drafts instead of hiding them. Hide nested quote markers consistently when expanding rendered callout titles.

- Add an Expand All / Collapse All button beside the Live Preview Lock/Edit switch for callouts and code blocks with eight or more lines. Include nested and offscreen objects, preserve active table/property drafts, and allow folding in locked mode without changing Markdown.

- Fix native Command/Ctrl+C and Command/Ctrl+X failing in Live Preview. Run trusted clipboard commands synchronously, preserve lock checks, and prevent duplicate delivery.
- Keep whole-table selections focused in the editor and backed by exact source ranges so Copy and Cut survive redraws. Ignore stale table selections after arrow navigation or Select All.
- Keep Copy, Cut, Backspace, and Delete inside Find and nested fields from acting on an earlier whole-table selection.
- Journal newer property input while an earlier recovery copy is pending; preserve the newest draft after an older acknowledgment without overwriting unrelated conflict recovery.
- Preserve unselected words when pasting into a partially selected plain table cell. Refuse ambiguous formatted selections and partial-cell grid replacement with source-editing guidance instead of discarding content.
- Keep spreadsheet-shaped clipboard text literal inside code, YAML, and HTML source, including large notes with incomplete parsing. Add native macOS clipboard QA and regression coverage for tables, Unicode, locked notes, pending saves, and clipboard format handling.

- Prevent a scroll/typing race after Find from reordering ordinary keystrokes. Commit matched physical-key input through normal editor transactions before native DOM insertion; retain pairing, multiple selections, locking, autosave, and Undo/Redo. Leave composition, paste, and other native input paths unchanged.
- Reveal distant Find matches inside nested folded callouts before editing, preserve search selections through background parsing, and allow Find from table/property fields without losing drafts.
- Preserve multiline, null, and list property values during editing; support Space on property controls. Validate new-note names consistently, wait for the Vault index before navigation, and correct rename selection and singular search-result wording.

- Fix ordinary Command/Ctrl+V when Electron omits its default paste event. Use a synchronous trusted native paste command, prevent duplicate delivery, and keep existing lock and payload checks.
- Keep large plain-text reports from being rejected as oversized spreadsheets. Automatic conversion falls back to original text when grid limits are exceeded; explicit CSV/TSV remains strictly bounded. Empty clipboard text cannot erase a selected table-cell draft.
- Return keyboard focus to the retained editor selection after explicitly unlocking, so pasting and typing a space cannot accidentally lock the document again.

- Render balanced, attribute-free unordered and ordered lists inside Live Preview and embedded table cells with compact spacing and nested bullet markers. Preserve original list source during editing and copying; keep malformed lists, attributes, code examples, and unrelated HTML inert, with bounded list parsing.
- Keep Enter from reopening a table cell's raw source after an unchanged edit; finishing the edit returns to the rendered cell without adding an undo entry.
- Prefer usable external clipboard text over alternate images, skip empty spreadsheet metadata when a text fallback exists, and accept URI-only text in table cells without importing HTML. Keep consecutive cell pastes and post-Tab drafts at their intended target; image-only clipboard metadata cannot clear a table cell.
- Hand off table-cell focus synchronously after Tab so immediate typing is not lost. Collapse an accidentally selected typed replacement of a rendered block to a caret, preventing the next character from overwriting the first; leave composition, paste, history, formatting, and remote selections unchanged.
- Keep the caret stable while typing short formatted lines by using a nonmoving height-measurement guard. Preserve the existing large-note layout protection without inserting a trailing noneditable widget at the typing position.
- Discard stale code highlighting in edited blocks instead of collapsing thousands of old tokens onto replacement text. Preserve typing after large selections, prevent stale colors during code rewrites, and emit visible highlighting tokens only once across folded regions.
- Preserve copied Markdown containing tab-indented code instead of misclassifying it as spreadsheet data, including large notes. Keep HTML-only, empty, and unsupported clipboard content from deleting selected Markdown.
- Handle trusted Command/Ctrl+Shift+V synchronously inside the editor without delayed host replay. Keep copy, cut, and paste on the existing validated clipboard paths.
- Map pending image paste/drop locations through edits, cancel unfinished reads when locked or disposed, bound concurrent work, and wait for text acknowledgments. Reject stale host insertion positions and roll back attachments if the document changes during image writes.
- Hide table mutation controls while locked, preserving selection, copying, source viewing, and scrolling. Add native macOS/Linux clipboard and lock QA plus browser and host-ordering regressions.

- Keep the caret visible after arrow, page, and line navigation while large-note preview heights settle. Bound corrective scrolling and cancel it on typing, pointer input, manual scrolling, focus loss, or hidden editors. Preserve selections and Markdown content.
- Retain only the latest requested line jump while a webview initializes, and deliver it after the initial document so opening or revealing a note cannot replay an older destination.

- Wait for confirmed Markdown structure before rendering math in large notes, and refresh math when background parsing advances. Keep dollar text literal inside code, rich table cells, and collapsed callouts; defer presentation changes during mouse selection.
- Keep initial large-note parsing from moving text under an active mouse selection; refresh deferred presentation after release or cancellation while continuing to accept real edits. Add repeated deletion, reconstruction, and mouse-rewrite tests around large Markdown objects.
- Render indented code with code-block styling and copy controls, including single-line blocks, and allow folding at eight lines. Copy parser-owned code text without Markdown indentation or quote/list prefixes.
- Resolve fenced-code escape against a current, time-bounded syntax tree so jumping to the end of a large note does not make Command/Ctrl+Enter insert a blank line inside the fence instead of exiting it.
- Coalesce autosave-driven Vault refreshes and safely retry superseded directory reads so rapid typing does not briefly replace the file tree with an empty list. Keep retries bounded and preserve filesystem authorization checks.

- Stabilize large-note scrolling while typing short styled lines, navigating to the end, and folding callouts. Keep collapsed callout quote markers hidden instead of creating an extra visible row.
- Preserve Find focus, typed queries, and selected source during immediate redrafts. Contain handled Find and editor Select All shortcuts so VS Code does not replay them asynchronously after typing has begun and overwrite the first replacement characters.
- Keep native copy, cut, and paste gestures inside the webview so copying followed immediately by deletion preserves the original selection. Handle property-field Select All synchronously. Preserve ordinary copied code and quoted prose instead of rejecting it as malformed CSV; retain strict explicit spreadsheet validation and clear obsolete paste warnings.
- Repaint Mermaid and draw.io diagrams when the VS Code light/dark palette changes, preserving zoom, pan, and the selected draw.io page. Keep render work serialized and bounded, and show failed redraws visibly instead of leaving a stale SVG over the error.
- Update DOMPurify to 3.4.16 and development-only brace-expansion and markdown-it dependencies to patched releases. Add large-file keyboard/mouse redraft, layout, theme, and failure-recovery regression coverage.

- Add a visible Vault search button and context-menu action. Search every indexed document's title and full content with literal, case-insensitive keywords, paths, snippets, result counts, refresh, and click/keyboard navigation. Keep advanced query syntax behind an explicit toggle, remove the old UI result/candidate cutoffs, cancel obsolete scans, and recheck exclusions and index readiness without retaining note bodies.

- Add dedicated Undo/Redo Vault Move or Rename commands to the Command Palette and Vault menus. Recalculate links from current content instead of relying on VS Code's disposed-model undo history. Keep bounded, memory-only history with collision, identity, policy, and workspace guards; preserve ordinary text Undo shortcuts.

- Fix a close-during-save race that could discard the final accepted characters. Wait for in-progress native writes even after document tracking closes; recheck the reopened document and retry once only over the exact original baseline. Preserve conflicting text separately. Document a remaining VS Code native Undo limitation for moves that update an unopened note; reversing the move through the Vault is the tested workaround.

- Keep locked YAML properties read-only, preserve direct clicks between unfinished edits in different tables, and keep tables rendered after adding rows or columns at the end of a note. Reveal regular-expression Find results and expand collapsed callout ancestors without changing saved Markdown. Suppress note autocomplete in literal code and HTML while retaining ordinary note and fragment suggestions. Add fresh native keyboard/mouse, clipboard, mode-switch, file-tree gesture, and browser interaction regression coverage.

- Correct Markdown link/image destinations with angle wrappers and escaped punctuation, and preserve escaped pipes and columns in embedded tables. Keep renamed-note links valid when filenames contain spaces, parentheses, or URL delimiters. Refuse prepared rename edits if a save participant or concurrent edit changes their document positions.
- Keep nested callout controls visible after an unfinished table edit and restore Cmd/Ctrl-click table links. Prevent long malformed bracket sequences from stalling vault indexing or link rewriting. Add fresh note-taking workflows and post-outage production-build verification.

- Make sticky table headers optional and off by default. Add a Sticky table headers control to CSS Themes settings and VS Code Settings, with live updates that preserve table edits and horizontal scrolling.

- Temporarily route Markdown Editor choices to Markdown Live Preview after save QA found intermittent typed-character loss in VS Code's built-in editor. Keep plain Text Editor available and suppress extension autosave while a native view remains open. Open Live Preview alongside existing or explicitly requested native tabs until they are safely saved and closed by the user; automatic closure reproduced a shared-document revert and could race new typing.

- Harden Markdown saving across immediate tab switches/closure, close/reopen races, slow or failing saves, concurrent file changes, and explicit Save from table/property fields. Preserve conflicting drafts locally with an Open Recovered Drafts command instead of overwriting newer content. Add bounded per-input recovery snapshots and orderly-shutdown flushing. Preserve invalid property text on blur and open an unsaved native copy when recovery storage is full; retain existing filesystem containment and no-network behavior.

- Align wrapped list text with the first content character using measured hanging indentation for bullets, nested lists, numbered items, and tasks. Keep the Markdown source unchanged. Preserve Find/Replace state and focus through full-document synchronization.
- Serialize Live Preview edit batches with native saves so fast typing cannot race a preceding disk write. Recheck session and document versions after waiting and settle the new save before acknowledging the batch.

- Fix repeated Enter staying trapped in a newly typed code fence when the auto-inserted closing fence has blank padding. Preserve code and bound the scan. Sidebar settings now update an existing workspace override instead of appearing to revert. Add typed-from-blank native note-taking, complete theme/file menu workflows, and isolated real-dialog/settings UI QA.

- Fix native vault file drags failing because TreeItem command arguments form a circular object graph. Transfer bounded URI-only JSON and revalidate every source/destination. Preserve selected folder hierarchies, honor canceled drops, and reject symbolic-link destinations. Add mouse-driven VS Code drag/undo QA and 11 host drop scenarios.

- Remove typing-idle delays from Live Preview synchronization and Markdown autosave. Serialize edits behind host acknowledgments and disk saves behind path authorization; retain edits arriving during a slow save. Warn on save failure and commit valid property edits when leaving the field instead of discarding them.
- Observe delayed dirty-state notifications so task changes cannot remain unsaved after a preceding save. Prevent background vault-index refreshes from interrupting table/property editing and committing only a partial cell value.

- Preserve keyboard focus and scroll position when sidebar settings or themes refresh. Render underlined (Setext) headings, including multiline headings. Decode escaped pipes in table code spans without altering ordinary code. Add new mixed-document and settings/control UI regression coverage.
- Resolve full, collapsed, and shortcut reference links/images through existing safe navigation and media boundaries. Hide definition syntax outside editing and render escaped punctuation literally without changing code content.
- Defer table focus-loss saves until the current editor update finishes, preventing an intermittent reentrant-update crash during mixed diagram/table editing.

- Refresh code-block collapse/expand line counts after live Markdown Preview updates. Expand code-block QA across 12 language labels, editing/deletion/copy workflows, folding thresholds, mouse selection, Unicode, and inert HTML.

- Display fenced code languages in Live Preview and Markdown Preview headers, including collapsed blocks. Keep labels separate from copied code and render arbitrary language names as inert text.

- Add offline emoji-name autocomplete in Live Preview, inserting portable Unicode text. Add system emoji font fallbacks and coverage for emoji in headings, tasks, callouts, tables, and code, including multi-character emoji sequences.

- Keep revealed table and diagram source open during mouse and keyboard text selection, preventing replacement text from landing outside the intended block. Reproduced in trusted-mode native VS Code QA; add Mermaid, draw.io, table, and selection-state regression coverage.

- Keep callout headers and footnote navigation visible after table or YAML property edits. Prevent ordinary link decorations from overlapping rendered callout titles or replacing bare bracket syntax with empty-destination links. Reproduced through native VS Code mouse/keyboard QA and protected with regression tests.

- Render tables and quoted display math inside callouts; preserve their tinted panels around diagrams and other block objects, including the Obsidian-style theme. Keep nested callout colors independent.
- Replace DOM-only callout folding with editor-state folding that hides every contained object, preserves nested fold state, survives unrelated edits, and never edits the note. Accept `notes` as an alias for `note`.
- Fix callout task strikethrough, quoted code copying, and Tab/Shift+Tab list nesting. Preserve table rendering when finishing or canceling a cell edit.
- Add mixed-content callout fixtures, callout-family coverage in Editing and Locked modes, repeated edit/delete/recreate checks, and real VS Code autosave tests.

- Keep nested bullets compact by applying theme list-edge spacing only to the outer list. Reduce heading-to-list gaps, give all bullet shapes equal-width marker boxes, and preserve clear indentation in proportional-font themes. Add list spacing, alignment, Tab/Shift+Tab, and real VS Code autosave regression tests.

- Render Mermaid and draw.io fences nested on their own lines inside lists and callouts, preserving their complete content and source-button behavior. Keep embedded wide tables horizontally scrollable, preserve column alignment, and normalize short or extra cells to the header width.
- Add four complex mixed-content QA notes and regression coverage for diagrams, embedded tables, property/task/table edits, themes, and real VS Code autosave.

- Add an always-visible compact table source button. Preserve horizontal scrolling when saving cells or changing table structure, and prevent Tab from targeting the decorative sticky header. Expand table QA across 1–30 columns, up to 100 rows, narrow/wide layouts, multiple tables, themes, resizing, and source-mode transitions.

- Keep sticky table headers and table bodies synchronized horizontally, including scrolling directly over a pinned header.

- Let wide rendered tables scroll horizontally without squeezing columns or widening the editor, while preserving sticky headers during vertical scrolling. Render bare `<br>` line breaks inside table cells without enabling arbitrary HTML or attributes.

- Keep currency ranges such as `$75–$85` and `$177-$187` as literal text instead of invalid math. Preserve numeric formulas and correctly detect real math later on a line containing prices.

- Fix black/unreadable Mermaid diagrams by retaining safe SVG paint and typography while discarding animation, external-resource, and shadow-host rules. Keep invalid Mermaid error graphics out of the surrounding editor.
- Refresh referenced draw.io diagrams after external changes, deletion, or recreation without modifying the Markdown note; ignore stale read replies and revalidate every file read.
- Expand diagram QA across ten Mermaid families, mixed diagrams, draw.io pages, pan/zoom/reset/source controls, malformed inputs, SVG isolation, and real VS Code file watching.

- Prevent active CSS themes (including older Obsidian-style themes) from replacing callout panel hues with ordinary gray blockquote backgrounds and borders. Keep the tint across every quoted body line, including blank quoted lines.

- Give Live Preview callouts rounded tinted panels instead of inherited blockquote styling. Add local outline icons for Abstract and Warning (including their aliases), and correct title-only and collapsed panel corners.

- Add Copy Absolute Path to the Vault file/folder context menu, using native operating-system paths and validating the selected vault entry before copying.

- Prevent handled Undo/Redo shortcuts from bubbling to VS Code and executing twice; keep formatting and Find shortcuts from also triggering workbench actions. Verify native Cut/Paste followed by one-step Undo/Redo and automatic save, and keep locked document text keyboard-focusable.

- Fix Cut and Delete on native rendered-table selections so they cannot operate on an unrelated stale editor selection. Preserve table structure for plain-text cell selections, support whole-table Cut, and keep ambiguous rich-text selections non-destructive.
- Keep locked table cells noneditable, including mouse clicks and F2, without allowing temporary unsaved text to appear.
- Close an unfinished top-level code fence safely when exiting at the end of a note, preserving its code and matching its fence character and length.
- Expand QA with real system clipboard cut/paste/autosave/undo checks, table selection regressions, and an isolated installed-app vault workflow that can exercise modal trash confirmations outside VS Code's extension-test mode.

- Add a brief glimmer to the Live Preview Lock/Edit switch on locked clicks and edit attempts, matching the native editor's reminder. Unlocking stops it; reduced-motion and forced-color modes suppress the animation.

- Make Markdown Live Preview the default for new installations and missing or invalid viewing preferences. Preserve explicitly saved viewing choices and manual Text Editor switches.

- Stop racing explicit Text Editor selections with automatic tab reopening. Keep defaults in VS Code editor associations and vault-open actions; preserve explicit source opens and splits without delayed retries that switch them back.

- Add an off-by-default Show spaces and line breaks setting to CSS Themes and VS Code Settings. Update open Markdown Live Preview tabs immediately with display-only space, tab, and return markers, without modifying files or clipboard text.

- Restore visible mouse-selection highlighting in Markdown Live Preview. Copy partial rendered-table text correctly, bridge table-to-paragraph drags into editor selections, and test mixed code/table content and long scrolling selections in both Edit and Locked modes.

- Replace the always-visible table toolbar with a compact Table options control. Show descriptive action labels on demand, explain when a cell must be selected, and support keyboard navigation, Escape dismissal, and automatic closing when focus leaves the table.

- Fix code-block collapsing at the eight-line boundary. Live Preview now uses CodeMirror folding state instead of hiding transient DOM rows, preserving collapsed blocks through scrolling, resizing, and unrelated edits. Copy retains all hidden code, keyboard expansion remains available, and unfinished fences include their final line. Markdown Preview uses the same eight-line minimum.

- Match Markdown Editor's compact Lock/Edit control in Markdown Live Preview: an outlined pill with lock and pencil icons, a highlighted active mode, keyboard operation, and accessible mode labels. The lock still blocks edits at the transaction boundary.

- Review the conversation's functionality requirements and record implemented features, view-specific gaps, and remaining release gates in `docs/FUNCTIONALITY_REVIEW_2026-09-22.md`.
- Preserve unselected text in unfinished code fences, preserve multi-cursor deletion semantics, and stop section-exit commands from erasing code that resembles empty Markdown markup or mistaking an opening fence for its closing delimiter.
- Activate automatically at startup and for Markdown so default-vault setup and autosave do not require first opening an extension view. Recheck the current vault after asynchronous autosave authorization.
- Preserve intentional source splits and preview/focus state during default-editor conversion, cancel stale closed-tab retries, and avoid copying unrelated workspace editor associations into user settings.
- Refresh Markdown Preview copy/collapse controls when incremental rendering replaces a code node, so Copy uses the current text. Clarify that our Obsidian compatibility and rendering protections apply to Markdown Live Preview, not VS Code's built-in Markdown Editor.

- Match Obsidian's completed-task appearance by striking through checked task text immediately; unchecking removes the strikethrough, and checkbox edits continue to use the automatic-save path.

- Reject a pre-positioned symlink at the default `~/Documents/Markdown Vault` leaf, verify directory identity across canonicalization, and open only the verified canonical path; reject literal and percent-encoded Unicode bidi controls in authored links to prevent destination spoofing.

- Harden custom CSS and draw.io parsing: reject modern nested CSS rules that could escape preview-content scoping and obscure trusted controls, and reject XML DTD/entity declarations before `DOMParser` can perform external or expansion work.

- Create and open `~/Documents/Markdown Vault` from an empty VS Code window by default, without replacing an existing workspace; expose an application-level setting to disable this startup behavior.

- Exercise native Document Vault Home/Arrow/Enter navigation across packaged platforms and CSS Themes Tab/radio-arrow/action reachability against installed macOS and Windows VSIX builds; retain platform-independent Linux sidebar keyboard coverage and leave manual VoiceOver/Orca judgment for accessibility sign-off.

- Verify the shipped Document Vault can create a Markdown note and folder through native input boxes and expose both entries with accessible file/folder labels; strengthen manifest coverage that trusted file, folder, and symlink rows expose the Trash-only action alongside the existing native macOS Trash commit gate.

- Exercise typed-property validation and cancel, callout and task toggles, table grid navigation and edit cancel, footnote navigation, and diagram source escape entirely through keyboard input in a clean-profile installed VSIX, while proving the dedicated accessibility fixture remains byte-identical.

- Keep in-vault Markdown links, wikilinks, Document Vault opens, and newly created notes in Live Preview when it is configured as the default editor, while leaving attachments with VS Code's normal opener.

- Add a real macOS VS Code desktop journey for local knowledge navigation: an alias filters the native Quick Switcher, keyboard list navigation opens the existing note, the empty picker shows the recent note, a unique body phrase populates vault search, native Backlinks distinguishes linked from unlinked mentions and opens the source note, and the Tags tree opens a prefiltered search containing its nested-tag result.
- Preserve valid structured vault-search results in the native picker after the extension query engine evaluates `tag:`, `task:`, `property:`, and other filters; VS Code's secondary fuzzy matcher no longer hides rows whose rendered text does not repeat the query syntax.
- Extend the installed-VSIX smoke gate with an isolated disabled-extension profile: an existing Obsidian-style vault opens in VS Code's ordinary text editor, Markdown remains byte-identical, and `.obsidian/app.json` remains byte-identical in trusted, Restricted Mode, and disabled runs.
- Localize the Command Palette category and add AST-backed language gates covering every manifest command, setting, view, and trust description plus argument completeness and placeholder parity for all extension-host and webview US English messages.
- Add a real macOS compatibility journey proving that an encoded relative Markdown link opens its in-vault target, a local PNG reaches Live Preview only through validated host-delivered bytes, two split custom editors mount for the same note, and an external replacement converges in both panes.

- Reconcile externally created, renamed, and deleted folders in both the native Document Vault tree and the local metadata index, including Unicode and emoji paths. Directory-renamed notes are matched by verified filesystem identity, overlapping subtree scans recheck every candidate, and a bounded debounced prune closes provider event-coalescing races without changing note bytes.

- Strengthen Restricted Mode coverage so the inert diagram/custom-CSS browser gate also types a real plain-Markdown edit and verifies that the validated edit message still crosses the boundary while privileged rendering remains disabled.

- Add a real-host macOS network-policy journey proving that an HTTPS image activates only after an explicit workspace-scoped opt-in, emits exactly its expected intercepted request, and returns immediately to blocked-media state when the opt-in is revoked without changing the tracked workspace settings.

- Exercise all six checked-in malicious Markdown fixtures in the real macOS VS Code custom editor, including the 4,096-embed stress case, while observing requests and proving no code execution, command-triggered workbench closure, active unsafe URL, outside-vault disclosure or mutation, or adjacent filesystem change.

- Tighten the webview CSP review: remove inline-style permission from Outline, nonce every live-theme-preview style block, retain CSS-only inline permission solely for CodeMirror runtime layout and isolated theme-card rendering, and regression-test the exact resource roots and network directives.

- Add a real-host macOS hostile-Markdown journey proving that raw HTML stays inert and editable, `javascript:`, `command:`, unsafe data URLs, and outside-vault file URLs never remain active; default-blocked remote media emits no sentinel network request; and traversal attempts cannot disclose or modify an adjacent outside-vault canary.

- Add a reproducible macOS-only desktop integration runner for native text undo/redo, real Live Preview keyboard edit/undo/redo/save and external-change synchronization with the backing `TextDocument`, one-step vault move/link undo/redo, and case-only rename undo/replay/inverse behavior without requiring Accessibility permission.

- Add a two-launch isolated-profile integration gate proving that deletion of the rebuildable cache is recovered at the next VS Code startup, restoring private body search and navigation from Markdown without persisting sensitive values or changing `.obsidian` settings.

- Add a macOS extension-host probe proving that an authorized vault deletion moves the exact unchanged Markdown file into the operating-system Trash and cleans up only its UUID-named test artifact.

- Add real extension-host evidence that the persisted vault cache omits frontmatter values, task text, and body-derived search tokens, and that deleting it followed by a rebuild restores local search and navigation.

- Keep the strict one-second large-note viewport gate enabled on the documented reference Mac while treating shared-runner wall-clock timings as informational; hosted CI still exercises all five mounts, editability, and host-message behavior.

- Prevent case-only rename staging and automatic dirty-document saves after the active vault or Workspace Trust becomes stale, while retaining exact rollback if authorization changes during staging.

- Recheck active-vault and Workspace Trust authorization before every note, folder, intermediate-directory, and attachment filesystem creation, in addition to the existing post-write commit checks.

- Bind the exclusive attachment-write primitive to the active vault and Workspace Trust at commit time, removing the exact file before returning when authorization becomes stale.

- Revalidate the active vault and Workspace Trust at the trash commit boundary so a trust or workspace transition cannot authorize a delayed deletion.

All notable changes to this extension are documented here.
This project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- Support mouse text selection and deletion throughout Live Preview, including
  exact-source copy/delete for a selected rendered table and whole-block
  deletion when every visible line of fenced code is selected.
- Match Obsidian 1.13.7 Shift+Enter behavior: create a soft continuation line
  without another bullet, number, or task checkbox, aligned beneath list text.
- Keep table header rows visible while long tables scroll, and add accessible
  collapse/expand controls to fenced code blocks longer than eight lines in
  Markdown Live Preview and Markdown Preview.
- Add a deterministic 100-note Obsidian comparison vault spanning ten syntax,
  interaction, stress, and security categories; verify every note with the
  shipped Live Preview bundle and record a native Obsidian 1.13.7 comparison.
- Reuse one VS Code preview tab by default when opening files from Document
  Vault and local knowledge views, with a **Vault file tabs** setting that can
  instead keep every file in a separate tab.
- Keep an accessible copy button on every fenced code block in Markdown Live
  Preview and Markdown Preview, including single-line blocks; bound preview
  scanning and clipboard payloads and never use network access.
- Respect an explicit **Reopen Editor With: Text Editor** choice instead of
  immediately forcing the configured default editor again.
- Add immediate Command+Return (macOS) and Ctrl+Return (Windows/Linux) escape
  behavior for fenced code and highlighted text, and prevent a normal line
  inserted after a closing fence from retaining code-block styling.
- Promote the universal VSIX to a Windows, macOS, and Linux release candidate;
  run the focused desktop keyboard, undo/redo, autosave, navigation, local-media,
  and hostile-Markdown journeys on all three operating systems, and exercise
  operating-system Trash on every platform.
- Make VS Code's Markdown Editor the default viewing mode for new installations
  while preserving any viewing mode the user has explicitly selected.
- Let a second Return on the final blank line of a fenced code block move the
  caret to a normal Markdown line after the closing fence, including when the
  block is at the end of the file, while preserving ordinary multiline code
  entry and Down Arrow navigation through the closing fence.
- Name the Document Vault tree after the actual local folder shown in Finder,
  refresh its affected parent immediately after external filesystem events,
  and run one 50 ms coalesced reconciliation pass so bulk changes and folder
  renames converge reliably without introducing visible refresh lag.
- Add a reusable multi-file Obsidian advanced-syntax comparison vault and
  browser regression suite; add Live Preview highlights, distinct standard
  callout icons and color families, and Obsidian-compatible non-empty task
  states while preserving the extension's stricter inert-HTML and offline
  defaults.
- Continue ordered-list numbers and unchecked task boxes when Return is pressed,
  leave numbered and task lists immediately from an empty item, and render nested
  bullet levels with distinct solid, hollow, and square markers while preserving
  ordinary compatible Markdown markers in the file.
- Standardize repository paths, documentation, source comments, samples, tests,
  and interface text on US English. Locale compatibility catalogs now mirror
  the US English source catalog, and CI rejects non-English scripts in text
  files, non-ASCII tracked paths, and a defined set of non-US spellings. The
  language gate rejects symbolic links and text files larger than 16 MiB so an
  untrusted contribution cannot make CI read outside the checkout or exhaust
  memory through this scanner.
- Keep rendered tables mounted while keyboard focus moves between their cells,
  preventing a delayed CodeMirror refresh from replacing the focused grid with
  raw Markdown during arrow-key navigation.
- Keep Quick Switcher and vault search from silently missing an in-flight vault
  initialization; Quick Switcher retries only against the replacement index
  when its original index becomes stale during the unsaved-document flush.
- Replace regex-based draw.io label stripping, Mermaid edge counting, inline-math detection, and CSS comment-tail validation with bounded linear scanners, addressing four high-severity CodeQL findings and adding adversarial regression coverage for nested tags, long escaped math, edge bombs, and comment tails.
- Exercise native Document Vault Home/Arrow/Enter navigation across packaged platforms and CSS Themes Tab/radio-arrow/action reachability against installed macOS and Windows VSIX builds; retain platform-independent Linux sidebar keyboard coverage and leave manual VoiceOver/Orca judgment for accessibility sign-off.
- Verify the shipped Document Vault can create a Markdown note and folder through native input boxes and expose both entries with accessible file/folder labels; strengthen manifest coverage that trusted file, folder, and symlink rows expose the Trash-only action alongside the existing native macOS Trash commit gate.
- Exercise typed-property validation and cancel, callout and task toggles, table grid navigation and edit cancel, footnote navigation, and diagram source escape entirely through keyboard input in a clean-profile installed VSIX, while proving the dedicated accessibility fixture remains byte-identical.
- Open Quick Switcher, vault-search, Backlinks, and other indexed Markdown targets directly in Live Preview when it is the configured default editor; retain one bounded newest line jump through the webview startup handshake so a fresh search result reliably places the CodeMirror caret on its matching line.
- Show the same delayed, sanitized, local-only wikilink preview when a rendered link receives keyboard focus, associate it as an accessible description, and verify the behavior in both the shipped browser bundle and an installed clean-profile VSIX.
- Roll back the exact newly created note, folder, or intermediate note path when its active-vault or Workspace Trust commit guard becomes stale; directory rollback is identity-checked, reverse-order, and deliberately non-recursive.
- Bind native vault commands, Quick Switcher creation, and indexed-note navigation to the vault that started them, rechecking Workspace Trust at mutation commit boundaries so a workspace change cannot act on or reveal a stale vault.
- Make the created-date sort integration probe wait for the watcher-driven tree refresh to converge, eliminating a Linux CI race without weakening the production stale-read guard.
- Cancel an in-progress metadata reset/rebuild when its workspace changes, preventing stale success notices and old-vault work from suppressing recent-note tracking in the new vault.
- Cancel Document Vault expansion and move-destination discovery when the workspace changes, and close the native move picker through an explicit cancellation token before old-vault folder names can remain visible.
- Bind asynchronous Document Vault directory reads, date sorts, and active-file resolution to the current vault generation so an old workspace cannot surface stale filenames after a workspace switch or refresh.
- Bind asynchronous Backlinks and Broken Links calculations to the current vault generation, cancel ongoing old-vault reads and obsolete broken-link scans, and discard stale results after index, active-note, filter, sort, or watcher changes.
- Validate public Backlinks, Broken Links, and Tags command arguments at runtime, require targets to exist in the current vault index, and reject malformed paths, line numbers, tag-query injection, and stale tags before navigation or search UI opens.
- Harden opt-in local diagnostics so embedded, quoted, space-containing, and encoded absolute paths plus credential-like strings are redacted as whole values, while malformed event and field names cannot smuggle sensitive fragments into the bounded log.
- Re-resolve native-tree command arguments and drag payloads through the active vault, ignoring supplied file-type and parent metadata while safely rejecting malformed, stale, outside-vault, and oversized selections.
- Replay an undone case-only rename as a fresh validated vault transaction instead of asking VS Code to replay its canonicalized temporary URI, preserving current-content link rewriting and one-step undo while avoiding the known case-insensitive redo rejection; retire that replay after any intervening document or file mutation, matching VS Code's native redo semantics.
- Add a contributor guide and Node 24 version marker covering secure dependency installation, architectural trust boundaries, required validation, malicious-fixture handling, and review expectations.
- Classify spelling-only renames by verified filesystem identity instead of the operating-system name, so case-sensitive Linux/macOS volumes use normal atomic moves and reject a distinct same-folded destination while truly case-insensitive providers retain the guarded staging path.
- Bound every hosted CI, security, dependency-review, and release-validation job to 30 minutes or less, with a regression gate that rejects any future unbounded workflow job.
- Pinned Linux CI, security scanning, dependency review, and release-matrix jobs to Ubuntu 24.04 so `ubuntu-latest` cannot silently change the validated platform.
- Moved hosted CI and cross-platform release validation from end-of-life Node.js 20 to Node.js 24 LTS and documented the source-build requirement.
- Upgraded the immutable CodeQL workflow pin from the approaching-retirement v3 action to CodeQL Action v4.38.1.
- Made Quick Switcher flush pending open-document metadata before opening and refresh while its index changes, so newly typed unsaved aliases and note metadata appear deterministically.
- Made Restricted Mode integration-profile cleanup retry transient Windows file locks so a passing extension-host run cannot fail solely because VS Code is still releasing `agenthost.log`.

- Generate every scripted webview CSP nonce from the host cryptographic random-number generator instead of `Math.random()`.
- Strip XML Base attributes from renderer SVG so fragment-only Mermaid or draw.io references cannot be rebased to a remote resource.
- Validate renderer SVG URL attributes by namespace-local name as well as serialized prefix, preventing a renamed XLink prefix from bypassing external-resource removal.
- Restrict Mermaid and draw.io output to an explicit reviewed SVG element-and-attribute allowlist, removing unknown renderer vocabulary before insertion.
- Serialize debounced open-document index updates and flush them before vault search candidate selection, so immediate searches deterministically include unsaved edits.
- Keep strict reference-machine latency budgets in `npm test` and the opt-in filesystem benchmark, while hosted CI runs the complete deterministic suite without treating shared-runner contention as product-performance evidence.
- Add a deterministic dependency-policy gate for manifest/lockfile parity, HTTPS registry provenance, SHA-512 integrity, production licenses, and the exact install-script package set; CI and documented source installation now use `npm ci --ignore-scripts`, with compilation and packaging proven to work without dependency lifecycle execution.
- Launch packaged-VSIX installation through the official platform-aware VS Code CLI resolver, including the Windows `code.cmd` archive layout, while retaining isolated trusted and Restricted Mode profiles.
- Make path-containment and source-boundary security tests platform-neutral by deriving fixture paths with the host path API and normalizing checked-out source line endings, allowing the same assertions to run on Windows, macOS, and Linux.
- Keep an opaque open-file lease for each newly written attachment until its editor transaction commits or rolls back, preventing immediate Linux inode reuse from making identity-based cleanup delete another writer's replacement file.
- Refresh immutable GitHub Actions pins to the current official Node 24-based releases, removing the hosted runner's Node 20 deprecation path without using mutable version tags.
- Enable GitHub private vulnerability reporting, dependency security updates, vulnerability alerts, secret scanning, and push protection for the public repository.
- Use the **Local Markdown Vault** command category throughout the manifest and remove a nonexistent lint command from the source-install documentation.
- Rename the fork to **Local Markdown Vault**, assign the source package identity `arronjablonowski.local-markdown-vault`, connect the new GitHub repository while retaining upstream attribution, and replace the inherited Marketplace-focused README with concise source and VSIX installation guidance.
- Add a representative Obsidian-authored core-syntax fixture and a shipped-bundle browser gate covering typed properties, core Markdown, wikilinks and fragments, note/PDF embeds, callouts, math, footnotes, tasks, tags, tables, and inert raw HTML; the documented 95-percent compatibility threshold cannot conceal an individually failing feature.
- Add a packaged Obsidian compatibility contract that distinguishes supported portable Markdown syntax from security-constrained behavior and explicit non-goals, including local-only vault semantics, inert raw HTML, restricted diagrams and CSS, blocked-by-default remote media, and untouched `.obsidian` configuration.
- Extend the checked-in hostile Markdown corpus with malformed and incomplete links, embeds, emphasis, tables, callouts, Mermaid, and raw HTML plus 4,096 repeated unresolved embeds; corpus runs now fail on uncaught browser exceptions and enforce an explicit bounded mount time while retaining an editable visible fallback.
- Replace pointer-only CSS theme-card selection with a localized native radio group, including arrow-key selection, visible focus, and browser-level accessibility coverage for the shipped sidebar bundle and its named theme actions.
- Make every source-backed rendered table cell keyboard reachable, use visible focus to identify the selected row and column, support arrow-key grid navigation plus Enter/F2 editing, and enable structural toolbar actions from keyboard focus without requiring a pointer.
- Complete selected-position table editing with insert-above/below and insert-left/right controls, retain the quick append controls, expose the controls as a localized accessible toolbar, and exercise insertion, deletion, movement, natural ascending/descending sorting, alignment, and append behavior in the shipped browser bundle.
- Localize the Marketplace identity, custom-editor name, activity-bar container, and Settings section through VS Code's localization API, with catalog-symmetry and manifest-placeholder regression gates. Mermaid and draw.io glyph controls now expose descriptive accessible names, including a fit/native toggle whose name follows its state. HTTPS image opt-in has browser coverage proving that a permitted HTTPS request cannot redirect into an HTTP tracking request.
- Add a checked-in, machine-readable malicious protocol corpus covering forged discriminators and fields, negative/overflowing/overlapping offsets, stale document versions, malformed and oversized base64, unsafe MIME types, traversal contexts, response-shape substitution, and a 4,096-message queue flood. Stale edits are now rejected at message receipt and rechecked immediately before execution, while the shared mutation queue proves a hard 64-operation ceiling without retaining overflow. A release-evidence gate also rejects telemetry and general-purpose networking primitives in production source and pins the sole `fetch` site to its packaged JSON asset plus the webview-only CSP origin.
- Derive the Document Vault storage namespace from the SHA-256 hash of the encoded canonical `file:` URI, as required by VLT-003, rather than the raw canonical path. Existing path-hash index caches, recent-note history, and Backlinks preferences migrate into the URI-hash namespace; a new cache is committed before the legacy cache is removed.
- Disable Mermaid HTML labels and protect that setting from document directives, preventing hostile label markup from initiating image requests in Mermaid's temporary render DOM even when HTTPS note images are enabled. Expand the checked-in malicious-content corpus with explicit expected outcomes for HTML/URL, diagram, and deep-YAML attacks, and fail browser tests on every non-harness HTTP(S) request rather than selected test domains.
- Namespace recent-note history and Backlinks filter/sort preferences with the SHA-256 identifier of the canonical vault root, migrate and remove legacy unscoped workspace-state values, reject malformed or oversized recent-note state at runtime, and ignore picker results if the active vault changes while a choice is open.
- Announce successful note/folder creation, rename, move, drag-and-drop, trash, Quick Switcher creation, and index rebuild through VS Code's accessible native notification surface instead of relying on transient status-bar text; messages remain localized and expose vault-relative paths only.
- Sanitize custom preview CSS rule by rule after escape decoding, preserving safe typography when a neighboring rule is rejected and keeping the bundled GitHub-like theme intact; block variable-based, vendor-prefixed, compositing, clipping, visibility, pointer, and control-selector techniques that could hide or impersonate protected editor controls, while continuing to reject every network-bearing rule. Enforce a 1 MiB sanitized-input ceiling, 32 conditional-rule nesting levels, and 10,000 rules before adaptation or DOM insertion.
- Keep only bounded frontmatter property names in the live and persisted vault index, replacing every arbitrary property value with `null`; positive and negated `property:key=value` searches preserve unknown candidates and verify them against a bounded authoritative note read on demand, so passwords, tokens, and other private YAML values are not retained in rebuildable metadata or exposed through the development index API.
- Encode the rebuildable vault cache record by record under its exact 64 MiB UTF-8 ceiling, stop consuming metadata as soon as the ceiling is crossed, persist only effective bounded exclusion settings, and serialize commits through unique temporary files with failure cleanup instead of duplicating an unbounded snapshot before checking its size.
- Compile bounded vault-exclusion patterns once per rebuild, tree listing, and link-rewrite discovery instead of reparsing as many as 256 patterns for every candidate path; the 10,000-item cold-index reference run now completes in 0.80 seconds p95 while preserving anchored, recursive, case-aware, and invalid-pattern behavior.
- Make manual Document Vault index rebuilds cancellable through VS Code progress notifications; cancellation propagates through bounded workers, discards partial metadata, preserves vault files, and permits a clean subsequent rebuild.
- Preserve single-character search candidates in the bounded vault index, allowing exact unlinked-mention verification for one-character note names and punctuation-bearing names or aliases such as `C++` without treating the candidate token itself as a backlink.
- Make Backlinks unlinked-mention context use bounded, case-insensitive literal matching with Unicode-aware word edges and the shared Markdown code-range parser, preventing substrings and earlier inline/fenced code from becoming false mentions or misleading previews.
- Prevent automatic rename and move transactions from rewriting Markdown destinations that lexically escape above the vault root; plain, percent-encoded, backslash, and encoded protocol-relative traversal now remains untouched, while legitimate parent-relative links that stay inside the vault continue to update.
- Cap the complete in-memory vault metadata index at a conservative 128 MiB retained-data estimate; cache loads, replacements, deletions, exclusions, and rebuild failures maintain the same accounting, and crossing the limit atomically disables knowledge features while leaving plain Markdown editing available. Full rebuilds no longer perform a quadratic case-alias scan or schedule thousands of redundant cache writes, reducing the current 10,000-item filesystem benchmark from a failing 3.31 seconds to 0.91 seconds p95.
- Bound inline/property tags, task labels, Markdown/wikilink targets and fragments, and individual search terms before they enter the in-memory vault index; token extraction and candidate search text now stop consuming fields at their limits instead of allocating complete match or joined-field arrays, and persisted-cache validation accepts property names with null placeholders only while enforcing the same producer limits rather than restoring note values or metadata the live parser would never create.
- Align vault-summary production and validation for note identities, aliases, headings, and block IDs; externally created nameless or non-canonical Markdown records are omitted from webview navigation metadata instead of invalidating neighboring notes.
- Make size-aware vault-metadata batching linear by serializing each note summary once instead of repeatedly serializing a growing chunk; the full 10,000-note PRD scale now has a dedicated lossless ordering test.
- Send an explicit empty metadata generation after the last vault note is removed, so open editors immediately discard stale resolved links, embeds, and completion entries.
- Drop oversized or wikilink-breaking aliases and oversized headings while indexing, bound every Live Preview note summary, and split metadata by exact UTF-8 message size as well as item count, preventing hostile notes from invalidating later vault metadata or feeding unsafe labels into completion and native navigation surfaces.
- Require canonical vault-relative paths at both sides of the editor message boundary, rejecting traversal, absolute and drive paths, empty segments, backslashes, and control characters before dispatching note metadata, embed, or local-image messages.
- Bound heading and block wikilink completion to 200 results while re-filtering the complete selected note after every typed character, so large notes cannot create unbounded completion lists and late fragments remain discoverable.
- Render top-level and embedded-note local wiki images through the same authorized resource boundary with bounded Obsidian `|width` and `|widthxheight` dimensions, useful filename alternative text, and inert handling for invalid or excessive size suffixes.
- Make wikilink autocomplete search aliases and vault-relative paths as first-class bounded results; selecting an alias inserts the shortest unambiguous target plus `|Alias`, unsafe aliases are never offered, and exact vault paths now take precedence over colliding basenames or aliases during resolution.
- Explain rejected image paste and drop operations in a localized protected alert, including unsupported formats, empty files, batch/byte limits, and unreadable browser data, while still creating no attachment or editor mutation.
- Declare every webview document as US English and localize the editor, Outline, CSS Themes, and style-preview document titles through reviewed catalogs.
- Make ordinary rendered links, table and embedded-content links, and embedded-note source links keyboard-focusable with explicit link semantics, so Enter activation matches pointer activation.
- Render quoted wikilink properties—including aliases and every linked item in a list—as keyboard-operable internal links with a separate named edit control; list editing now preserves commas inside wikilink aliases and quoted strings, retains homogeneous number/boolean types, and visibly rejects malformed input instead of corrupting YAML.
- Treat multi-image paste and drop as one bounded, ordered attachment transaction: validate at most 32 raster files and 40 MiB in aggregate, write sequentially, insert all Markdown links in one edit, and identity-safely remove files already created if a later write or the document edit fails.
- Reconcile case-equivalent vault-index records against exact on-disk directory entries after case-only renames, preventing stale aliases, backlinks, and broken-link results while preserving legitimate same-name files on case-sensitive volumes.
- Enforce exact post-commit filename casing for case-only renames even when VS Code canonicalizes an open editor back to the old spelling; dirty source buffers are saved before filesystem-only staging, editor tabs are retargeted across forward and undo casing steps, late deleted temporary tabs are reconciled, and saving after the rename cannot restore the old directory-entry casing.
- Resolve Document Vault resource-scoped settings against the supported workspace folder and canonicalize active-file reveal URIs, eliminating configuration warnings and allowing an editor whose URI retains old case to reveal the exact on-disk tree item.
- Identify the vault-relative source, linked document, or destination that invalidates an optimistic move precondition—including both endpoints of a raced case-only rename—while keeping absolute paths and document content out of user-facing transaction errors.
- Stage and replay case-only renames through an explicit no-overwrite filesystem operation, with guarded restoration if exact temporary-name verification fails.
- Route native vault directory enumeration and operating-system-trash mutations through `VaultService`; listings revalidate directory identity, trash revalidates parent and leaf identities, symlink children remain non-expandable, and no permanent-delete fallback is exposed.
- Reauthorize tree items, Markdown links, wikilinks, and indexed search results as ordinary non-symlink vault files immediately before opening; a real extension-host replacement test proves a stale indexed note swapped for an outside-vault symlink cannot replace the active editor.
- Associate invalid typed-property number input with a visible, localized screen-reader error and clear the error as soon as the value is corrected.
- Remove activation-time quadratic knowledge-view work by indexing wikilink paths, basenames, and aliases, cooperatively yielding during backlink and broken-link scans, and bounding results; isolated 1 MiB Live Preview opens now remain below the 100 ms extension-host blocking budget.
- Deliver vault-note summaries to Live Preview in validated, ordered, generation-scoped chunks so large vaults cannot create a single oversized host/webview message or apply incomplete metadata.
- Add an isolated 10,000-item/1 GiB filesystem benchmark that enforces cold-index and native-tree/index mutation budgets across five trials without treating shared CI timing as release evidence.
- Stop and now explicitly verify syntax-tokenization work while Live Preview tabs are hidden; background changes coalesce until the tab is visible again and hidden webview execution contexts remain discarded.
- Verify index reset/rebuild losslessness against Markdown, binary attachments, and existing `.obsidian` settings, and enforce the 1 MiB editable-first-viewport performance budget across five fresh browser pages.
- Apply case-only file and folder renames through collision-resistant sibling staging in the canonically confined directory; linked renames preserve dirty user text and exact casing through the forward operation and one-step undo without following symlink targets. Redo on case-insensitive macOS remains release-blocked by VS Code's canonical resource model and rolls back safely.
- Compare vault paths by Unicode-canonical segments while preserving authored destination spelling, so link updates remain correct when macOS reports decomposed filenames; rejected workspace edits now have an automated rollback check that restores exact casing without leaked staging files.
- Snapshot every Markdown file used during automatic link-rewrite planning and revalidate its size, timestamp, type, and open-document state immediately before commit; external changes now abort the entire move instead of applying stale text ranges.
- Authorize rename, move, and trash sources by lexical path plus canonical parent: forged outside-vault URIs, descendants of symlinked directories, and the vault root are rejected, while an in-vault symbolic-link leaf remains manageable without following its external target. Trash authorization runs before confirmation and again before deletion, which remains operating-system-trash-only.
- Enforce mutation-source authorization again inside the link-rewrite transaction boundary, preventing future callers from bypassing canonical-parent confinement before a workspace move is planned.
- Confine the native file-manager reveal command to authorized vault entries, preventing forged command arguments from disclosing arbitrary outside-vault filesystem locations.
- Preserve basename-only wikilinks when nested `.markdown` notes are renamed, fixing a fallback that could truncate the destination to `.markd`; encoded Markdown destinations, titles, fragments, embeds, and image dimensions now have explicit compatibility coverage.
- Read closed Markdown files directly during link-rewrite planning instead of loading every candidate into VS Code's document registry, avoiding filename-casing canonicalization and reducing retained document state in large vaults.
- Cancel and serialize superseded Document Vault searches so rapidly changing a query cannot accumulate abandoned background file reads.
- Prevent automatic link updates from rewriting link-like text inside long fenced blocks or inline code spans containing shorter backtick runs.
- Enable Quick Switcher and Vault Search shortcuts from every extension-owned view.
- Resolve backlinks and broken-link checks through case-insensitive wikilink aliases, while suppressing false backlinks from ambiguous basenames or aliases.
- Open vault-confined PDF and common audio wikilinks through VS Code, including unique shortest-path attachment names, without adding inline active-media rendering or operating-system launches.
- Apply exclusion changes consistently to the native vault tree, rebuilt knowledge views, search candidates, and persisted recent-note history.
- Apply the 10,000-note index limit after vault exclusions, retain a separate bounded discovery ceiling, and keep the extension active with localized recovery guidance when startup or live file changes cross either limit; stale or partial knowledge metadata is discarded fail-closed.
- Canonically validate Document Vault file opens so a visible symlink can still be managed as a link but cannot open a target outside the vault.
- Keep draw.io read failures generic across the host/webview boundary instead of echoing attacker-authored paths.
- Restrict privileged draw.io reads to local `.drawio`, `.dio`, and `.drawio.xml` targets, and resolve local link queries without treating them as filename text.
- Apply the automatic link-rewrite ceiling after vault exclusions, with a separate bounded discovery ceiling, so excluded archives do not prevent safe note moves.
- Add a dedicated Restricted Mode extension-host runner that omits the standard VS Code test harness's forced `--disable-workspace-trust` flag and verifies limited activation, editing, and mutation guards in a genuinely untrusted workspace.
- Install the production VSIX into isolated trusted and untrusted profiles and smoke-test the packaged extension without loading the development checkout.

- Added an automated, cross-platform VSIX archive gate that validates CRCs, paths, size bounds, required release guidance, manifest trust declarations, and exclusion of development or sensitive files after every production package build.
- CI, CodeQL, and secret scanning now run on pushes to both `main` and the repository's current `master` branch, closing a branch-name gap in the release gates.

### Changed

- Use one fail-closed workspace classifier across the vault filesystem service and editor resource policy, with explicit coverage for empty, multi-root, remote, virtual, and single-local-folder workspaces.
- Extend the 10,000-item filesystem benchmark with a direct PERF-005 gate that types and saves a real note during a full metadata rebuild, verifies saved-byte and index losslessness, and enforces both interaction-latency and extension-host blocking budgets.
- Security SBOM generation now writes a validated CycloneDX file directly, avoids npm banner corruption from shell redirection, fails CI when the artifact is absent, and retains a separate SBOM in tagged release validation without packaging it in the VSIX.
- The Vitest configuration now uses an explicit ESM module extension, removing the ambiguous CommonJS loader path before Vite changes its configuration-loader default.

### Added

- A local-workspace **Document Vault** tree with safe create, rename, move, trash, sorting, watching, active-note reveal, attachments, exclusions, and atomic link rewriting.
- Atomic multi-selection drag-and-drop moves, one-step undo across file moves and dirty-document link rewrites, collision rollback, and keyboard-first vault rename/trash shortcuts.
- A keyboard-accessible Move command with a bounded, searchable vault-folder picker and the same atomic multi-selection link-rewrite transaction used by drag-and-drop.
- Obsidian-style wikilinks and completion, heading/block navigation, safe note and image embeds, typed editable properties, callouts, bundled math, footnotes, tags, interactive tasks, and expanded table controls.
- Ordinary Markdown heading and block anchors now navigate within the current note or reveal the matching section after opening another vault note.
- A local incremental metadata index powering Quick Switcher, phrase/filter vault search with source snippets, backlinks, bounded unlinked mentions, nested tags, recent notes, and network-inert hover previews.
- Native Backlinks view controls for linked/unlinked filtering and linked-first, path, or recently-modified sorting, persisted only in workspace state.
- A Rebuild Vault Index action that discards rebuildable metadata and clears vault-local recent-note history without modifying notes.
- A native Broken Links view for missing or ambiguous notes and missing heading/block fragments, with source-line navigation.
- Quick Switcher fuzzy ranking across filenames, paths, aliases, and headings, including abbreviation-style subsequence matching.
- A checked-in hostile Markdown corpus plus automated malicious-content, performance, and Axe accessibility gates, CycloneDX SBOM generation, and supply-chain checks.
- Localized, vault-relative screen-reader labels for Document Vault files, folders, symlinks, backlinks, tags, and broken-link results; native view tooltips no longer expose absolute filesystem paths.
- Opt-in local diagnostics with a 500-entry/64 KiB ring buffer, structured redaction, immediate clearing when disabled, and no upload path; unconditional protocol console warnings were removed.
- Shipped compatibility and migration guidance plus a release-blocking checklist covering security, data integrity, packaged-VSIX smoke tests, performance evidence, and Windows/macOS/Linux validation.
- Added foreground custom-editor undo/redo integration coverage, pending-edit flush coverage, and an on-demand/tag-triggered Windows, macOS, and Linux release-validation workflow.
- Added real extension-host coverage for incremental vault watcher updates, deletion, contextual local search, indexed-note opening, recent-note ordering, and unsaved-note search; generated CSS test fixtures are now removed after each run.

### Security

- Recheck Workspace Trust inside queued and post-prompt operations: attachment batches roll back before further writes or document edits, local draw.io bytes are withheld, unresolved-note creation stops, and custom-style reads, previews, configuration changes, and filesystem mutations fail closed if the workspace becomes restricted after dispatch.
- Revoke Document Vault authority synchronously when workspace folders change: vault resolution rechecks the exact workspace identity after canonicalization, stale filesystem services reject later reads and mutations, old Quick Switcher/search pickers close, overlapping reinitializations serialize by generation, and link transactions revalidate the active generation immediately before commit.
- Apply the 64-operation mutation ceiling to undo and redo as well as editor and attachment edits; overflow is discarded instead of being retained in an unbounded promise chain, and a failed task cannot poison later accepted work.
- Accept only one webview initialization handshake per visible lifecycle, preventing repeated valid `ready` messages from starting redundant document snapshots, vault-metadata transfers, and syntax-tokenization work.
- Bound privileged link navigation to one in-flight action with a four-action burst and one-token-per-second refill, preventing forged valid messages from spawning unbounded external launches, warning dialogs, or vault navigation.
- Remote images are blocked by default and only explicit HTTPS images can be enabled per workspace. There is no extension-managed synchronization, account, telemetry, analytics, publishing, or background upload.
- Remote-image permission no longer inherits from user-global settings: each workspace or workspace folder must opt in explicitly. HTTPS image and external-link validation now rejects malformed authorities, one-letter unknown URI schemes, drive-relative protocol ambiguity, and encoded control/header injection in `mailto:` targets before browser or shell handling.
- Local vault links are opened only inside VS Code; unsupported local formats now fail closed instead of being delegated to the operating system, preventing executable-like vault files from being launched by a Markdown click.
- Standalone, multi-root, or remote documents no longer promote a containing directory into an implicit resource root. Attachments, relative files, local diagrams, and local link navigation now require the one supported local workspace-folder vault, while plain Markdown editing remains available.
- All webview messages use strict runtime schemas and size/queue limits. Local reads and writes use canonical vault containment with symlink checks.
- Vault metadata parsing now combines the 2 MiB per-note size ceiling with a 250 ms elapsed-time deadline.
- Vault exclusion patterns are bounded, segment-aware, filesystem-case-aware, and consistently hide matched folders with their descendants.
- Persisted vault metadata now uses a versioned, 64 MiB-bounded cache envelope with strict record validation; malformed, duplicate, traversal-bearing, content-bearing, or stale cache data is discarded and rebuilt.
- Vault-search regular expressions run through a pinned RE2-compatible, linear-time engine instead of JavaScript's backtracking engine. Pattern and compiled-program sizes remain bounded, and unsupported flags or syntax are rejected before execution.
- Custom CSS now rejects decoded external schemes and protocol-relative locations anywhere in the stylesheet, including quoted `image-set()` and `image()` sources that do not use `url()`. Browser security tests rebuild the webview before execution and assert these forms make no request even when Markdown HTTPS images are enabled.
- Hidden editor and CSS-preview webviews no longer retain live execution contexts. Editors restore only strictly bounded caret, selection, and scroll hints while reloading their text from the authoritative VS Code document.
- Pasted attachments now require the decoded bytes to match the declared PNG, JPEG, GIF, WebP, or BMP signature before any vault file is created; disguised HTML, XML, SVG, and mismatched formats fail closed.
- Local and pasted raster headers are now parsed before browser decoding; malformed dimensions, sides over 16,384 pixels, and canvases over 64 megapixels fail closed to bound decompression-driven memory use.
- Base64 message validation now rejects non-canonical padding bits without decoding or duplicating the payload in memory.
- The vault is no longer a webview resource root. Local images are canonically confined, size- and signature-checked, read by the host, and delivered as revocable in-memory blobs, so a panel receives only the specific raster bytes it requested.
- Document Vault name validation and transaction failures now use an explicit US English allowlist. Users receive reviewed, actionable reasons; unknown provider errors fall back safely without exposing paths or raw system messages.
- Mermaid, draw.io, and embedded-note error live regions no longer reflect raw parser or forged host-message text. Known resource limits stay actionable and localized; unknown failures use bounded generic guidance.
- Local-image, draw.io-file, and embedded-note reads now have independent extension-host concurrency gates (4/4/8) in addition to matching webview limits. Forged messages can no longer bypass the client queue and fan out dozens of large filesystem reads.
- Vault-relative URI construction now rejects absolute, drive-relative, UNC, empty-segment, control-character, and traversal paths before a URI can reach any filesystem caller.
- Restricted Mode no longer sends custom theme contents to the CSS-theme sidebar or leaves mutation controls looking active. Trusted thumbnail previews now use the same fail-closed CSS policy as the editor and are paint-contained so theme rules cannot obscure surrounding extension controls.
- Sidebar setting messages now accept only the exact `defaultEditor` and `codeTheme` manifest enum values; forged strings are rejected before configuration mutation.
- Custom themes are capped at 1,000 files and 1 MiB of CSS before host reads are retained or applied. Sidebar and preview validators now enforce the same ceiling in encoded bytes rather than undercounting multi-byte text.
- The dedicated live CSS preview now applies the same fail-closed stylesheet policy as the document editor, clears stale output above 1 MiB, and coalesces document reads while the user types.
- UTF-8 message limits now reject an oversized UTF-16 lower bound before encoding, preventing the validator itself from allocating an attacker-sized duplicate buffer.
- Integration undo/redo checks now establish VS Code editor-group focus and wait for webview context keys before dispatch, reducing false failures in fast extension-host runs.
- CSS thumbnail paint containment is enforced as inline-important host state, so higher-specificity shadow-theme selectors cannot override the boundary.
- Rejected custom CSS now produces a localized protected live-region warning outside the theme scope, and the warning clears after the theme becomes safe.
- The rebuildable vault cache no longer duplicates frontmatter values, task text, or body-derived search tokens on disk. Its schema was advanced so prior caches are discarded and rebuilt from the authoritative Markdown files.
- GitHub Actions dependencies are pinned to exact upstream commit hashes across CI, release validation, CodeQL, dependency review, artifact upload, and secret scanning.
- Malformed editor, outline, CSS-sidebar, and CSS-preview messages now produce opt-in local diagnostics at most once per category per second without retaining the rejected payload.
- Editor initialization no longer discloses unused host-generated document or workspace webview URIs. Local resources continue to cross only validated, canonically confined host message boundaries.
- Documents larger than the 20 MiB Live Preview protocol limit now receive a localized, script-free explanation with guidance to use the ordinary Markdown editor instead of opening to a blank webview.
- Recent notes now track ordinary text-editor and custom-editor tab activation, not only notes opened through extension commands. State writes are serialized so rapid tab changes retain deterministic recency order.
- Rebuilding the vault index now drains and suppresses pending recent-note writes while clearing history, preventing an activation event from repopulating the just-reset list.
- The automated vault performance fixture now exercises the full 10,000-note PRD scale with 130,000 wikilinks instead of relying on an 8,000-note proxy.
- Host-to-webview syntax-highlighting messages now require ordered token ranges inside their declared code block and a strict foreground/emphasis style allowlist; forged layout or overlay declarations are rejected.
- Sanitized Mermaid and draw.io SVG now renders inside paint-contained shadow roots. Renderer styles cannot target surrounding editor controls, and shadow-escape selectors are removed before insertion.
- SVG and custom-theme stylesheet security checks now share CSS comment and escape decoding, preventing encoded `:host`, `url()`, scheme, and at-rule spellings from bypassing their respective policies.
- Diagram SVG sanitization now rejects additional active/resource-loading elements, CSS animations and transitions, escape-obfuscated URL attributes, and unreasonable root dimensions or view boxes before shadow-root insertion.
- YAML property detection and parsing now remain bounded before parser allocation, require a mapping root, reject duplicate keys, count scalar values, keys, and expanded aliases toward the 5,000-node limit, and reject circular aliases before they can reach widget serialization.
- Mermaid rendering is serialized behind a 16-item pending queue with one enqueue-to-output deadline, preventing documents with many diagrams from starting unbounded concurrent renderer work.
- Vault metadata code masking now uses the same UTF-16 offset model as the parser, so emoji and other astral characters cannot shift masks and expose code-block links, tags, or tasks to the index.
- CRLF Markdown now uses an explicit bidirectional host/webview offset map: CodeMirror receives parser-friendly LF text, edits and syntax tokens map back to raw VS Code offsets, and inserted text retains the document's configured line-ending convention.
- Incremental editor updates are reconciled against the authoritative post-edit document; ambiguous mixed-line-ending or provider-normalized changes fall back to a full snapshot instead of risking host/webview divergence.
- Notes that become unindexable now invalidate stale search, backlink, tag, and cache entries and notify the affected knowledge views.

- Raw HTML is inert. Mermaid and draw.io output is sanitized and bounded; YAML, math, diagrams, embeds, CSS, documents, and pasted images have resource limits.
- Restricted Mode retains plain Markdown editing while disabling remote resources, diagrams, user CSS, attachments, and vault-wide mutations.

### Changed

- Quick Switcher explicit creation now accepts safe vault-relative paths such as `Projects/New Note`, creates required in-vault folders, and suppresses the create action for traversal, absolute paths, reserved names, or excessive nesting.

## [0.2.0] — 2026-09-10

### Added

- **Search and replace** (`Ctrl+F`), in a panel that floats over the top-right
  of the editor the way VS Code's own does. Replace is collapsed behind a
  chevron, since finding is much the more common of the two. `Enter`/`F3` step
  through matches, `Ctrl+D` adds the next occurrence as a cursor, `Esc` closes
  the panel; case, whole-word and regular-expression modes are all available.
  Searching runs against the raw Markdown, so `](url)`, a table's pipes and a
  heading's `#` are findable while the preview hides them — and a match inside
  hidden syntax reveals that syntax, so what was found is always visible.
- **Multiple cursors now actually work.** The editor never enabled CodeMirror's
  multiple-selection support, so the multi-cursor behavior `Ctrl+B`/`Ctrl+I`
  already documented had no way to arise, and `Ctrl+D` would have collapsed to
  a single cursor.
- `.markdown` files open in the live preview, alongside `.md`.

### Changed

- **The UI now uses the reviewed US English catalog.** Every menu, button,
  tooltip, and message follows the same language policy regardless of document
  content, and nothing users write is translated or transmitted.
- The CSS-theme preview samples use US English so typography remains consistent
  with the rest of the interface.
- The Marketplace description now leads with `.drawio` rendering, which no
  other Markdown extension offers.

### Fixed

- **A rendered image could not be edited.** Clicking one placed no caret,
  because a widget ignores every event unless it says otherwise — so the line
  never gained a cursor and the `![alt](url)` behind it stayed hidden. Dragging
  across the URL to select it had the same problem, and searching for part of
  it scrolled to the image but left it rendered.
- **The text cursor was black on dark themes.** The editor draws its own caret
  to support multiple cursors, and the library default for that is a hardcoded
  black; it now follows the VS Code theme like the native caret already did.
- Removed a leftover `**/temp/readonly/*` file pattern that let this editor
  claim unrelated files.
- The "CSS Themes" sidebar view had a blank title (a single space).

### Note on the version number

`0.1.0` was prepared but never published, so its changes are listed here.
Search and replace is one of the things `1.0.0` is waiting on; math, footnotes,
callouts and export are still missing.

## [0.0.12] — 2026-09-02

### Added

- **draw.io diagrams render in place**, the same way a Mermaid diagram already
  does. Write one two ways: a ` ```drawio ` fence holding the diagram XML, or a
  `![](diagram.drawio)` reference to a `.drawio` file sitting beside the
  document. Putting the cursor in a fence reveals its source, as with every
  other block. A file with more than one page shows a page indicator in its
  toolbar.
- **AWS architecture shapes are included**, so a diagram drawn with them shows
  the intended symbols rather than a grid of plain boxes. Shape colors come
  from the diagram file itself — nothing is substituted or re-themed, in either
  a light or a dark editor.

### Security

- A `.drawio` file reference is read only from the document's own folder tree,
  and only up to 5MB. The path in a `![](…)` is just text in the document, so
  without this an opened Markdown file could have pointed at any path on disk.

## [0.0.11] — 2026-09-01

### Added

- **Editable tables.** A table now stays rendered while you work in it, in the
  style of Obsidian's table editor. Clicking a cell makes that one cell
  editable in place and shows its raw Markdown, so `**bold**` survives a
  round-trip; `Tab`/`Shift+Tab` move between cells, `Enter` commits and `Esc`
  discards. Only the edited cell's own span is written back, leaving the rest
  of the row's text, padding and pipes byte-identical, so an edit cannot
  reflow the source or break the table's structure. Column widths are pinned
  for the duration of an edit, so swapping a cell's rendered text for its
  longer source no longer makes the whole table lurch sideways.
- **A `</>` code-mode button on every rendered block** — tables, Mermaid
  diagrams, frontmatter, and fenced code blocks — for reaching the Markdown
  behind it. Cell editing cannot change a table's *structure* (adding a row,
  editing the alignment row, repairing a broken table), so there has to be a
  deliberate way back to the source; giving every block the same control puts
  it in the same place whatever the block is. On a code block, whose text is
  already visible, it reveals the ` ``` ` fence lines and puts the caret on
  the language tag.
- **A `⧉` copy button on fenced code blocks.** Selecting a code block by hand
  sweeps up the hidden ` ``` ` fence lines and any indentation the block is
  nested under; the button copies the block's contents exactly.
- **Adding a row or a column to a table**, from thin strips along its bottom and
  right edges. Unlike a cell edit, which rewrites one span, these rebuild the
  table whole — a new column has to appear in the header, the delimiter row and
  every data row at once — while keeping the column alignments and the
  indentation of a table nested under a list item.

### Changed

- **Clicking a Mermaid diagram now pans it instead of switching to its
  source.** Any click whose movement fell under the drag threshold used to be
  read as "show me the source", so a diagram would turn into raw text
  mid-gesture, exactly when it was being panned or zoomed. The `</>` button is
  the way to the source now, and the two can no longer be confused.
- **Table cell text can be selected and copied.** Dragging across cells
  highlights their text as ordinary text; previously the press was canceled
  outright, so the rendered cells could not be selected at all.
- **Clicking a link follows it.** Opening a link used to require Ctrl/Cmd-click;
  a plain click fell through to the editor, which put the caret in the text and
  unrendered the link into its `[label](url)` source. Ctrl/Cmd-click still
  works.

### Fixed

- **Text typed into a table cell being written twice.** Committing a cell
  re-renders the table, and the DOM swap that follows fired `focusout` on the
  old element, committing it a second time — so `Enter`, `Tab` and a structural
  edit each turned "oneXY" into "oneXYXY".
- **`Tab` losing whatever was typed in the cell it moved to.** The commit that
  precedes the move rebuilds the widget, replacing every cell element, so the
  destination held across it was a node no longer in the document — and the
  keyboard handler still lived on the discarded table, leaving `Enter`, `Esc`
  and further `Tab`s dead in the new cell.
- **A rendered block flipping to its raw source on a stray click.** Clicking
  near a table — its outer edge, the shared line between two rows, the strip
  above it — or simply clicking repeatedly could revert it to pipe text, often
  several times in a row. Three separate causes: the caret was being dragged
  *through* a block on the way somewhere else and that counted as entering it;
  the browser's own word-selection on the second click of a rapid pair looked
  like a drag-select and made the handler bail out; and the block's own bounds
  were tested rather than its surrounding box, leaving unguarded bands (30px
  above a table, 7px below) that belonged to no block at all. The guards apply
  only to block widgets: they also gate whether a heading shows its `#` and
  whether `**bold**` shows its asterisks, so applying them everywhere would
  stop a click placing the caret for editing on any ordinary line.
- **Links to files failing with an OS "file not found (0x2)" dialog.** Every
  link was passed to the shell via `Uri.parse`, which is right only for one
  that already carries a scheme. A relative link — `./notes.md`, `../img/a.png`,
  or a bare `notes.md`, the ordinary case in a Markdown file — parsed into a
  scheme-less URI that resolved against nothing. Relative links are now resolved
  against the document's own folder and opened in the editor, with a fragment
  (`#heading`) split off and percent-encoding decoded first; a missing target
  gets a message naming the path instead of an OS error.
- **A Mermaid diagram's reset (`↺`) not returning to the size it started at.**
  It reset the zoom but stayed in full-size mode, whose 1× is the diagram's
  natural width — so from a zoomed-in view the diagram shrank part-way and
  stopped, still larger than the fitted view it began from. It now goes all
  the way back.
- **Table cells rendering differently from every other Markdown renderer once
  their content got the least bit involved.** A cell's content is drawn outside
  CodeMirror, so it was rendered by a handful of hand-written regexes rather
  than by the parser. Anything past one flat construct came out wrong:
  `***bold italic***` kept stray asterisks, `**a *b* c**` and `**2 * 3**`
  collapsed into nonsense, `_underscore_` emphasis and images were not
  recognised at all, a lone `*` used as a multiplication sign turned into
  spurious italics, multi-backtick code spans broke apart, links with a title
  stayed raw text, and a link nested in bold never became a link. Cells now go
  through the same parser the rest of the document uses, so they follow GFM
  exactly. Backslash escapes, `<`/`&`, autolinks and `<br>` are handled too;
  any other raw HTML in a cell is shown literally rather than injected.
- **Column alignment (`|:--|:-:|--:|`) was ignored.** Every column rendered
  left-aligned.
- **Rows with too few or too many cells rendered ragged.** GFM fixes a table's
  column count at its delimiter row: short rows are now padded with empty cells
  and any overflow is dropped, so the table stays rectangular.

## [0.0.10] — 2026-08-27

### Fixed

- **Cursor landing on the wrong line, and jumpy scrolling.** Rendered tables,
  Mermaid diagrams, and frontmatter blocks carried their spacing as a CSS
  `margin`, which sits outside the box CodeMirror measures. Each one quietly
  dropped 14px from the editor's internal height map, and the error accumulated
  down the document — a click near the top of a file landed one line off, and
  further down, three. Documents with many tables or diagrams were worst
  affected. The spacing now lives inside the measured box, so positions match
  the rendering exactly, at any scroll position.
- **Layout lurching when a Mermaid diagram finished rendering.** Diagrams render
  asynchronously, and the editor was never told the block had grown from a
  one-line placeholder to its full height. The same applies to images as they
  load, and to the diagram fit/native toggle.
- **The caret jumping a line away after pressing Enter at the end of a
  paragraph**, then snapping back as soon as you typed. A paragraph now includes
  the blank line that follows it, so its trailing gap sits below that separator
  instead of above it. Rendering is unchanged.

### Added

- Claude Code's read-only output tabs can now be opened in the live preview via
  **Reopen Editor With…**. These are in-memory documents with no file extension,
  so the `*.md` association could never match them.

## [0.0.9] — 2026-07-28

### Fixed

- Tables placed directly under a list item with no blank line between them were
  left as raw text instead of being rendered.

## [0.0.6] – [0.0.8] — 2026-07-23

### Changed

- Marketplace screenshots recropped to show only the editor itself.

## [0.0.5] — 2026-07-23

### Added

- **Bold / italic keyboard shortcuts** (`Ctrl+B` / `Ctrl+I`).
- **Paste and drag-and-drop images.** Dropped files are saved under an `assets/`
  folder beside the document and linked with a plain relative path.
- **Outline view** in the sidebar, listing the document's headings.

### Fixed

- Pasting an image while the cursor sat inside a table corrupted the table.

## [0.0.4] — 2026-07-16

### Changed

- Marketplace listing adjustments.

## [0.0.3] — 2026-07-13

### Added

- **Mermaid fit / native display toggle**, with drag-to-pan and Ctrl+wheel zoom
  in native mode.
- Markdown editing conveniences: auto-pairing for emphasis marks and code
  fences, and automatic spacing after a heading marker.

### Fixed

- Frontmatter in a document stopped every other decoration in the file from
  rendering.
- Doubled vertical spacing on list items and blockquotes.
- Markdown files opened by another extension (an AI chat panel's file link, for
  instance) stayed in the plain text editor instead of switching to the live
  preview.

### Changed

- New installs now start with the VS Code-standard sample theme applied.

## [0.0.2] — 2026-07-09

### Fixed

- CSS theme loading, live-preview auto-reopen, and Mermaid rendering.

## [0.0.1] — 2026-07-08

- Initial Marketplace release.

---
