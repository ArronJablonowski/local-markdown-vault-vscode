import { expect, test } from '@playwright/test';
import { mountEditor } from './harness';
import { largeMixedDocument } from '../fixtures/largeMixedDocument';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const mod = process.platform === 'darwin' ? 'Meta' : 'Control';
const css = readFileSync(join(__dirname, '../../media/sample-styles/obsidian-dark.css'), 'utf8');

for (const editingMode of ['editing', 'locked'] as const) {
	test(`Find retains a distant match when Escape precedes the next paint in ${editingMode}`, async ({ page }) => {
		await page.evaluate(() => {
			const request = window.requestAnimationFrame.bind(window);
			const cancel = window.cancelAnimationFrame.bind(window);
			let serial = 0;
			const pending = new Map<number, FrameRequestCallback>();
			window.requestAnimationFrame = callback => { pending.set(--serial, callback); return serial; };
			window.cancelAnimationFrame = id => { if (!pending.delete(id)) cancel(id); };
			(window as any).__resumeFrames = () => {
				window.requestAnimationFrame = request; window.cancelAnimationFrame = cancel;
				for (const callback of pending.values()) request(callback);
				pending.clear();
			};
		});
		const query = 'Distant handoff sentinel';
		const source = largeMixedDocument(40) + '\nBefore object\n\n```typescript\nconst boundary = 42;\n```\n\n' + query;
		await mountEditor(page, source, { editingMode, css });
		await page.locator('.cm-content').focus();
		await page.keyboard.press(`${mod}+f`);
		const input = page.locator('.cm-search input[name="search"]');
		await input.click();
		await page.keyboard.type(query);
		await page.keyboard.press('Enter');
		// Replay the plain selection transaction recorded in the Ubuntu failure.
		await page.evaluate(() => {
			document.addEventListener('keyup', event => {
				if (event.key !== 'Escape') return;
				const view = (document.querySelector('.cm-content') as any).cmTile.root.view;
				view.dispatch({ selection: { anchor: view.state.selection.main.from }, userEvent: 'select' });
			}, { once: true });
		});
		await page.keyboard.press('Escape');
		await expect.poll(() => page.locator('.cm-content').evaluate((element: any) => {
			const state = element.cmTile.root.view.state;
			return state.sliceDoc(state.selection.main.from, state.selection.main.to);
		})).toBe(query);
		await page.evaluate(() => (window as any).__resumeFrames());
		if (editingMode === 'editing') {
			await page.keyboard.type('Revised handoff sentinel');
			await expect.poll(() => page.locator('.cm-content').evaluate((element: any) => element.cmTile.root.view.state.doc.toString()))
				.toBe(source.replace(query, 'Revised handoff sentinel'));
		} else {
			await page.keyboard.press('ArrowRight');
			expect(await page.locator('.cm-content').evaluate((element: any) => element.cmTile.root.view.state.selection.main.empty)).toBe(true);
			expect(await page.locator('.cm-content').evaluate((element: any) => element.cmTile.root.view.state.doc.toString())).toBe(source);
		}
	});
}
