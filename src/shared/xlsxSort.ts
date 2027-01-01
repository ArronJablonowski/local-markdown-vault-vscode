import type { CsvResult } from './csv';

/** One marker per stored cell. Sparse positions and uncached results use a space. */
export type XlsxTable = CsvResult & { cellKinds: string[] };

const ranks = { n: 0, t: 1, b: 2, e: 3 } as const;
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/** Sort typed workbook values without changing the displayed or copied strings. */
export function sortedXlsxRows(table: XlsxTable, column: number, descending: boolean): number[] {
	const keys = table.rows.map((row, index) => {
		const value = row[column] ?? '';
		const kind = table.cellKinds[index][column] ?? ' ';
		return { value, kind, index, number: kind === 'n' ? Number(value) : 0 };
	});
	return keys.sort((a, b) => {
		if (a.kind === ' ' || b.kind === ' ') {
			if (a.kind === b.kind) return a.index - b.index;
			return a.kind === ' ' ? 1 : -1;
		}
		const rank = ranks[a.kind as keyof typeof ranks] - ranks[b.kind as keyof typeof ranks];
		const order = rank || (a.kind === 'n' ? a.number - b.number : collator.compare(a.value, b.value));
		return (descending ? -order : order) || a.index - b.index;
	}).map(key => key.index);
}
