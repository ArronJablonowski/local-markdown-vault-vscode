import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import JSZip from 'jszip';
import { readXlsx, XLSX_BYTES } from './xlsx';

const fixture = readFileSync('test/fixtures/viewer-workbook.xlsx');
async function changedWorksheet(name: string, xml: string): Promise<Buffer> {
	const zip = await JSZip.loadAsync(fixture);
	zip.file('xl/worksheets/' + name, xml);
	return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

describe('XLSX workbook projection', () => {
	it('keeps visible sheet order, sparse coordinates, cached values, and literal strings', async () => {
		const bytes = fixture;
		expect(await readXlsx(bytes, 0)).toEqual({
			names: ['Overview & totals', 'Details'],
			table: { rows: [['<img src=x>', '', '10'], ['Alpha 🙂', '', '2'], [], ['TRUE', '']], columns: 3 },
		});
		expect((await readXlsx(bytes, 1)).table.rows).toEqual([['Second only']]);
		await expect(readXlsx(bytes, 2)).rejects.toThrow(/visible worksheet/);
	});

	it('opens only the requested worksheet and allows switching away from invalid sheet data', async () => {
		const bytes = await changedWorksheet('sheet2.xml', '<not-a-sheet/>');
		await expect(readXlsx(bytes, 0)).resolves.toHaveProperty('table.columns', 3);
		await expect(readXlsx(bytes, 1)).rejects.toMatchObject({ names: ['Overview & totals', 'Details'] });
	});

	it.each([
		['declarations', '<!DOCTYPE worksheet><worksheet/>'],
		['unexpected coordinates', '<worksheet><sheetData><row r="1"><c r="A2"><v>1</v></c></row></sheetData></worksheet>'],
		['overwide grid', '<worksheet><sheetData><row><c r="ZZ1"><v>1</v></c></row></sheetData></worksheet>'],
		['invalid shared string index', '<worksheet><sheetData><row><c t="s"><v>9</v></c></row></sheetData></worksheet>'],
		['oversized field', '<worksheet><sheetData><row><c><v>' + 'x'.repeat(65_537) + '</v></c></row></sheetData></worksheet>'],
		['oversized worksheet member', '<worksheet><!--' + 'x'.repeat(8 * 1024 * 1024) + '--></worksheet>'],
	])('rejects %s', async (_, xml) => {
		await expect(readXlsx(await changedWorksheet('sheet1.xml', xml), 0)).rejects.toThrow();
	});

	it('rejects invalid containers and input exceeding the file limit', async () => {
		await expect(readXlsx(Buffer.from('not a workbook'), 0)).rejects.toThrow();
		await expect(readXlsx(Buffer.alloc(XLSX_BYTES + 1), 0)).rejects.toThrow();
	});
});
