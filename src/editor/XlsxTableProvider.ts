import * as vscode from 'vscode';
import { open } from 'node:fs/promises';
import { constants } from 'node:fs';
import { readBoundedFile } from '../vault/readBoundedFile';
import { createCspNonce } from '../shared/cspNonce';
import { escapeAttribute } from '../shared/i18n';
import { XLSX_VIEW_BODY } from '../shared/csvView';
import { readXlsx, XLSX_BYTES, XLSX_SHEETS, XlsxWorksheetError } from '../shared/xlsx';

interface SheetRequest { index: number; requestId: number }

export class XlsxTableProvider implements vscode.CustomReadonlyEditorProvider {
	static readonly viewType = 'mdLivePreview.xlsx';
	private loadingCount = 0;

	constructor(private readonly context: vscode.ExtensionContext) {}

	openCustomDocument(uri: vscode.Uri): vscode.CustomDocument {
		return { uri, dispose() {} };
	}

	resolveCustomEditor(document: vscode.CustomDocument, panel: vscode.WebviewPanel): void {
		const { webview } = panel;
		const dist = vscode.Uri.joinPath(this.context.extensionUri, 'dist');
		const media = vscode.Uri.joinPath(this.context.extensionUri, 'media');
		webview.options = { enableScripts: true, localResourceRoots: [dist, media] };
		let loading = false, pending: SheetRequest | undefined, disposed = false, copying = false;
		const load = async (request: SheetRequest): Promise<void> => {
			const { index, requestId } = request;
			if (disposed) return;
			if (loading) { pending = request; return; }
			const post = (message: object) => { if (!disposed && !pending) void webview.postMessage({ ...message, index, requestId }); };
			if (document.uri.scheme !== 'file' || document.uri.authority) {
				post({ type: 'sheetError', message: 'Excel Workbook supports local files only.' });
				return;
			}
			if (this.loadingCount >= 2) {
				post({ type: 'sheetError', message: 'Other workbooks are loading. Reopen this workbook to try again.' });
				return;
			}
			loading = true;
			this.loadingCount++;
			try {
				const file = await open(document.uri.fsPath, constants.O_RDONLY | constants.O_NONBLOCK);
				let bytes: Buffer;
				try {
					const stat = await file.stat();
					if (!stat.isFile() || stat.size > XLSX_BYTES) throw new Error('Workbook too large.');
					bytes = await readBoundedFile(file, stat.size);
					const after = await file.stat();
					if (bytes.length !== stat.size || after.mtimeMs !== stat.mtimeMs || after.size !== stat.size) {
						throw new Error('Workbook changed while reading.');
					}
				} finally { await file.close(); }
				if (disposed) return;
				const result = await readXlsx(bytes, index);
				post({ type: 'sheet', ...result });
			} catch (error) {
				post({
					type: 'sheetError',
					names: error instanceof XlsxWorksheetError ? error.names : undefined,
					message: 'Unable to display this worksheet. Check that the workbook is valid and within the viewer limits.',
				});
			} finally {
				this.loadingCount--;
				loading = false;
				const next = pending;
				pending = undefined;
				if (next !== undefined) void load(next);
			}
		};
		const messages = webview.onDidReceiveMessage((message: unknown) => {
			if (!message || typeof message !== 'object' || Array.isArray(message)) return;
			const { type, index, requestId, text } = message as Record<string, unknown>;
			if (type === 'sheet' && Object.keys(message).length === 3 &&
				typeof requestId === 'number' && Number.isSafeInteger(requestId) && requestId > 0 &&
				typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < XLSX_SHEETS) void load({ index, requestId });
			if (type === 'copy' && Object.keys(message).length === 2 && typeof text === 'string' &&
				text.length > 0 && text.length <= 1024 * 1024 && !copying) {
				copying = true;
				void vscode.env.clipboard.writeText(text).then(
					() => { if (!disposed) void webview.postMessage({ type: 'copyResult', ok: true }); },
					() => { if (!disposed) void webview.postMessage({ type: 'copyResult', ok: false }); },
				).then(() => { copying = false; });
			}
		});
		panel.onDidDispose(() => { disposed = true; messages.dispose(); });
		const nonce = createCspNonce();
		const script = escapeAttribute(webview.asWebviewUri(vscode.Uri.joinPath(dist, 'webview-csv.js')).toString());
		const css = escapeAttribute(webview.asWebviewUri(vscode.Uri.joinPath(media, 'webview-csv.css')).toString());
		webview.html = `<!DOCTYPE html><html lang="en-US"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
<title>Excel Workbook</title><link rel="stylesheet" href="${css}"></head><body>
${XLSX_VIEW_BODY}
<script nonce="${nonce}" src="${script}"></script></body></html>`;
	}
}
