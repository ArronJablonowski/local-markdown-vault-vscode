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
	const tables = [{ rows: [['<img src=x>', '', '10'], ['Alpha 🙂', 'Ready', '2']], columns: 3, cellKinds: ['t n', 'ttn'] },
		{ rows: [['Second only']], columns: 1, cellKinds: ['t'] }];
	const publish = async (index: number, requestId: number) => {
		await page.evaluate(message => window.dispatchEvent(new MessageEvent('message', { data: message })),
			{ type: 'sheet', index, requestId, names: ['Overview & totals', 'Details'], table: tables[index] });
	};
	const messages = () => page.evaluate(() => (window as any).messages);
	expect(await messages()).toEqual([{ type: 'sheet', index: 0, requestId: 1 }]);
	await publish(0, 1);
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
	const start = await page.locator('#rows tr').first().locator('td').nth(1).boundingBox();
	const end = await page.locator('#rows tr').last().locator('td').nth(2).boundingBox();
	expect(start && end).toBeTruthy();
	await page.mouse.move(start!.x + 12, start!.y + start!.height / 2);
	await page.mouse.down();
	await page.mouse.move(end!.x + 12, end!.y + end!.height / 2, { steps: 8 });
	await page.mouse.up();
	await expect(page.locator('#rows .mlp-sheet-selected')).toHaveCount(4);
	await page.getByRole('button', { name: 'Copy cells' }).click();
	expect((await messages()).at(-1)).toEqual({ type: 'copy', text: 'Ready\t2\n\t10' });
	await page.locator('#rows tr').first().locator('td').first().focus();
	await page.keyboard.press('Shift+ArrowRight');
	await page.keyboard.press('Shift+ArrowDown');
	await page.keyboard.press(process.platform === 'darwin' ? 'Meta+c' : 'Control+c');
	expect((await messages()).at(-1)).toEqual({ type: 'copy', text: 'Alpha 🙂\tReady\n<img src=x>\t' });

	await sheet.selectOption({ label: 'Details' });
	await sheet.selectOption({ label: 'Overview & totals' });
	await sheet.selectOption({ label: 'Details' });
	expect((await messages()).slice(-3)).toEqual([
		{ type: 'sheet', index: 1, requestId: 2 },
		{ type: 'sheet', index: 0, requestId: 3 },
		{ type: 'sheet', index: 1, requestId: 4 },
	]);
	await expect(page.locator('#rows tr')).toHaveCount(0);
	await publish(1, 2);
	await expect(page.locator('#rows tr')).toHaveCount(0);
	await page.evaluate(() => window.dispatchEvent(new MessageEvent('message', {
		data: { type: 'sheetError', index: 1, requestId: 4, message: 'Worksheet is too large.' },
	})));
	await expect(page.getByRole('status')).toHaveText('Worksheet is too large.');
	await expect(sheet).toBeEnabled();
	await sheet.selectOption({ label: 'Overview & totals' });
	await publish(0, 5);
	await sheet.selectOption({ label: 'Details' });
	await publish(1, 6);
	await expect(page.locator('#rows')).toContainText('Second only');
	await expect(page.locator('#head th[aria-sort="ascending"]')).toHaveCount(0);
	await expect(page.locator('.mlp-sheet-selected')).toHaveCount(0);
	expect(requests).toEqual([]);
	const accessibility = await new AxeBuilder({ page }).analyze();
	expect(accessibility.violations.filter(violation => ['critical', 'serious'].includes(violation.impact ?? ''))).toEqual([]);
});
