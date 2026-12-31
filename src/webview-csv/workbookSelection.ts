const COPY_LIMIT = 1024 * 1024;

interface GridPosition { row: number; column: number }

function cellPosition(cell: HTMLTableCellElement): GridPosition {
	return { row: (cell.parentElement as HTMLTableRowElement).sectionRowIndex, column: cell.cellIndex };
}

function samePosition(a: GridPosition | undefined, b: GridPosition): boolean {
	return a?.row === b.row && a.column === b.column;
}

/** Select visible worksheet cells in a rectangle, independent of DOM text ranges. */
export function bindWorkbookSelection(
	body: HTMLTableSectionElement,
	copy: HTMLButtonElement,
	publish: (text: string) => void,
	announce: (message: string) => void,
): () => void {
	let anchor: GridPosition | undefined, end: GridPosition | undefined;
	let pointer: number | undefined;
	let highlighted: HTMLTableCellElement[] = [];
	const clearHighlights = () => {
		for (const cell of highlighted) cell.classList.remove('mlp-sheet-selected');
		highlighted = [];
	};
	const select = (start: GridPosition, finish: GridPosition) => {
		if (samePosition(anchor, start) && samePosition(end, finish)) return;
		clearHighlights();
		anchor = start;
		end = finish;
		for (let row = Math.min(start.row, finish.row); row <= Math.max(start.row, finish.row); row++) {
			for (let column = Math.min(start.column, finish.column); column <= Math.max(start.column, finish.column); column++) {
				const cell = body.rows[row]?.cells[column];
				if (!cell) continue;
				cell.classList.add('mlp-sheet-selected');
				highlighted.push(cell);
			}
		}
	};
	const cellAt = (target: EventTarget | null): HTMLTableCellElement | undefined => {
		const cell = target instanceof Element ? target.closest<HTMLTableCellElement>('td') : null;
		return cell && body.contains(cell) ? cell : undefined;
	};
	const copySelection = () => {
		if (!anchor || !end) { announce('Select a cell or range first.'); return; }
		const rows: string[] = [];
		let length = 0;
		for (let row = Math.min(anchor.row, end.row); row <= Math.max(anchor.row, end.row); row++) {
			const fields: string[] = [];
			for (let column = Math.min(anchor.column, end.column); column <= Math.max(anchor.column, end.column); column++) {
				const value = body.rows[row]?.cells[column]?.textContent ?? '';
				const field = /[\t\r\n"]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
				length += field.length + 1;
				if (length > COPY_LIMIT) { announce('Selection exceeds the copy size limit.'); return; }
				fields.push(field);
			}
			rows.push(fields.join('\t'));
		}
		const text = rows.join('\n');
		if (text) publish(text);
		else announce('The selected cell is empty.');
	};
	body.addEventListener('focusin', event => {
		const cell = cellAt(event.target);
		if (!cell) return;
		const previous = body.querySelector<HTMLTableCellElement>('td[tabindex="0"]');
		if (previous) previous.tabIndex = -1;
		cell.tabIndex = 0;
		const position = cellPosition(cell);
		select(position, position);
	});
	body.addEventListener('pointerdown', event => {
		if (event.button !== 0 || !event.isPrimary) return;
		const cell = cellAt(event.target);
		if (!cell) return;
		event.preventDefault();
		const position = cellPosition(cell);
		const start = event.shiftKey ? anchor ?? position : position;
		cell.focus({ preventScroll: true });
		select(start, position);
		pointer = event.pointerId;
		body.setPointerCapture(pointer);
	});
	body.addEventListener('pointermove', event => {
		if (pointer !== event.pointerId || !anchor) return;
		const cell = cellAt(document.elementFromPoint(event.clientX, event.clientY));
		if (cell) select(anchor, cellPosition(cell));
	});
	body.addEventListener('lostpointercapture', () => { pointer = undefined; });
	body.addEventListener('keydown', event => {
		const cell = cellAt(event.target);
		if (!cell) return;
		if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'c') {
			event.preventDefault();
			event.stopPropagation();
			copySelection();
			return;
		}
		if (event.altKey || event.metaKey || event.ctrlKey) return;
		const current = event.shiftKey && end ? end : cellPosition(cell);
		const row = current.row + (event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0);
		const column = current.column + (event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0);
		if (row === current.row && column === current.column) return;
		const destination = body.rows[row]?.cells[column];
		if (destination?.tagName !== 'TD') return;
		event.preventDefault();
		const start = event.shiftKey ? anchor ?? current : { row, column };
		destination.focus();
		select(start, { row, column });
	});
	copy.addEventListener('mousedown', event => event.preventDefault());
	copy.addEventListener('click', copySelection);

	return () => {
		if (pointer !== undefined && body.hasPointerCapture(pointer)) body.releasePointerCapture(pointer);
		pointer = undefined;
		clearHighlights();
		anchor = end = undefined;
	};
}
