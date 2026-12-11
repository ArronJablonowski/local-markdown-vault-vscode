import { expect, test } from '@playwright/test';
import { mountEditor, openSearch } from './harness';

for (const mode of ['editing', 'locked'] as const) test(`Find selection yields to a fresh mouse sweep in ${mode}`, async ({ page }) => {
	const text = '# Notes\n\nBefore\n\nFinal editable paragraph.';
	await mountEditor(page, text, { editingMode: mode });
	await openSearch(page);
	await page.locator('input[name="search"]').fill('Final editable paragraph.');
	await page.locator('input[name="search"]').press('Enter');
	await page.locator('input[name="search"]').press('Escape');
	const line = page.locator('.cm-line').filter({ hasText: 'Final editable paragraph.' });
	const box = await line.evaluate(el => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect().toJSON(); });
	await page.mouse.move(box.x + 1, box.y + box.height / 2);
	await page.mouse.down();
	await page.mouse.move(box.x + box.width - 1, box.y + box.height / 2, { steps: 15 });
	await page.mouse.up();
	expect(await page.locator('.cm-content').evaluate((el: any) => { const state = el.cmTile.root.view.state; return state.sliceDoc(state.selection.main.from, state.selection.main.to); })).toBe('Final editable paragraph.');
	// A subsequent ordinary selection retains native text drag-and-drop support.
	await page.locator('.cm-content').evaluate((el: any) => {
		const view = el.cmTile.root.view;
		view.dispatch({ selection: { anchor: 0, head: 7 } });
	});
	expect(await line.evaluate(el => {
		const event = new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() });
		el.dispatchEvent(event); return event.defaultPrevented;
	})).toBe(false);
});

for (const modifier of ['Control', 'Meta']) for (const key of ['z', 'Z']) test(`explicit Shift redo works with ${modifier}+${key}`, async ({ page }) => {
	await mountEditor(page, '# History\n\nBody');
	await page.locator('.cm-content').focus();
	await page.keyboard.press(`${modifier}+Shift+${key}`);
	expect(await page.evaluate(() => (window as any).__posted.filter((m: any) => ['undo', 'redo'].includes(m.type)).map((m: any) => m.type))).toEqual(['redo']);
});
