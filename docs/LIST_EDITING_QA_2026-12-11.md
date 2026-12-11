# Numbered and bulleted list QA — December 11, 2026

## Confirmed issues and fixes

1. **Repeated and skipped displayed numbers.** Live Preview displayed each ordered marker literally, so `1. Alpha`, `1. Bravo`, `9. Charlie` appeared as 1, 1, 9. It now displays 1, 2, 3, following the first item's starting number and each sibling's position. Deleting or inserting items updates the display. Editing a marker reveals its actual source, and rendering alone never rewrites the file. Dot and parenthesis delimiters are supported. Separate and nested lists retain their own starting numbers.
2. **Incorrect bullet shapes in mixed nesting.** Bullet depth counted only unordered-list ancestors. A bullet inside a numbered item therefore appeared as a root bullet. Both ordered and unordered ancestors now contribute to the solid/hollow/square visual cycle.
3. **Stray closing asterisk when typing a callout bullet.** Emphasis pairing could turn a newly typed callout `*` into an empty pair and leave the closing `*` after the item. Typing Space after an otherwise empty line-start pair now completes the bullet. The handler retains literal code, HTML comments, YAML properties, existing emphasis content, and composition/selection behavior.

## Interaction coverage

- 27 new browser scenarios: ordinary lists, callouts, nested quotes, both numbered delimiters, non-one starting numbers, repeated and skipped source numbers, `-`, `+`, `*`, and task items.
- Keyboard creation and continuation, character input, Enter, Tab, Shift+Tab, Home, selection, Backspace, Delete, replacement, and mouse navigation away from markers.
- Verify exact source after continuation and indentation; verify display-only numbering leaves the initial source unchanged.
- Two 2,000-item lists verify numbering at the virtualized end in editing and locked modes.
- Existing spacing, wrapping, list/callout alignment, repeated continuation, full-tab indentation, block indentation, lock, and clipboard regression suites.
- Packaged VS Code regression checks sequential displayed numbers without source mutation, then types two callout asterisk bullets and verifies their exact saved file content in trusted and restricted workspaces.

## Scope

Tests use disposable generated notes; the document shown in the user's screenshot was not modified. This change corrects ordered-list presentation without silently normalizing source markers or converting deliberately unordered items into numbered items. Ordinary Markdown parsing still determines where lists begin and end. Numbered lists beginning with a number other than 1 need a paragraph separator when they follow paragraph text, including a callout heading.

Ordered labels use text nodes, not HTML insertion. Per-render labels are limited to the visible range; walking prior siblings establishes the correct ordinal after scrolling. No network, dependencies, settings, or host-message changes were added.

## Validation

- Compilation and type checking passed.
- All 2,425 deterministic unit tests passed.
- 172 distinct focused browser tests passed: 170 list/lock regressions and two additional long-list scenarios. The final 27-case new scenario file also passed independently.
- Packaged VS Code 1.150.0: all 60 checks passed (32 trusted, 27 restricted, one disabled), including the new saved-list regression in both active modes.
- US English repository verification passed for 814 files.
- The installed extension's host and editor runtime files match the tested VSIX byte for byte.
- Staged secret scanning and whitespace checks passed.

QA logs are available locally under `/tmp/dec11-list-*.log`; these temporary logs are not release artifacts.
