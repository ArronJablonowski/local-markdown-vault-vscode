import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
const XLSX_VIEW_BODY = /export const XLSX_VIEW_BODY = `([\s\S]*?)`;/.exec(readFileSync('src/shared/csvView.ts', 'utf8'))![1];

test('XLSX displays only the selected worksheet, sorts, and copies visible cells offline', async ({ page }) => {
	const requests: string[] = [];
	page.on('request', request => requests.push(request.url()));
	const script = readFileSync('dist/webview-csv.js', 'utf8');
	await page.setContent(`<html lang="en-US"><head><title>XLSX QA</title><style>${readFileSync('media/webview-csv.css', 'utf8')}</style></head><body>${XLSX_VIEW_BODY}<script>
	window.messages = [];
	window.acquireVsCodeApi = () => ({ postMessage: message => window.messages.push(message), getState: () => null });
	</script></body></html>`);
	await page.addScriptTag({ content: script });
	const tables = [{ rows: [['<img src=x>', '', '10'], ['Alpha 🙂', '', '2']], columns: 3 },
		{ rows: [['Second only']], columns: 1 }];
	const publish = async (index: number) => {
		await page.evaluate(message => window.dispatchEvent(new MessageEvent('message', { data: message })),
			{ type: 'sheet', index, names: ['Overview & totals', 'Details'], table: tables[index] });
	};
	const messages = () => page.evaluate(() => (window as any).messages);
	expect(await messages()).toEqual([{ type: 'sheet', index: 0 }]);
	await publish(0);
	const sheet = page.getByLabel('Sheet', { exact: true });
	await expect(sheet.locator('option')).toHaveText(['Overview & totals', 'Details']);
	await expect(page.locator('#rows img')).toHaveCount(0);
	await expect(page.locator('#rows')).toContainText('<img src=x>');
	await page.getByRole('button', { name: /^C$/ }).click();
	await expect(page.locator('#rows tr').first()).toContainText('Alpha');
	await page.locator('#rows td').first().focus();
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await page.getByRole('button', { name: 'Copy cells' }).click();
	expect((await messages()).at(-1)).toEqual({ type: 'copy', text: '2' });
	await page.evaluate(() => {
		const cells = document.querySelectorAll('#rows tr:first-child td');
		const range = document.createRange();
		range.setStartBefore(cells[0]);
		range.setEndAfter(cells[2]);
		window.getSelection()!.removeAllRanges();
		window.getSelection()!.addRange(range);
	});
	await page.getByRole('button', { name: 'Copy cells' }).click();
	expect((await messages()).at(-1)).toEqual({ type: 'copy', text: 'Alpha 🙂\t\t2' });
	await sheet.selectOption({ label: 'Details' });
	expect((await messages()).at(-1)).toEqual({ type: 'sheet', index: 1 });
	await expect(page.locator('#rows tr')).toHaveCount(0);
	await page.evaluate(() => {
		window.dispatchEvent(new MessageEvent('message', { data: { type: 'sheets', index: 1, names: ['Overview & totals', 'Details'] } }));
		window.dispatchEvent(new MessageEvent('message', { data: { type: 'error', message: 'Worksheet is too large.' } }));
	});
	await expect(page.getByRole('status')).toHaveText('Worksheet is too large.');
	await expect(sheet).toBeEnabled();
	await sheet.selectOption({ label: 'Overview & totals' });
	await publish(0);
	await sheet.selectOption({ label: 'Details' });
	await publish(1);
	await expect(page.locator('#rows')).toContainText('Second only');
	await expect(page.locator('#head th[aria-sort="ascending"]')).toHaveCount(0);
	expect(requests).toEqual([]);
	const accessibility = await new AxeBuilder({ page }).analyze();
	expect(accessibility.violations.filter(violation => ['critical', 'serious'].includes(violation.impact ?? ''))).toEqual([]);
});
