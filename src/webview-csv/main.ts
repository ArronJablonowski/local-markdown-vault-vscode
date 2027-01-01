import { sortedXlsxRows } from '../shared/xlsxSort';
import { bindWorkbookSelection } from './workbookSelection';
import { CSV_LIMITS, parseCsv, sortedCsvRows, csvColumnLabel, type CsvResult } from '../shared/csv';

declare function acquireVsCodeApi(): { postMessage(message: unknown): void; getState(): unknown; setState(state: unknown): void };
const host = acquireVsCodeApi();
const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const separator = element<HTMLSelectElement>('separator');
const headers = document.querySelector<HTMLInputElement>('#headers');
const sheet = document.querySelector<HTMLSelectElement>('#sheet');
const copy = document.querySelector<HTMLButtonElement>('#copy');
const reset = element<HTMLButtonElement>('reset');
const hasHeaders = () => headers?.checked ?? false;
const status = element('status');
const head = element('head');
const body = element('rows');
const previous = element<HTMLButtonElement>('previous');
const next = element<HTMLButtonElement>('next');
const PAGE_SIZE = 100;
let source = '', data: CsvResult = { rows: [], columns: 0 }, page = 0, column = -1, descending = false;
let requestedSheet = 0, requestId = 0;
let cellKinds: string[] = [];
const clearSelection = copy ? bindWorkbookSelection(
	body as HTMLTableSectionElement, copy,
	text => host.postMessage({ type: 'copy', text }),
	message => { status.textContent = message; },
) : undefined;
let firstLoad = true, hostError: string | undefined;
const saved = host.getState();
if (saved && typeof saved === 'object') {
	const state = saved as Record<string, unknown>;
	if (separator && typeof state.separator === 'string' && [',', ';', 'tab'].includes(state.separator)) separator.value = state.separator;
	if (headers && typeof state.headers === 'boolean') headers.checked = state.headers;
	if (Number.isInteger(state.column) && Number(state.column) >= -1 && Number(state.column) < CSV_LIMITS.columns) column = Number(state.column);
	if (Number.isInteger(state.page) && Number(state.page) >= 0 && Number(state.page) < 500) page = Number(state.page);
	descending = state.descending === true;
}

/** Build only the current page, and assign all imported strings as text. */
function render(): void {
	const rows = hasHeaders() ? data.rows.slice(1) : data.rows;
	let order: number[];
	if (column < 0) order = rows.map((_, index) => index);
	else if (sheet) order = sortedXlsxRows({ ...data, cellKinds }, column, descending);
	else order = sortedCsvRows(rows, column, descending);
	const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
	page = Math.min(page, pages - 1);
	const headerRow = document.createElement('tr');
	const corner = document.createElement('th'); corner.textContent = 'Row'; corner.scope = 'col'; headerRow.append(corner);
	for (let index = 0; index < data.columns; index++) {
		const cell = document.createElement('th'); cell.scope = 'col';
		cell.setAttribute('aria-sort', column === index ? descending ? 'descending' : 'ascending' : 'none');
		const button = document.createElement('button');
		const label = hasHeaders() ? data.rows[0]?.[index] ?? '' : '';
		button.textContent = `${csvColumnLabel(index)}${label ? ` · ${label}` : ''}${column === index ? descending ? ' ▼' : ' ▲' : ''}`;
		button.title = `Sort column ${csvColumnLabel(index)} ${column === index && !descending ? 'descending' : 'ascending'}`;
		button.addEventListener('click', () => { descending = column === index ? !descending : false; column = index; page = 0; render(); (head.querySelectorAll('button')[index] as HTMLButtonElement)?.focus(); });
		cell.append(button); headerRow.append(cell);
	}
	head.replaceChildren(headerRow);
	const fragment = document.createDocumentFragment();
	clearSelection?.();
	for (const index of order.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)) {
		const row = document.createElement('tr');
		const number = document.createElement('th'); number.scope = 'row'; number.textContent = String(index + (hasHeaders() ? 2 : 1)); row.append(number);
		for (let field = 0; field < data.columns; field++) {
			const cell = document.createElement('td');
			cell.textContent = rows[index][field] ?? '';
			if (sheet) cell.tabIndex = field === 0 && !fragment.childElementCount ? 0 : -1;
			row.append(cell);
		}
		fragment.append(row);
	}
	body.replaceChildren(fragment);
	status.textContent = `Data rows: ${rows.length.toLocaleString('en-US')} · Columns: ${data.columns}${column < 0 ? '' : ` · Sorted by ${csvColumnLabel(column)} ${descending ? 'descending' : 'ascending'}`}`;
	element('page').textContent = `Page ${page + 1} of ${pages}`;
	previous.disabled = page === 0; next.disabled = page + 1 >= pages;
	// Persist only presentation choices, never potentially sensitive cell values.
	if (!sheet) host.setState({ separator: separator.value, headers: hasHeaders(), column, descending, page });
	if (copy) {
		copy.disabled = rows.length === 0 || data.columns === 0;
		reset.disabled = rows.length === 0 || data.columns === 0;
	}
}
function load(): void {
	if (!firstLoad) page = 0;
	firstLoad = false;
	if (hostError) { showError(hostError); return; }
	try {
		data = parseCsv(source, separator.value === 'tab' ? '\t' : separator.value === ';' ? ';' : ',');
		if (column >= data.columns) column = -1;
		render();
	} catch (error) { showError(error instanceof Error ? error.message : 'Unable to display CSV.'); }
}
function showError(message: string): void {
	clearSelection?.();
	data = { rows: [], columns: 0 }; cellKinds = []; head.replaceChildren(); body.replaceChildren();
	status.textContent = message; element('page').textContent = ''; previous.disabled = true; next.disabled = true;
	if (sheet) reset.disabled = true;
}
separator?.addEventListener('change', load);
headers?.addEventListener('change', () => { column = -1; load(); });
reset.addEventListener('click', () => { column = -1; page = 0; if (sheet) render(); else load(); });
previous.addEventListener('click', () => { page--; render(); });
next.addEventListener('click', () => { page++; render(); });
element('source')?.addEventListener('click', () => host.postMessage({ type: 'openSource' }));
function requestSheet(index: number): void {
	requestedSheet = index;
	requestId++;
	showError('Loading worksheet…');
	if (copy) copy.disabled = true;
	host.postMessage({ type: 'sheet', index, requestId });
}
sheet?.addEventListener('change', () => requestSheet(sheet.selectedIndex));

window.addEventListener('message', event => {
	const message = event.data;
	if (!message || typeof message !== 'object') return;
	if (sheet && (message.type === 'sheet' || message.type === 'sheetError')) {
		if (message.index !== requestedSheet || message.requestId !== requestId) return;
		const names = message.names;
		if (Array.isArray(names) && names.length <= 100 && message.index < names.length
			&& names.every((name: unknown) => typeof name === 'string' && name.length <= 31)) {
			// Keep the native picker open while loading, and replace options only if the workbook changed.
			if (names.length !== sheet.options.length || names.some((name, index) => name !== sheet.options[index].text)) {
				sheet.replaceChildren(...names.map((name: string) => new Option(name)));
			}
			sheet.selectedIndex = message.index;
			sheet.disabled = false;
		}
		if (message.type === 'sheetError') {
			if (typeof message.message === 'string' && message.message.length <= 1024) showError(message.message);
			return;
		}
		if (!Number.isInteger(message.table?.columns) || message.table.columns < 0 || message.table.columns > CSV_LIMITS.columns
			|| !Array.isArray(message.table?.rows) || message.table.rows.length > CSV_LIMITS.rows
			|| message.table.rows.length * message.table.columns > CSV_LIMITS.cells
			|| !Array.isArray(message.table.cellKinds) || message.table.cellKinds.length !== message.table.rows.length
			|| !message.table.rows.every((row: unknown, index: number) => {
				const kinds: unknown = message.table.cellKinds[index];
				return Array.isArray(row) && row.length <= message.table.columns && typeof kinds === 'string'
					&& kinds.length === row.length && /^[nbet ]*$/.test(kinds)
					&& row.every(cell => typeof cell === 'string' && cell.length <= CSV_LIMITS.field);
			})) return;
		data = message.table; cellKinds = message.table.cellKinds; page = 0; column = -1; descending = false;
		render();
	} else if (sheet && data.columns > 0 && message.type === 'copyResult' && typeof message.ok === 'boolean') {
		status.textContent = message.ok ? 'Cells copied.' : 'Could not copy cells.';
	} else if (!sheet && message.type === 'csv' && typeof message.text === 'string' && message.text.length <= CSV_LIMITS.characters) { hostError = undefined; source = message.text; load(); }
	else if (message.type === 'error' && typeof message.message === 'string' && message.message.length <= 1024) { hostError = message.message; source = ''; showError(message.message); if (sheet) sheet.disabled = !sheet.options.length; if (copy) copy.disabled = true; }
});
if (sheet) requestSheet(0);
else host.postMessage({ type: 'ready' });
