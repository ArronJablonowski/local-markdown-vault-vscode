/** Scan quote markers and indentation once, without regex backtracking. */
export function scanQuotePrefix(text: string): { quoteEnd: number; indentEnd: number } {
	let quoteEnd = 0;
	let position = 0;
	while (position < text.length) {
		while (text[position] === ' ' || text[position] === '\t') position++;
		if (text[position] !== '>') break;
		position++;
		if (text[position] === ' ' || text[position] === '\t') position++;
		quoteEnd = position;
	}
	return { quoteEnd, indentEnd: position };
}

/** Source offsets for a list prefix; text is never rewritten by this scanner. */
export function readListPrefix(text: string, requireWhitespace = true): {
	quoteEnd: number; indentEnd: number; markerEnd: number; textFrom: number;
} | undefined {
	const { quoteEnd, indentEnd } = scanQuotePrefix(text);
	let position = indentEnd;
	if (['-', '+', '*'].includes(text[position])) position++;
	else {
		while (text.charCodeAt(position) >= 48 && text.charCodeAt(position) <= 57) position++;
		if (position === indentEnd || !['.', ')'].includes(text[position])) return undefined;
		position++;
	}
	const markerEnd = position;
	while (text[position] === ' ' || text[position] === '\t') position++;
	if (requireWhitespace && position === markerEnd && position !== text.length) return undefined;
	if (text[position] === '[' && text[position + 2] === ']'
		&& ![undefined, ']', '\r', '\n'].includes(text[position + 1])) {
		position += 3;
		while (text[position] === ' ' || text[position] === '\t') position++;
	}
	return { quoteEnd, indentEnd, markerEnd, textFrom: position };
}
