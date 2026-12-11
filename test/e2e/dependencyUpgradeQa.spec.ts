import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mountEditor } from './harness';

const source = (page: import('@playwright/test').Page) => page.locator('.cm-content').evaluate((el: any) => el.cmTile.root.view.state.doc.toString());
const payloads = [
	// Nested-form/parser-repair shapes from the DOMPurify advisory family.
	`<form><div>{</form><form>{constructor.constructor('window.__securityProbe=1')()}</form>}`,
	`<div><form><form><p>{{constructor.constructor('window.__securityProbe=1')()}}</p></form></form></div>`,
	`<div><svg><foreignObject><form><img src="https://security-probe.invalid/tracker" onerror="window.__securityProbe=1"></form></foreignObject></svg><strong>Retain</strong></div>`,
	`<div><math><mtext><table><tr><td><img src="https://security-probe.invalid/math" onerror="window.__securityProbe=1"></td></tr></table></mtext></math><em>Retain</em></div>`,
];
test.beforeEach(({ page }) => page.on('pageerror', error => { throw error; }));

for (const editingMode of ['editing', 'locked'] as const) for (let index = 0; index < payloads.length; index++) {
	test(`updated sanitizer keeps adversarial parser repair inert ${editingMode} ${index}`, async ({ page }) => {
		const requests: string[] = [];
		page.on('request', request => requests.push(request.url()));
		page.on('dialog', async dialog => { await dialog.dismiss(); throw new Error('Untrusted markup opened a dialog'); });
		const text = `# Security regression\n\n${payloads[index]}\n\n<div><p><strong>Retained formatting</strong></p></div>\n\nAfter`;
		await mountEditor(page, text, { editingMode });
		await page.locator('.cm-line', { hasText: 'After' }).click();
		await expect(page.locator('.mlp-safe-html strong').filter({ hasText: 'Retained formatting' })).toHaveCount(1);
		await expect(page.locator('.cm-content script, .cm-content form, .cm-content img[src], .cm-content [onerror], .cm-content foreignObject')).toHaveCount(0);
		expect(await page.evaluate(() => (window as any).__securityProbe)).toBeUndefined();
		expect(requests).toEqual([]);
		expect(await source(page)).toBe(text);
	});
}

for (const themeKind of ['light', 'dark'] as const) for (const editingMode of ['editing', 'locked'] as const) {
	test(`updated sanitizer preserves mixed content and interactions ${themeKind} ${editingMode}`, async ({ page }) => {
		await page.setViewportSize({ width: 1200, height: 1800 });
		const xml = '<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="2" value="Retained diagram" vertex="1" parent="1"><mxGeometry x="20" y="20" width="160" height="60" as="geometry"/></mxCell></root></mxGraphModel>';
		const text = '# Mixed security update\n\n<div><details><summary>Details</summary><p><strong>Bold</strong> and <em>italic</em><br>Second line</p><ul><li>First</li><li>Second</li></ul></details></div>\n\nEnergy $E=mc^2$.\n\n> [!warning]+ Review\n> - [ ] Action\n>     - Subtask\n>\n> | Owner | Status |\n> | --- | --- |\n> | **Alex** | Ready |\n\n```yaml\nowner: Alex\nitems:\n  - one\n  - two\n  - three\n  - four\n  - five\n```\n\n```mermaid\ngraph TD\nA[Start] --> B[End]\n```\n\n```drawio\n' + xml + '\n```\n\nAfter';
		await mountEditor(page, text, { themeKind, editingMode, mermaidChunk: readFileSync(join(__dirname, '../../dist/mermaid-chunk.js'), 'utf8') });
		await page.locator('.cm-line', { hasText: 'After' }).click();
		await expect(page.locator('.mlp-mermaid-canvas > svg.flowchart')).toBeVisible({ timeout: 20_000 });
		await expect(page.locator('.mlp-drawio-wrap svg')).toBeVisible();
		await expect(page.locator('.mlp-math math')).toHaveCount(1);
		await expect(page.locator('.mlp-table td').first()).toHaveText('Alex');
		await page.locator('.mlp-safe-html summary').click();
		await expect(page.locator('.mlp-safe-html strong')).toBeVisible();
		await expect(page.locator('.mlp-safe-html li')).toHaveText(['First', 'Second']);
		await page.locator('.cm-line', { hasText: 'After' }).click();
		await page.keyboard.press('End');
		await page.keyboard.type(' revised');
		expect(await source(page)).toBe(editingMode === 'editing' ? text + ' revised' : text);
		if (editingMode === 'editing') {
			for (let n = 0; n < ' revised'.length; n++) await page.keyboard.press('Backspace');
			expect(await source(page)).toBe(text);
		}
		await page.screenshot({ path: test.info().outputPath('mixed-dependency-rendering.png') });
	});
}
