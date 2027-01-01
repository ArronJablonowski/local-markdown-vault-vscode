import type { Readable } from 'node:stream';
import { posix } from 'node:path';
import { SaxesParser } from 'saxes';
import { CSV_LIMITS } from './csv';
import type { XlsxTable } from './xlsxSort';

interface ZipEntry { fileName: string; uncompressedSize: number }
interface ZipFile {
	entryCount: number;
	eachEntry(): AsyncIterable<ZipEntry>;
	openReadStreamPromise(entry: ZipEntry): Promise<Readable>;
	close(): void;
}
const zip = require('yauzl') as {
	fromBufferPromise(bytes: Buffer, options: object): Promise<ZipFile>;
};
interface Tag { name: string; attributes: Record<string, string> }
export const XLSX_BYTES = 12 * 1024 * 1024;
const XML_BYTES = 8 * 1024 * 1024;
export const XLSX_SHEETS = 100;
const invalid = () => new Error('Invalid or unsupported XLSX workbook.');

function parseXml(text: string, open: (tag: Tag, path: readonly string[]) => void,
	close: (path: readonly string[]) => void = () => {}, content: (text: string, path: readonly string[]) => void = () => {}): void {
	const stack: string[] = [];
	const parser = new SaxesParser();
	parser.on('doctype', () => { throw invalid(); });
	parser.on('opentag', tag => {
		stack.push(tag.name.split(':').pop()!);
		if (stack.length > 64) throw invalid();
		open(tag, stack);
	});
	parser.on('closetag', () => { close(stack); stack.pop(); });
	parser.on('text', value => content(value, stack));
	parser.on('cdata', value => content(value, stack));
	parser.write(text).close();
}

function relationPart(part: string): string {
	return posix.join(posix.dirname(part), '_rels', posix.basename(part) + '.rels');
}

function resolvePart(base: string, target: string): string {
	// Relationship targets are archive paths, never filesystem paths or URLs.
	if (!target || /[:\\?#%\s]/.test(target)) throw invalid();
	const path = target.startsWith('/') ? posix.normalize(target.slice(1)) : posix.normalize(posix.join(posix.dirname(base), target));
	if (path === '..' || path.startsWith('../') || path.startsWith('/')) throw invalid();
	return path;
}

interface Relationship { type: string; target: string }
function relationships(xml: string): Map<string, Relationship> {
	const result = new Map<string, Relationship>();
	parseXml(xml, ({ attributes: a }, path) => {
		if (path.length !== 2 || path[0] !== 'Relationships' || path[1] !== 'Relationship') return;
		if (a.TargetMode && a.TargetMode !== 'Internal') return;
		if (!a.Id || !a.Type || !a.Target || result.has(a.Id) || result.size >= 4000) throw invalid();
		result.set(a.Id, { type: a.Type, target: a.Target });
	});
	return result;
}

/** OOXML protects a literal escape with _x005F_. One pass preserves it. */
function decodeWorkbookText(text: string): string {
	return text.replace(/_x([0-9a-fA-F]{4})_/g, (_, digits: string) => String.fromCharCode(parseInt(digits, 16)));
}

function isSharedText(path: string): boolean {
	return path === 'sst/si/t' || path === 'sst/si/r/t';
}

function sharedStrings(xml: string): string[] {
	const strings: string[] = [];
	let value = '', run = '';
	parseXml(xml, (_, path) => {
		const key = path.join('/');
		if (key === 'sst/si') value = '';
		if (isSharedText(key)) run = '';
	}, path => {
		const key = path.join('/');
		if (isSharedText(key)) value += decodeWorkbookText(run);
		if (key === 'sst/si') {
			if (strings.length >= CSV_LIMITS.cells) throw invalid();
			strings.push(value);
		}
	}, (text, path) => {
		if (isSharedText(path.join('/'))) {
			run += text;
			if (value.length + run.length > CSV_LIMITS.field) throw invalid();
		}
	});
	return strings;
}

function isInlineText(path: string): boolean {
	return path === 'worksheet/sheetData/row/c/is/t' || path === 'worksheet/sheetData/row/c/is/r/t';
}

function parseSheet(xml: string, strings: string[]): XlsxTable {
	const cellKinds: string[] = [];
	const rows: string[][] = [];
	let row = 0, column = 0, columns = 0, chars = 0;
	let type = '', value = '', run = '';
	parseXml(xml, ({ attributes: a }, path) => {
		const key = path.join('/');
		if (path.length === 1 && key !== 'worksheet') throw invalid();
		if (key === 'worksheet/sheetData/row') {
			row = a.r === undefined ? row + 1 : Number(a.r);
			if (!Number.isInteger(row) || row <= rows.length || row > CSV_LIMITS.rows) throw invalid();
			while (rows.length < row) {
				rows.push([]);
				cellKinds.push('');
			}
			if (rows.length * columns > CSV_LIMITS.cells) throw invalid();
			column = 0;
		} else if (key === 'worksheet/sheetData/row/c') {
			if (a.r !== undefined) {
				const address = /^([A-Z]{1,3})([1-9][0-9]{0,4})$/.exec(a.r);
				if (!address || Number(address[2]) !== row) throw invalid();
				const next = [...address[1]].reduce((index, letter) => index * 26 + letter.charCodeAt(0) - 64, 0);
				if (next <= column) throw invalid();
				column = next;
			} else column++;
			columns = Math.max(columns, column);
			if (columns > CSV_LIMITS.columns || rows.length * columns > CSV_LIMITS.cells) throw invalid();
			type = a.t ?? '';
			value = '';
		} else if (type === 'inlineStr' && isInlineText(key)) run = '';
	}, path => {
		const key = path.join('/');
		if (type === 'inlineStr' && isInlineText(key)) value += decodeWorkbookText(run);
		if (key !== 'worksheet/sheetData/row/c') return;
		if (type === 's' && value !== '') {
			const index = Number(value);
			if (!Number.isInteger(index) || index < 0 || index >= strings.length) throw invalid();
			value = strings[index];
		} else if (type === 'str') value = decodeWorkbookText(value);
		let kind = 't';
		if (value === '') kind = ' ';
		else if ((!type || type === 'n') && value.trim() && Number.isFinite(Number(value))) kind = 'n';
		else if (type === 'b' && (value === '1' || value === '0')) {
			kind = 'b';
			value = value === '1' ? 'TRUE' : 'FALSE';
		} else if (type === 'e') kind = 'e';
		chars += value.length;
		if (chars > CSV_LIMITS.characters) throw invalid();
		const cells = rows[row - 1];
		cellKinds[row - 1] += ' '.repeat(column - 1 - cells.length) + kind;
		while (cells.length < column - 1) cells.push('');
		cells.push(value);
	}, (text, path) => {
		const key = path.join('/');
		if (type === 'inlineStr' && isInlineText(key)) {
			run += text;
			if (value.length + run.length > CSV_LIMITS.field) throw invalid();
		} else if (key === 'worksheet/sheetData/row/c/v') {
			value += text;
			if (value.length > CSV_LIMITS.field) throw invalid();
		}
	});
	return { rows, columns, cellKinds };
}

/** Metadata remains usable when an individual worksheet cannot be displayed. */
export class XlsxWorksheetError extends Error {
	constructor(readonly names: string[]) {
		super('Invalid or oversized worksheet.');
	}
}

/** Opens only workbook metadata, shared strings, and the requested visible sheet. */
export async function readXlsx(bytes: Buffer, sheetIndex: number): Promise<{ names: string[]; table: XlsxTable }> {
	if (bytes.length > XLSX_BYTES || !Number.isInteger(sheetIndex) || sheetIndex < 0 || sheetIndex >= XLSX_SHEETS) throw invalid();
	const archive = await zip.fromBufferPromise(bytes, { autoClose: false, strictFileNames: true, validateEntrySizes: true });
	try {
		if (archive.entryCount > 4000) throw invalid();
		const entries = new Map<string, ZipEntry>();
		for await (const entry of archive.eachEntry()) {
			if (entries.has(entry.fileName)) throw invalid();
			entries.set(entry.fileName, entry);
		}
		let inflated = 0;
		const read = async (name: string): Promise<string> => {
			const entry = entries.get(name);
			if (!entry || entry.uncompressedSize > XML_BYTES) throw invalid();
			const chunks: Buffer[] = [];
			let size = 0;
			for await (const chunk of await archive.openReadStreamPromise(entry)) {
				size += chunk.length;
				inflated += chunk.length;
				if (size > XML_BYTES || inflated > 20 * 1024 * 1024) throw invalid();
				chunks.push(chunk);
			}
			const xml = Buffer.concat(chunks, size);
			const encoding = xml[0] === 0xff && xml[1] === 0xfe ? 'utf-16le' : xml[0] === 0xfe && xml[1] === 0xff ? 'utf-16be' : 'utf-8';
			return new TextDecoder(encoding, { fatal: true }).decode(xml);
		};
		const root = relationships(await read('_rels/.rels'));
		const office = [...root.values()].find(rel => rel.type.endsWith('/officeDocument'));
		if (!office) throw invalid();
		const workbook = resolvePart('', office.target);
		const links = relationships(await read(relationPart(workbook)));
		const sheets: { name: string; part: string }[] = [];
		parseXml(await read(workbook), ({ attributes: a }, path) => {
			if (path.join('/') !== 'workbook/sheets/sheet' || (a.state && a.state !== 'visible')) return;
			const id = Object.keys(a).find(key => key.endsWith(':id'));
			const link = id ? links.get(a[id]) : undefined;
			if (!link?.type.endsWith('/worksheet')) return;
			if (!a.name || a.name.length > 31 || sheets.length >= XLSX_SHEETS) throw invalid();
			sheets.push({ name: a.name, part: resolvePart(workbook, link.target) });
		});
		const selected = sheets[sheetIndex];
		if (!selected) throw new Error('The workbook has no supported visible worksheet at this position.');
		const names = sheets.map(sheet => sheet.name);
		try {
			const shared = [...links.values()].find(rel => rel.type.endsWith('/sharedStrings'));
			const strings = shared ? sharedStrings(await read(resolvePart(workbook, shared.target))) : [];
			return { names, table: parseSheet(await read(selected.part), strings) };
		} catch {
			throw new XlsxWorksheetError(names);
		}
	} finally {
		archive.close();
	}
}
