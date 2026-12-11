import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { readListPrefix, scanQuotePrefix } from './markdownPrefix';

describe('linear Markdown prefix scanning', () => {
	it.each([
		['', 0, 0], ['    text', 0, 4], ['> text', 2, 2], ['>   text', 2, 4],
		['  >\t >  text', 7, 8], ['> >\t\t- Item', 4, 5], ['\t>\t', 3, 3],
	] as const)('separates quote syntax and indentation in %j', (text, quoteEnd, indentEnd) => {
		expect(scanQuotePrefix(text)).toEqual({ quoteEnd, indentEnd });
	});
	it.each(['- Item', '+ Item', '* Item', '1. Item', '12) Item', '- [ ] Item', '3. [x] Item'])('finds the body offset of %j', text => {
		expect(readListPrefix('> >    ' + text)?.textFrom).toBe(('> >    ' + text).indexOf('Item'));
	});
	it.each(['-word', '1.foo', 'x. Item', '1 Item', '[ ] Item', '> text'])('rejects non-list text %j', text => {
		expect(readListPrefix(text)).toBeUndefined();
	});
	it('retains empty markers and leaves nonempty task-like text outside the prefix', () => {
		expect(readListPrefix('> -')?.textFrom).toBe(3);
		expect(readListPrefix('-[ ]', false)?.textFrom).toBe(4);
		expect(readListPrefix('- [word] text')?.textFrom).toBe(2);
	});
	it('preserves prefix offsets across generated nesting, indentation and list types', () => {
		fc.assert(fc.property(fc.integer({ min: 0, max: 30 }), fc.integer({ min: 0, max: 30 }),
			fc.constantFrom('-', '+', '*', '1.', '999999999)'), (depth, indent, marker) => {
				const quote = '> '.repeat(depth), spaces = ' '.repeat(indent);
				const text = quote + spaces + marker + ' Body';
				expect(readListPrefix(text)).toEqual({ quoteEnd: quote.length, indentEnd: quote.length + indent,
					markerEnd: quote.length + indent + marker.length, textFrom: text.indexOf('Body') });
			}), { numRuns: 500 });
	});
	it('handles long adversarial whitespace, digits and quote runs without backtracking', () => {
		const spaces = ' '.repeat(250_000), quotes = '> '.repeat(100_000);
		expect(readListPrefix(spaces + 'x')).toBeUndefined();
		expect(readListPrefix(quotes + spaces + '9'.repeat(250_000) + 'x')).toBeUndefined();
		expect(readListPrefix(quotes + spaces + '- Body')?.textFrom).toBe(quotes.length + spaces.length + 2);
	});
});
