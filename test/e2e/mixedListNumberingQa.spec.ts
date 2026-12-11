import { expect, test } from '@playwright/test';
import { mountEditor } from './harness';
test.beforeEach(({ page }) => page.on('pageerror', error => { throw error; }));

for (const editingMode of ['editing', 'locked'] as const) test(`virtualized long list preserves numbering and source in ${editingMode} mode`, async ({ page }) => {
	const source = Array.from({ length: 2000 }, (_, n) => `1. Item ${n + 1}`).join('\n') + '\n\nOutside';
	await mountEditor(page, source, { editingMode });
	await page.locator('.cm-content').focus();
	await page.keyboard.press(process.platform === 'darwin' ? 'Meta+End' : 'Control+End');
	await expect(page.locator('.mlp-ordered-marker').last()).toHaveText('2000.');
	expect(await page.locator('.cm-content').evaluate((el: any) => el.cmTile.root.view.state.doc.toString())).toBe(source);
});

for (const quote of ['', '> ']) for (const delimiter of ['.', ')']) {
	test(`ordered display follows list order after edits ${JSON.stringify({ quote, delimiter })}`, async ({ page }) => {
		const initial = `${quote ? '> [!note]+ Meeting\n>\n' : ''}${quote}3${delimiter} Alpha\n${quote}3${delimiter} Bravo\n${quote}9${delimiter} Charlie\n\nOutside`;
		await mountEditor(page, initial);
		await page.locator('.cm-line', { hasText: 'Outside' }).click();
		const numbers = page.locator('.mlp-ordered-marker');
		await expect(numbers).toHaveText([`3${delimiter}`, `4${delimiter}`, `5${delimiter}`]);
		expect(await page.locator('.cm-content').evaluate((el: any) => el.cmTile.root.view.state.doc.toString())).toBe(initial);
		await page.screenshot({ path: test.info().outputPath('ordered-list.png') });
		await page.locator('.cm-line', { hasText: 'Bravo' }).click();
		await page.keyboard.press('End');
		await page.keyboard.press('Enter');
		await page.keyboard.type('Inserted');
		await page.locator('.cm-line', { hasText: 'Outside' }).click();
		await expect(numbers).toHaveText([`3${delimiter}`, `4${delimiter}`, `5${delimiter}`, `6${delimiter}`]);
		await page.locator('.cm-line', { hasText: 'Inserted' }).click();
		await page.keyboard.press('Home');
		await page.keyboard.press('Shift+End');
		await page.keyboard.press('Backspace');
		await page.keyboard.press('Delete');
		await page.locator('.cm-line', { hasText: 'Outside' }).click();
		await expect(numbers).toHaveText([`3${delimiter}`, `4${delimiter}`, `5${delimiter}`]);
	});
}

for (const marker of ['-', '*', '+']) test(`mixed ordered nesting rotates ${marker} bullet shapes`, async ({ page }) => {
	await mountEditor(page, `1. Parent\n    ${marker} Child\n        ${marker} Grandchild\n\nOutside`);
	await expect(page.locator('.mlp-bullet')).toHaveClass(['mlp-bullet mlp-bullet-2', 'mlp-bullet mlp-bullet-3']);
	await page.locator('.cm-line', { hasText: 'Child' }).first().click();
	await page.keyboard.press('End');
	await page.keyboard.press('Enter');
	await page.keyboard.type('Sibling');
	await page.locator('.cm-line', { hasText: 'Outside' }).click();
	await expect(page.locator('.mlp-bullet')).toHaveClass(['mlp-bullet mlp-bullet-2', 'mlp-bullet mlp-bullet-2', 'mlp-bullet mlp-bullet-3']);
});

for (const quote of ['', '> ', '> > ']) for (const marker of ['1.', '8)', '-', '+', '*', '- [ ]']) {
	test(`typed continuation, nesting, removal and restoration ${JSON.stringify({ quote, marker })}`, async ({ page }) => {
		const heading = quote ? `${quote}[!note]+ Meeting\n${quote.trimEnd()}\n` : '';
		await mountEditor(page, `${heading}${quote}${marker} Alpha`);
		await page.locator('.cm-content').focus();
		await page.keyboard.press(process.platform === 'darwin' ? 'Meta+End' : 'Control+End');
		await page.keyboard.press('Enter');
		await page.keyboard.type('Bravo');
		const next = marker === '1.' ? '2.' : marker === '8)' ? '9)' : marker;
		const read = () => page.locator('.cm-content').evaluate((el: any) => el.cmTile.root.view.state.doc.toString());
		const expected = `${heading}${quote}${marker} Alpha\n${quote}${next} Bravo`;
		expect(await read()).toBe(expected);
		await page.keyboard.press('Tab');
		expect(await read()).toBe(`${heading}${quote}${marker} Alpha\n${quote}    ${next} Bravo`);
		await page.keyboard.press('Shift+Tab');
		expect(await read()).toBe(expected);
		await page.keyboard.press('Home');
		await page.keyboard.press('Shift+End');
		await page.keyboard.press('Backspace');
		expect(await read()).toBe(`${heading}${quote}${marker} Alpha\n`);
		await page.keyboard.type(`${quote}${next} Replacement`);
		expect(await read()).toBe(`${heading}${quote}${marker} Alpha\n${quote}${next} Replacement`);
	});
}
