import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import JSZip from 'jszip';
import { readXlsx, XLSX_BYTES } from './xlsx';
import { sortedXlsxRows } from './xlsxSort';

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
			table: { rows: [['<img src=x>', '', '10'], ['Alpha 🙂', '', '2'], [], ['TRUE', '']], columns: 3, cellKinds: ['t n', 't n', '', 'b '] },
		});
		expect((await readXlsx(bytes, 1)).table.rows).toEqual([['Second only']]);
		await expect(readXlsx(bytes, 2)).rejects.toThrow(/visible worksheet/);
	});

	it('sorts typed values in mixed columns without changing source strings or moving blanks ahead', async () => {
		const xml = `<worksheet><sheetData>
			<row><c t="inlineStr"><is><t>Amount</t></is></c></row>
			<row><c><v>-2</v></c></row>
			<row><c t="n"><v>-10</v></c></row>
			<row><c><f>1+0.2</f><v>1.2</v></c></row>
			<row><c><v>1.10</v></c></row>
			<row><c t="inlineStr"><is><t>005</t></is></c></row>
			<row><c><f>1+2</f></c></row>
		</sheetData></worksheet>`;
		const { table } = await readXlsx(await changedWorksheet('sheet1.xml', xml), 0);
		expect(sortedXlsxRows(table, 0, false)).toEqual([2, 1, 4, 3, 5, 0, 6]);
		expect(sortedXlsxRows(table, 0, true)).toEqual([0, 5, 3, 4, 1, 2, 6]);
		expect(table.rows.map(row => row[0])).toEqual(['Amount', '-2', '-10', '1.2', '1.10', '005', '']);
	});

	it('decodes workbook escapes per string run and preserves escaped literal syntax', async () => {
		const xml = `<worksheet><sheetData><row>
			<c t="inlineStr"><is><t>Line_x000D_&#10;Next</t></is></c>
			<c t="inlineStr"><is><t>Literal _x005F_x000D_</t></is></c>
			<c t="inlineStr"><is><r><t>_x00</t></r><r><t>0D_</t></r></is></c>
			<c t="str"><f>example</f><v>First_x000D_Second</v></c>
		</row></sheetData></worksheet>`;
		const withSheet = await changedWorksheet('sheet1.xml', xml);
		const zip = await JSZip.loadAsync(withSheet);
		zip.file('xl/sharedStrings.xml', '<sst><si><t>Line_x000D_&#10;Next</t></si></sst>');
		zip.file('xl/worksheets/sheet2.xml', '<worksheet><sheetData><row><c t="s"><v>0</v></c></row></sheetData></worksheet>');
		const bytes = await zip.generateAsync({ type: 'nodebuffer' });
		expect((await readXlsx(bytes, 0)).table.rows).toEqual([['Line\r\nNext', 'Literal _x000D_', '_x000D_', 'First\rSecond']]);
		expect((await readXlsx(bytes, 1)).table.rows).toEqual([['Line\r\nNext']]);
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
