import { EditorState, Annotation, type Extension, Compartment, Prec } from '@codemirror/state';
import { EditorView, keymap, drawSelection } from '@codemirror/view';
import { listLineStart } from './listLineStart';
import { defaultKeymap, indentWithTab, selectAll, temporarilySetTabFocusMode } from '@codemirror/commands';
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import {
	search,
	closeSearchPanel,
	searchKeymap,
	findNext,
	findPrevious,
	selectNextOccurrence,
} from '@codemirror/search';
import { insertNewlineContinueMarkupCommand, markdown } from '@codemirror/lang-markdown';
import { html } from '@codemirror/lang-html';
import { codeFolding, indentUnit, syntaxTree } from '@codemirror/language';
import { GFM } from './gfmTableFix';
import {
	livePreviewPlugin,
	caretPastTable,
	createLinkClickHandler,
	setRemoteMediaPolicy,
} from './livePreviewPlugin';
import { codeHighlightExtension, setCodeTokens } from './codeHighlightPlugin';
import { blockDecorationsField, dragReleaseRefresh } from './blockDecorations';
import { tableColumnWidths, syncTableColumnWidths } from './tableColumnResize';
import { tableCollapseState, syncCollapsedTables } from './tableCollapse';
import { createBlockReplacementSelectionGuard } from './blockReplacementSelection';
import { calloutState } from './calloutState';
import { htmlDisclosureState } from './htmlDisclosureState';
import { indentMarkdownList } from './quotedListIndent';
import { detectFrontmatter } from './frontmatterWidget';
import { frontmatterExpanded } from './frontmatterDisclosure';
import { yamlCodeDefaults } from './yamlDefaults';
import { setYamlDefault } from './yamlSettings';
import { noteRevealed, protectRenderedBlockFromCaret } from './cmUtils';
import { headingSpaceInputHandler, listMarkerSpaceInputHandler } from './headingSpacePlugin';
import { backtickInputHandler } from './backtickPairPlugin';
import { toggleEmphasisCommand } from './emphasisShortcuts';
import { createImagePasteHandler, flushPendingImagePastes, type ImagePasteRejection } from './imagePasteHandler';
import { announceReady, getWebviewState, postToHost, onHostMessage, setWebviewState } from './vscodeApi';
import { setDrawioFilePoster, handleDrawioFileMessage, clearDrawioFileCache } from './drawioFileClient';
import {
	searchRevealExtension,
	markingSearchSelection,
	openSearchPanelFocused,
	preserveSearchPanel,
} from './searchReveal';
import { t } from '../shared/i18n';
import { adaptMarkdownCss, sanitizePreviewCss, scopePreviewCss } from '../shared/cssAdapter';
import type { VaultNoteSummary } from '../shared/messages';
import { setDiagramRenderingAllowed } from './diagramLang';
import { mathDecorationsField } from './math';
import { footnoteDecorations } from './footnotes';
import { setVaultNotes, setWikilinkOpener, wikilinkCompletionExtension, wikilinkDecorations } from './wikilinks';
import { clearWikiEmbedCache, handleWikiEmbedMessage, setWikiEmbedPoster } from './wikiEmbedClient';
import { clearLocalImageCache, handleLocalImageMessage, setLocalImageContext, setLocalImagePoster } from './localImageClient';
import { tagDecorations } from './tags';
import { makePersistedEditorState } from './persistedState';
import {
	escapeFencedCode,
	exitFencedCodeOnBlankLine,
} from './codeFenceEditing';
import { escapeInlineHighlight, exitInlineHighlightOnEnter } from './inlineHighlightEditing';
import { insertSoftLineBreak } from './softLineBreak';
import { deleteFullySelectedFencedCode } from './blockSelection';
import { exitEmptyMarkdownSection } from './sectionEditing';
import { handleCodeClipboardResult, setCodeClipboardPoster } from './codeClipboard';
import { renderedSelection } from './renderedSelection';
import { clipboardShortcuts } from './clipboardShortcuts';
import { isHistoryShortcut, renderedNoteShortcuts } from './renderedNoteShortcuts';
import { createCalloutPasteHandler } from './calloutPaste';
import { whitespaceMarkers } from './whitespaceMarkers';
import { refreshPreview } from './previewRefresh';
import { PendingEdits } from './pendingEdits';
import { listHangingIndent } from './listHangingIndent';
import { navigationScrollGuard } from './navigationScrollGuard';
import { pointerScrollAnchor } from './pointerScrollAnchor';
import { commitActiveDraft, readActiveDraftSnapshot, setActiveDraftInputHandler, setUncommittedDraftHandler } from './activeDraft';
import { classifyDraftRecovery, makeDraftRecovery, parseDraftRecovery, mergeDraftRecovery, readPersistedDraftRecovery, stripDraftRecovery, type DraftRecovery } from './draftRecovery';
import { applyNormalizedTextChanges } from '../shared/lineEndings';
import { isEditorDocumentWithinLimit } from '../shared/messageValidation';
import { createSpreadsheetPasteHandler, isolatedSpreadsheetPaste, showSpreadsheetPasteWarning } from './spreadsheetPaste';
import { setDiagramHostVisibility } from './diagramVisibility';
import { setStickyTableHeaders } from './tableHeaderSettings';
import { typingIntegrity } from './typingIntegrity';
import { FoldAllControls } from './foldAll';

const remoteChange = Annotation.define<boolean>();
// Match Obsidian's list editing: continue list and task markers on Enter, but
// leave a list immediately when its current item is empty. CodeMirror's default
// inserts an extra blank line before leaving a two-item tight list.
const continueMarkdownMarkup = insertNewlineContinueMarkupCommand({ nonTightLists: false });

let view: EditorView | undefined;
let baseVersion = 0;
const pending = new PendingEdits();
// The host acknowledges one batch at a time; later typing stays ahead of this baseline.
let editInFlight = false;
let baselineText = '';
let inFlightText: string | undefined;
let currentVaultPath = '';
let recovery: DraftRecovery | undefined;
let recoveryField: Element | undefined;
let blockedRecoveryField: Element | undefined;
let awaitingResync = false;
let processingHostSnapshot = false;
let recoveryRequestId = 0;
let recoveryRequest: { id: number; conflict: boolean; text: string; baselineText: string } | undefined;
let recoveryBlocked = false;
let pendingSave = false;
const pendingHistory: Array<'undo' | 'redo'> = [];
let flushTimer: ReturnType<typeof setTimeout> | undefined;
let workspaceTrusted = false;
let vaultNotesChunkGeneration = -1;
let pendingVaultNoteChunks: VaultNoteSummary[] = [];
let editingAllowed = true;
let initialEditingModeReceived = false;
let modeButton: HTMLButtonElement | undefined;
let foldControls: FoldAllControls | undefined;
const editingCompartment = new Compartment();
const whitespaceCompartment = new Compartment();

function flush() {
	flushTimer = undefined;
	if (editInFlight || awaitingResync || processingHostSnapshot || recoveryBlocked) return;
	if (!view || pending.empty) {
		pending.clear();
		for (const type of pendingHistory.splice(0)) postToHost({ type });
		if (pendingSave) { pendingSave = false; postToHost({ type: 'save' }); }
		if (view) flushPendingImagePastes(view);
		return;
	}
	const { changes } = pending.takeBatch()!;
	inFlightText = applyNormalizedTextChanges(baselineText, changes);
	if (inFlightText === baselineText) {
		// An identical replacement need not create a host version. Discard it
		// locally so the strict monotonic ACK guard cannot strand a no-op batch.
		inFlightText = undefined;
		captureRecovery();
		queueMicrotask(flushNow);
		return;
	}
	editInFlight = true;
	captureRecovery();
	postToHost({ type: 'edit', baseVersion, changes });
}

function scheduleFlush() {
	if (flushTimer !== undefined || editInFlight) return;
	// Dispatch before a same-turn tab close can destroy the renderer.
	flushNow();
}

function flushNow() {
	if (flushTimer) {
		clearTimeout(flushTimer);
		flushTimer = undefined;
	}
	flush();
}

function requestHistory(type: 'undo' | 'redo'): boolean {
	if (editingAllowed && pendingHistory.length < 64) {
		pendingHistory.push(type);
		flushNow();
	}
	return true;
}

function applyUserCss(css: string) {
	let styleEl = document.getElementById('mlp-user-css') as HTMLStyleElement | null;
	if (!styleEl) {
		styleEl = document.createElement('style');
		styleEl.id = 'mlp-user-css';
		document.head.appendChild(styleEl);
	}
	const sanitized = sanitizePreviewCss(css);
	styleEl.textContent = scopePreviewCss(adaptMarkdownCss(sanitized.css));
	setCssDiagnostic(sanitized.rejected);
}

function setImagePasteDiagnostic(reason?: ImagePasteRejection): void {
	let warning = document.getElementById('mlp-image-paste-warning');
	if (!warning) {
		warning = document.createElement('div');
		warning.id = 'mlp-image-paste-warning';
		warning.setAttribute('role', 'alert');
		document.body.appendChild(warning);
	}
	if (!reason) {
		warning.hidden = true;
		warning.textContent = '';
		return;
	}
	const messages: Record<ImagePasteRejection, Parameters<typeof t>[0]> = {
		unsupported: 'imagePaste.unsupported',
		empty: 'imagePaste.empty',
		tooMany: 'imagePaste.tooMany',
		tooLarge: 'imagePaste.tooLarge',
		unreadable: 'imagePaste.unreadable',
		busy: 'imagePaste.busy',
		stale: 'imagePaste.stale',
	};
	warning.textContent = t(messages[reason]);
	warning.hidden = false;
}

function setCssDiagnostic(rejected: boolean): void {
	let warning = document.getElementById('mlp-css-warning');
	if (!warning) {
		warning = document.createElement('div');
		warning.id = 'mlp-css-warning';
		warning.setAttribute('role', 'status');
		warning.setAttribute('aria-live', 'polite');
		warning.textContent = t('css.unsafeIgnored');
		document.body.appendChild(warning);
	}
	warning.hidden = !rejected;
}

function persistEditorUiState() {
	if (!view) return;
	const { anchor, head } = view.state.selection.main;
	const state = makePersistedEditorState(anchor, head, view.scrollDOM.scrollTop);
	if (state) setWebviewState(recovery ? mergeDraftRecovery(state, recovery) ?? state : state);
}

function captureRecovery(extra?: string): boolean {
	if (!view) return true;
	const activeField = readActiveDraftSnapshot();
	const fieldOwner = activeField ? document.activeElement ?? undefined : undefined;
	// Locking CodeMirror does not disable an existing property input. Continue
	// journaling that same field while its earlier copy is pending, but never
	// replace a divergent-source conflict with the newly displayed host text.
	if (recoveryBlocked && (!blockedRecoveryField || fieldOwner !== blockedRecoveryField)) return true;
	const field = extra ? { residualText: extra } : activeField;
	const residual = field?.residualText;
	const text = (field?.documentText ?? view.state.doc.toString()) + (residual ? `\n\n${residual}` : '');
	const next = editInFlight || residual
		? parseDraftRecovery({ version: 1, baselineText: inFlightText ?? baselineText, draftText: text, currentVaultPath,
			// A native close may finish saving either side of this unacknowledged
			// batch. Accept only those exact snapshots, never a guessed prefix.
			...(editInFlight && inFlightText !== baselineText ? { alternateBaselineText: baselineText } : {}),
			...(residual ? { requiresSeparatePreservation: true } : {}) })
		: makeDraftRecovery(baselineText, text, currentVaultPath);
	if (!next && (editInFlight || text !== baselineText)) {
		// Never replace a valid journal with undefined merely because a newer
		// snapshot exceeds the security limit. Normal editing is bounded below;
		// an invalid property residual may still require a manual copy.
		recoveryNotice(t('recovery.tooLarge'));
		persistEditorUiState();
		return false;
	}
	recoveryField = fieldOwner ?? (extra && recovery?.draftText === text ? recoveryField : undefined);
	recovery = next;
	persistEditorUiState();
	postToHost({ type: 'draftSnapshot', text, baselineText: inFlightText ?? baselineText,
		...(next?.alternateBaselineText !== undefined ? { alternateBaselineText: next.alternateBaselineText } : {}),
		...(residual ? { requiresSeparatePreservation: true } : {}) });
	return true;
}

setActiveDraftInputHandler(() => { captureRecovery(); });
setUncommittedDraftHandler(text => {
	if (!captureRecovery(text) || !recovery) return;
	const draft = recovery;
	// Blur can occur while CodeMirror is rebuilding a widget; lock/reconfigure
	// only after that update finishes, retaining the exact captured field text.
	queueMicrotask(() => {
		if (recoveryRequest?.conflict) return;
		recovery = draft;
		persistEditorUiState();
		preserveLocalDraft(draft, true);
	});
});

function recoveryNotice(message: string, retry = false): void {
	let notice = document.getElementById('mlp-recovery-notice');
	if (!notice) {
		notice = document.createElement('div'); notice.id = 'mlp-recovery-notice'; notice.setAttribute('role', 'alert');
		document.body.appendChild(notice);
	}
	notice.replaceChildren(document.createTextNode(message));
	if (retry) {
		const button = document.createElement('button'); button.textContent = t('recovery.retry');
		button.onclick = () => { if (recovery) preserveLocalDraft(recovery, true); };
		notice.appendChild(button);
	}
}

function preserveLocalDraft(draft: DraftRecovery, conflict: boolean): void {
	// Losing focus while a conflict copy is being written must not downgrade the
	// request into a checkpoint whose reply can no longer unlock the editor.
	if (recoveryRequest?.conflict || recoveryRequest && !conflict &&
		recoveryRequest.text === draft.draftText && recoveryRequest.baselineText === draft.baselineText) return;
	const id = ++recoveryRequestId;
	recoveryRequest = { id, conflict, text: draft.draftText, baselineText: draft.baselineText };
	if (conflict) {
		blockedRecoveryField = draft === recovery && recoveryField?.isConnected &&
			draft.baselineText === (inFlightText ?? baselineText) && draft.currentVaultPath === currentVaultPath
			? recoveryField : undefined;
		recoveryBlocked = true;
		view?.dispatch({ effects: editingCompartment.reconfigure(EditorView.editable.of(false)) });
		recoveryNotice(t('recovery.preserving'));
	}
	postToHost(conflict
		? { type: 'preserveDraft', requestId: id, text: draft.draftText }
		: { type: 'checkpoint', requestId: id, text: draft.draftText, baselineText: draft.baselineText,
			...(draft.alternateBaselineText !== undefined ? { alternateBaselineText: draft.alternateBaselineText } : {}) });
}

function settleFocusedDraft(): boolean {
	const extra = commitActiveDraft();
	if (!captureRecovery(extra)) return false;
	if (extra && recovery?.requiresSeparatePreservation) preserveLocalDraft(recovery, true);
	flushNow();
	return true;
}

function createExtensions(): Extension[] {
	// HTML in notes must not acquire untyped closing tags during ordinary input.
	const markdownSupport = markdown({ extensions: GFM, htmlTagLanguage: html({ matchClosingTags: false, autoCloseTags: false }) });
	return [
		// Locked mode is enforced at the transaction boundary, not just by hiding
		// the caret. This also blocks edits dispatched by rendered task, property,
		// and table controls while still allowing authoritative host updates.
		EditorState.transactionFilter.of((transaction) => {
			if (transaction.docChanged && !transaction.annotation(remoteChange) &&
				!pending.canEnqueue(transaction.changes, Boolean(transaction.annotation(isolatedSpreadsheetPaste)))) {
				queueMicrotask(() => transaction.annotation(isolatedSpreadsheetPaste)
					? showSpreadsheetPasteWarning('busy') : recoveryNotice(t('recovery.editQueueFull')));
				return [];
			}
			if (transaction.docChanged && !transaction.annotation(remoteChange) &&
				!isEditorDocumentWithinLimit(transaction.newDoc.toString())) {
				queueMicrotask(() => recoveryNotice(t('recovery.tooLarge')));
				return [];
			}
			if (editingAllowed && !recoveryBlocked || !transaction.docChanged || transaction.annotation(remoteChange)) return transaction;
			shineLockedToggle();
			return [];
		}),
		editingCompartment.of(EditorView.editable.of(editingAllowed && !recoveryBlocked)),
		// A non-contenteditable (locked) document still needs keyboard focus for
		// selection, Copy, and the guarded editor shortcuts.
		EditorView.contentAttributes.of({ tabindex: '0' }),
		whitespaceCompartment.of([]),
		markdownSupport,
		indentUnit.of('    '),
		EditorState.tabSize.of(4),
		codeFolding(),
		frontmatterExpanded,
		yamlCodeDefaults,
		// Extend closeBrackets' default pair set (`( [ { ' "`) with the emphasis
		// marks so `*bold/italic*` and `_italic_` also auto-pair and wrap a
		// selection when typed — the same mechanism VS Code and most editors use
		// for quotes. Backtick is deliberately left out here: it's handled by its
		// own `backtickInputHandler` below (see that file for why).
		markdownSupport.language.data.of({ closeBrackets: { brackets: ['(', '[', '{', "'", '"', '*', '_'] } }),
		closeBrackets(),
		headingSpaceInputHandler,
		listMarkerSpaceInputHandler,
		backtickInputHandler,
		typingIntegrity,
		calloutState,
		htmlDisclosureState,
		livePreviewPlugin,
		tableColumnWidths,
		tableCollapseState,
		syncCollapsedTables,
		syncTableColumnWidths,
		listHangingIndent,
		navigationScrollGuard,
		pointerScrollAnchor,
		wikilinkDecorations,
		wikilinkCompletionExtension,
		tagDecorations,
		blockDecorationsField,
		createBlockReplacementSelectionGuard(remoteChange),
		mathDecorationsField,
		footnoteDecorations,
		dragReleaseRefresh,
		codeHighlightExtension,
		Prec.highest(createLinkClickHandler((href) => postToHost({ type: 'openLink', href }))),
		createSpreadsheetPasteHandler(),
		createCalloutPasteHandler(() => recoveryNotice(t('recovery.tooLarge')), () => recoveryNotice(t('calloutPaste.parsing'))),
		createImagePasteHandler(
			(atPos, images, needsOwnParagraph) => {
				if (!editingAllowed || recoveryBlocked || editInFlight || !pending.empty || awaitingResync || processingHostSnapshot) return false;
				setImagePasteDiagnostic();
				postToHost({ type: 'pasteImages', atPos, images, needsOwnParagraph, baseVersion });
				return true;
			},
			setImagePasteDiagnostic,
		),
		// Without this a state keeps only one selection range, so Mod-d's
		// multi-cursor search silently collapses to a single cursor — and the
		// multiple-cursor behavior Ctrl+B/Ctrl+I already document never had a way
		// to arise. `drawSelection` renders the extra carets, which the browser's
		// native selection cannot show.
		EditorState.allowMultipleSelections.of(true),
		drawSelection(),
		// Search matches the raw Markdown, which is what the file actually holds —
		// so `](url)` and a table's pipes are findable even while the preview
		// hides them. `searchRevealExtension` is what makes a match inside hidden
		// syntax actually show itself; see that file.
		search({ top: true }),
		searchRevealExtension,
		Prec.highest(keymap.of([
			{ key: 'Home', run: editor => listLineStart(editor), shift: editor => listLineStart(editor, true) },
			{ key: 'Backspace', run: deleteFullySelectedFencedCode },
			{ key: 'Delete', run: deleteFullySelectedFencedCode },
			{
				// Obsidian uses Shift+Enter for a continuation inside the current
				// paragraph/list item. It inserts no new bullet, number, or checkbox.
				key: 'Shift-Enter',
				run: insertSoftLineBreak,
			},
			{
				key: 'Enter',
				run: (editor) => exitFencedCodeOnBlankLine(editor)
					|| exitInlineHighlightOnEnter(editor)
					|| exitEmptyMarkdownSection(editor)
					|| continueMarkdownMarkup(editor),
			},
			{
				key: 'Mod-Enter',
				run: (editor) => escapeFencedCode(editor) || escapeInlineHighlight(editor),
			},
		])),
		// The panel builds its own labels, so they are localized through
		// CodeMirror's phrases facet rather than by rendering them ourselves.
		EditorState.phrases.of({
			Find: t('search.find'),
			Replace: t('search.replace'),
			next: t('search.next'),
			previous: t('search.previous'),
			all: t('search.all'),
			'match case': t('search.matchCase'),
			regexp: t('search.regexp'),
			'by word': t('search.byWord'),
			replace: t('search.replaceButton'),
			'replace all': t('search.replaceAll'),
			close: t('search.close'),
			'current match': t('search.currentMatch'),
			'Go to line': t('search.gotoLine'),
			go: t('search.go'),
			'on line': t('search.onLine'),
		}),
		keymap.of([
			...closeBracketsKeymap,
			// Bound ahead of the defaults below so Mod-f reaches the panel rather
			// than any other handler, and so each jump can mark its selection as a
			// search match. Replace has no default binding in searchKeymap; VS Code
			// puts it on Mod-Alt-f, and the panel carries both fields either way.
			{ key: 'Mod-f', stopPropagation: true, run: openSearchPanelFocused },
			{ key: 'Mod-Alt-f', stopPropagation: true, run: openSearchPanelFocused },
			{ key: 'F3', stopPropagation: true, run: markingSearchSelection(findNext), shift: markingSearchSelection(findPrevious) },
			{ key: 'Mod-g', stopPropagation: true, run: markingSearchSelection(findNext), shift: markingSearchSelection(findPrevious) },
			{ key: 'Mod-d', stopPropagation: true, run: markingSearchSelection(selectNextOccurrence) },
			// Escape closes the panel; it must not swallow the key when no panel is
			// open, so `closeSearchPanel`'s own false return is passed through.
			{ key: 'Escape', run: closeSearchPanel },
			// While focus is inside the panel the editor's own keymap never sees the
			// key: the panel routes what it receives through the "search-panel"
			// scope, which only these bindings serve. Without them Escape did
			// nothing once the field had focus.
			...searchKeymap.filter((binding) => binding.key === 'Escape'),
			// Flush any not-yet-sent keystrokes before asking the host to undo/redo —
			// otherwise the host's document is missing the latest edits when it acts,
			// undoing the wrong change and leaving the webview's local text duplicated
			// relative to what ends up in the file.
			// VS Code forwards bubbled webview shortcuts even when defaultPrevented.
			// Stop these handled keys or one press can undo/redo twice: our ordered
			// host message plus the workbench's forwarded native command.
			{ key: 'Mod-z', stopPropagation: true, run: () => requestHistory('undo') },
			{ key: 'Mod-y', stopPropagation: true, run: () => requestHistory('redo') },
			{ key: 'Mod-Shift-z', stopPropagation: true, run: () => requestHistory('redo') },
			// A delayed native Select All can select newly typed replacement text.
			{ key: 'Mod-a', stopPropagation: true, run: selectAll },
			{ key: 'Mod-b', stopPropagation: true, run: toggleEmphasisCommand('**') },
			{ key: 'Mod-i', stopPropagation: true, run: toggleEmphasisCommand('*') },
			{ key: 'Tab', run: indentMarkdownList, shift: view => indentMarkdownList(view, true), stopPropagation: true },
			indentWithTab,
			...defaultKeymap,
			// Tab indents Markdown, matching the requested Obsidian-style editing
			// behavior. Once the default Escape actions have had a chance to close a
			// panel or simplify a selection, a further Escape temporarily releases
			// Tab to the browser so keyboard users can reach rendered controls and
			// then leave the webview without a focus trap.
			{ key: 'Escape', run: temporarilySetTabFocusMode },
		]),
		EditorView.updateListener.of((update) => {
			foldControls?.update(update);
			if (update.docChanged) {
				const local = update.transactions.filter(tr => tr.docChanged && !tr.annotation(remoteChange));
				if (local.length) {
					for (const tr of local) pending.enqueue(tr.changes, Boolean(tr.annotation(isolatedSpreadsheetPaste)));
					captureRecovery();
					scheduleFlush();
				}
			}
			if (update.docChanged || update.selectionSet || update.viewportChanged) persistEditorUiState();
		}),
		Prec.highest(EditorView.domEventHandlers({
			keydown: event => {
				if (!editingAllowed && (event.key.length === 1 && !event.metaKey && !event.ctrlKey
					|| ['Enter', 'Backspace', 'Delete'].includes(event.key)
					|| (event.metaKey || event.ctrlKey) && ['v', 'x'].includes(event.key.toLowerCase()))) shineLockedToggle();
				return false;
			},
			paste: () => { shineLockedToggle(); return false; },
			mouseup: event => {
				if (event.button === 0 && window.getSelection()?.isCollapsed) shineLockedToggle();
				return false;
			},
			blur: () => { flushNow(); persistEditorUiState(); },
		})),
		renderedSelection,
		clipboardShortcuts,
		renderedNoteShortcuts,
		EditorView.lineWrapping,
	];
}

function shineLockedToggle(): void {
	if (editingAllowed || window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches) return;
	modeButton?.classList.add('mlp-lock-shine');
}

function updateEditingModeUi(): void {
	const root = document.getElementById('mlp-root');
	root?.classList.toggle('mlp-editor-locked', !editingAllowed);
	if (!modeButton) return;
	const label = editingAllowed ? t('editor.mode.editing') : t('editor.mode.locked');
	modeButton.querySelectorAll<HTMLElement>('[data-editing-mode]').forEach((segment) => {
		segment.classList.toggle('is-selected', segment.dataset.editingMode === (editingAllowed ? 'editing' : 'locked'));
	});
	modeButton.title = label;
	modeButton.setAttribute('aria-label', label);
	modeButton.setAttribute('aria-pressed', String(!editingAllowed));
	if (editingAllowed) modeButton.classList.remove('mlp-lock-shine');
}

function setEditingAllowed(next: boolean): void {
	if (editingAllowed === next) {
		updateEditingModeUi();
		return;
	}
	if (!next) {
		flushNow();
		// Live-saved cells no longer need a final text transaction to park the
		// document caret. Do so only at Lock, never during a click into prose.
		if (view && view.state.selection.main.empty) {
			let node = syntaxTree(view.state).resolveInner(view.state.selection.main.head, 1);
			while (node.parent && node.name !== 'Table') node = node.parent;
			if (node.name === 'Table') {
				const anchor = caretPastTable(view.state, node.from, 0);
				if (anchor !== null) view.dispatch({ selection: { anchor } });
			}
		}
	}
	editingAllowed = next;
	view?.dispatch({ effects: editingCompartment.reconfigure(EditorView.editable.of(editingAllowed && !recoveryBlocked)) });
	updateEditingModeUi();
}

function ensureEditingModeButton(): void {
	if (modeButton) return;
	modeButton = document.createElement('button');
	modeButton.type = 'button';
	modeButton.className = 'mlp-editing-mode-toggle';
	modeButton.addEventListener('animationend', event => {
		if (event.animationName === 'mlp-lock-shine') modeButton?.classList.remove('mlp-lock-shine');
	});
	// Fixed local vector icons, never document-derived markup. Keep one native
	// toggle button so Space/Enter and its existing accessible state still work.
	for (const [mode, paths] of [
		['locked', ['M5 7V5a3 3 0 0 1 6 0v2', 'M4 7h8v7H4z', 'M8 10v1']],
		['editing', ['M3 10.5 10.5 3a1.4 1.4 0 0 1 2.5 2.5L5.5 13 2 14z', 'm9 4.5 2.5 2.5']],
	] as const) {
		const segment = document.createElement('span');
		segment.className = 'mlp-editing-mode-icon';
		segment.dataset.editingMode = mode;
		segment.setAttribute('aria-hidden', 'true');
		const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		icon.setAttribute('viewBox', '0 0 16 16');
		icon.setAttribute('width', '16');
		icon.setAttribute('height', '16');
		icon.setAttribute('focusable', 'false');
		for (const geometry of paths) {
			const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
			path.setAttribute('d', geometry);
			icon.appendChild(path);
		}
		segment.appendChild(icon);
		modeButton.appendChild(segment);
	}
	modeButton.addEventListener('click', () => {
		setEditingAllowed(!editingAllowed);
		// Resume at the retained selection after an explicit unlock. Leaving focus
		// on this button would turn the next typed space into another lock action.
		if (editingAllowed && !recoveryBlocked) view?.focus();
	});
	const actions = document.createElement('div');
	actions.className = 'mlp-editor-actions';
	if (view) foldControls = new FoldAllControls(view, actions, () =>
		!recoveryBlocked && settleFocusedDraft() && !recoveryBlocked);
	actions.appendChild(modeButton);
	document.getElementById('mlp-root')?.appendChild(actions);
	updateEditingModeUi();
}

// A fresh EditorState's selection defaults to position 0 — i.e. line 1 — which
// is exactly where a leading frontmatter block's own range starts. Left as-is,
// `cursorTouchesRange` would read that default as "the cursor is touching the
// frontmatter block" and keep it as raw source on every load, never rendering
// the table until the user happened to move the cursor away first. Placing the
// initial selection just past the block (only when one is actually present)
// avoids that without touching the general cursor-reveals-source behavior.
// `fm.to` is the *end of the closing "---" line itself* (correct for the
// decoration range), so it's still on that line — the anchor must go one
// further, past its line break, to actually land outside the block.
function initialStateFor(text: string, persisted = stripDraftRecovery(getWebviewState(), text.length)): EditorState {
	const state = EditorState.create({
		doc: text,
		selection: persisted ? { anchor: persisted.anchor, head: persisted.head } : undefined,
		extensions: createExtensions(),
	});
	if (persisted) return state;
	const fm = detectFrontmatter(state);
	if (!fm) return state;
	if (fm.to === state.doc.length) {
		noteRevealed(fm.from, fm.to, false);
		protectRenderedBlockFromCaret();
	}
	const anchor = Math.min(fm.to + 1, state.doc.length);
	return state.update({ selection: { anchor } }).state;
}

function restoreScrollPosition() {
	if (!view) return;
	const persisted = stripDraftRecovery(getWebviewState(), view.state.doc.length);
	if (!persisted) return;
	requestAnimationFrame(() => {
		if (view) view.scrollDOM.scrollTop = persisted.scrollTop;
	});
}

function createView(text: string) {
	const root = document.getElementById('mlp-root')!;
	view = new EditorView({
		state: initialStateFor(text),
		parent: root,
	});
	ensureEditingModeButton();
	restoreScrollPosition();
}

function resetView(text: string) {
	if (!view) {
		createView(text);
		return;
	}
	pending.clear();
	if (flushTimer) {
		clearTimeout(flushTimer);
		flushTimer = undefined;
	}
	const restoreSearch = preserveSearchPanel(view);
	view.setState(initialStateFor(text));
	foldControls?.reset();
	restoreSearch();
	restoreScrollPosition();
}

// The drawio file client cannot reach the host on its own (it is imported by
// widget code that has no business acquiring the VS Code API); hand it the
// poster this module already owns.
setDrawioFilePoster((message) => postToHost(message as Parameters<typeof postToHost>[0]));
setWikilinkOpener((href) => postToHost({ type: 'openLink', href }));
setWikiEmbedPoster((message) => postToHost(message as Parameters<typeof postToHost>[0]));
setLocalImagePoster((message) => postToHost(message as Parameters<typeof postToHost>[0]));

setCodeClipboardPoster(postToHost);
onHostMessage((message) => {
	// `drawioFile` replies are routed to whichever widget requested them, not
	// handled by the switch below.
	if (handleDrawioFileMessage(message)) return;
	if (handleWikiEmbedMessage(message)) return;
	if (handleLocalImageMessage(message)) return;
	switch (message.type) {
		case 'panelVisibility':
			setDiagramHostVisibility(message.visible);
			document.getElementById('mlp-root')?.setAttribute('data-panel-visible', String(message.visible));
			if (!message.visible) preserveBeforeLeaving();
			break;
		case 'copyCodeResult':
			handleCodeClipboardResult(message.requestId, message.ok);
			break;
		case 'init': {
			processingHostSnapshot = true;
			const stored = recovery ?? readPersistedDraftRecovery(getWebviewState());
			if (view && !recoveryBlocked && !settleFocusedDraft()) {
				processingHostSnapshot = false;
				awaitingResync = true;
				break;
			}
			const draft = recovery ?? stored;
			const classification = draft ? classifyDraftRecovery(draft, message.text, message.currentVaultPath) : 'matches-draft';
			editInFlight = false;
			inFlightText = undefined;
			awaitingResync = false;
			pendingHistory.length = 0;
			workspaceTrusted = message.workspaceTrusted;
			baseVersion = message.version;
			baselineText = message.text;
			currentVaultPath = message.currentVaultPath;
			vaultNotesChunkGeneration = -1;
			pendingVaultNoteChunks = [];
			setLocalImageContext(message.currentVaultPath);
			setRemoteMediaPolicy(message.remoteMedia);
			setDiagramRenderingAllowed(message.diagramRenderingAllowed);
			if (!initialEditingModeReceived) {
				editingAllowed = message.editingMode === 'editing';
				initialEditingModeReceived = true;
			}
			setVaultNotes(message.vaultNotes, message.currentVaultPath);
			applyUserCss(message.workspaceTrusted ? message.css : '');
			// A re-init means a different document (or the same one reloaded), so
			// files read for the previous one must not be served from cache.
			clearDrawioFileCache();
			clearWikiEmbedCache();
			clearLocalImageCache();
			resetView(message.text);
			processingHostSnapshot = false;
			if (draft && classification === 'unchanged-baseline') {
				recovery = draft;
				view!.dispatch({ changes: { from: 0, to: view!.state.doc.length, insert: draft.draftText } });
			} else if (draft && classification === 'divergent') {
				recovery = draft;
				persistEditorUiState();
				preserveLocalDraft(draft, true);
			} else { recovery = undefined; captureRecovery(); }
			updateEditingModeUi();
			flushNow();
			break;
		}
		case 'invalidateDrawioFiles':
			clearDrawioFileCache();
			if (view) view.dispatch({ effects: refreshPreview.of(null), annotations: remoteChange.of(true) });
			break;
		case 'ackEdit':
			// Stale acknowledgments must not release a newer batch or replace its baseline.
			if (awaitingResync || !editInFlight || message.version <= baseVersion) break;
			baseVersion = message.version;
			if (inFlightText !== undefined) baselineText = inFlightText;
			inFlightText = undefined;
			editInFlight = false;
			captureRecovery();
			flushNow();
			break;
		case 'draftPreserved': {
			if (!recoveryRequest || recoveryRequest.id !== message.requestId) break;
			if (recoveryRequest.conflict) {
				// A field corrected back to the host baseline no longer needs a
				// recovery copy, even if the superseded invalid value failed to save.
				if (message.ok || !recovery) {
					// The immutable request may contain an older field value. Keep the
					// latest bounded journal, even after blur, and preserve it once the
					// previous request finishes instead of flooding the host per input.
					if (recovery && (recovery.draftText !== recoveryRequest.text ||
						recovery.baselineText !== recoveryRequest.baselineText)) {
						recoveryRequest = undefined;
						preserveLocalDraft(recovery, true);
						break;
					}
					recoveryBlocked = false; recovery = undefined;
					blockedRecoveryField = undefined; recoveryField = undefined;
					view?.dispatch({ effects: editingCompartment.reconfigure(EditorView.editable.of(editingAllowed)) });
					captureRecovery();
					if (message.ok) recoveryNotice(t('recovery.saved'));
					else document.getElementById('mlp-recovery-notice')?.remove();
				} else recoveryNotice(t('recovery.failed'), true);
			}
			recoveryRequest = undefined;
			flushNow();
			break;
		}
		case 'externalUpdate': {
			if (!view) return;
			processingHostSnapshot = true;
			const captured = settleFocusedDraft();
			processingHostSnapshot = false;
			if (!captured) { awaitingResync = true; break; }
			if (editInFlight || !pending.empty || recovery) {
				// Offsets belong to the host baseline, not the locally-ahead view.
				// Preserve that view and request a full snapshot before reconciliation.
				awaitingResync = true;
				postToHost({ type: 'resync' });
				break;
			}
			pending.clear();
			if (flushTimer) {
				clearTimeout(flushTimer);
				flushTimer = undefined;
			}
			view.dispatch({
				changes: message.changes,
				annotations: remoteChange.of(true),
			});
			baseVersion = message.version;
			baselineText = view.state.doc.toString();
			captureRecovery();
			clearWikiEmbedCache();
			break;
		}
		case 'codeTokens':
			view?.dispatch({ effects: setCodeTokens.of(message.blocks), annotations: remoteChange.of(true) });
			break;
		case 'setWhitespace':
			view?.dispatch({ effects: whitespaceCompartment.reconfigure(message.enabled ? whitespaceMarkers : []) });
			break;
		case 'setYamlDefaults':
			setYamlDefault(message.collapsed);
			break;
		case 'setStickyTableHeaders':
			setStickyTableHeaders(message.enabled);
			break;
		case 'applyCss':
			if (workspaceTrusted) applyUserCss(message.css);
			break;
		case 'jumpToLine': {
			if (!view) return;
			const { doc } = view.state;
			if (message.line < 1 || message.line > doc.lines) return;
			const pos = doc.line(message.line).from;
			view.dispatch({ selection: { anchor: pos }, scrollIntoView: true });
			view.focus();
			break;
		}
		case 'setCursor': {
			if (!view) return;
			const pos = Math.max(0, Math.min(message.pos, view.state.doc.length));
			view.dispatch({ selection: { anchor: pos }, scrollIntoView: true });
			break;
		}
		case 'vaultNotes':
			vaultNotesChunkGeneration = -1;
			pendingVaultNoteChunks = [];
			clearWikiEmbedCache();
			setVaultNotes(message.notes);
			if (view) view.dispatch({ effects: refreshPreview.of(null) });
			break;
		case 'vaultNotesChunk': {
			// Publish only a complete, ordered generation so completions never see a partial vault.
			if (message.offset === 0) {
				vaultNotesChunkGeneration = message.generation;
				pendingVaultNoteChunks = [];
			}
			if (message.generation !== vaultNotesChunkGeneration || message.offset !== pendingVaultNoteChunks.length) break;
			pendingVaultNoteChunks.push(...message.notes);
			if (pendingVaultNoteChunks.length !== message.total) break;
			const complete = pendingVaultNoteChunks;
			pendingVaultNoteChunks = [];
			clearWikiEmbedCache();
			setVaultNotes(complete);
			if (view) view.dispatch({ effects: refreshPreview.of(null) });
			break;
		}
	}
});

// Widget fields do not receive CodeMirror keymaps. Capture Save at the document
// boundary so their validated draft enters the same ordered host-save path.
document.addEventListener('keydown', event => {
	// Some Linux layouts report lowercase z with Shift held. Resolve history
	// from modifiers before CodeMirror can match its unshifted Undo binding.
	// A replaced rendered control may leave focus on the page between gestures.
	if (view && isHistoryShortcut(event) && event.target instanceof Element
		&& (event.target.closest('.cm-content') || event.target === document.body || event.target === document.documentElement)
		&& !event.target.closest('input, textarea, select, [contenteditable="true"]:not(.cm-content)')) {
		event.preventDefault(); event.stopPropagation();
		requestHistory(event.key.toLowerCase() === 'z' && !event.shiftKey ? 'undo' : 'redo');
		return;
	}
	// A noneditable note otherwise inherits the browser's Space-to-page-scroll.
	// Preserve Space activation on controls and text entry in the Find panel.
	if (!editingAllowed && event.key === ' ' && !event.metaKey && !event.ctrlKey && !event.altKey
		&& !event.isComposing && event.target instanceof Element
		&& !event.target.closest('button, input, textarea, select, a[href], summary, [role="button"], [role="slider"], [contenteditable="true"]')) {
		event.preventDefault();
		shineLockedToggle();
	}
	if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's' && !event.altKey && !event.shiftKey) {
		event.preventDefault(); event.stopPropagation();
		pendingSave = true;
		settleFocusedDraft();
	}
}, true);
const preserveBeforeLeaving = () => {
	if (!settleFocusedDraft()) return;
	if (recovery) preserveLocalDraft(recovery, false);
};
window.addEventListener('blur', preserveBeforeLeaving);
window.addEventListener('pagehide', preserveBeforeLeaving);
document.addEventListener('visibilitychange', () => { if (document.hidden) preserveBeforeLeaving(); });

announceReady();
