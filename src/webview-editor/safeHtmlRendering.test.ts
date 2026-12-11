import { afterEach, describe, expect, it, vi } from 'vitest';
import DOMPurify from 'dompurify';
import { renderSafeHtml } from './safeHtml';

vi.mock('dompurify', () => ({ default: { sanitize: vi.fn() } }));
afterEach(() => vi.resetAllMocks());

describe('sanitizer result handling', () => {
	const source = '<p>Retained text</p>';
	it('retains source as inert text when sanitization returns null', () => {
		vi.mocked(DOMPurify.sanitize).mockReturnValue(null as never);
		const parent = { textContent: '', appendChild: vi.fn() } as unknown as HTMLElement;
		expect(() => renderSafeHtml(parent, source)).not.toThrow();
		expect(parent.textContent).toBe(source);
		expect(parent.appendChild).not.toHaveBeenCalled();
	});
	it('retains source as inert text if sanitization fails', () => {
		vi.mocked(DOMPurify.sanitize).mockImplementation(() => { throw new Error('Sanitizer unavailable'); });
		const parent = { textContent: '', appendChild: vi.fn() } as unknown as HTMLElement;
		renderSafeHtml(parent, source);
		expect(parent.textContent).toBe(source);
		expect(parent.appendChild).not.toHaveBeenCalled();
	});
	it('mounts the returned safe fragment without serializing and reparsing HTML', () => {
		const fragment = { hasChildNodes: () => true, querySelectorAll: () => [] } as unknown as DocumentFragment;
		vi.mocked(DOMPurify.sanitize).mockReturnValue(fragment as never);
		const parent = { textContent: '', appendChild: vi.fn() } as unknown as HTMLElement;
		renderSafeHtml(parent, source);
		expect(parent.appendChild).toHaveBeenCalledExactlyOnceWith(fragment);
	});
});
