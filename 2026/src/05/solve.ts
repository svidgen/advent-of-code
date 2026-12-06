import { parse } from 'path';
import { raw, enumerate, sum, dfs } from '../common/index.js';

type OPERATION =
	| 'APPEND'
	| 'MULTIPLY'
	| 'DIVIDE'
	| 'SWAP'
	| 'OCT'
	| 'BACKSPACE'
;

class Button {
	constructor(
		public definition: string,
		public operation: OPERATION,
		public operands?: number[],
	) {}

	/**
	 * 
	 * @param definition "[code]"
	 */
	static parse(definition: string) {
		if (!(definition.startsWith('[') && definition.endsWith(']'))) {
			return undefined;
		}
		const d = definition.slice(1, definition.length - 1);

		if (d === 'oct') return new Button(definition, 'OCT');
		if (d === 'bksp') return new Button(definition, 'BACKSPACE');

		if (d.match(/^\d+$/)) return new Button(definition, 'APPEND', [parseInt(d)]);
		if (d.match(/^\*\d+$/)) return new Button(definition, 'MULTIPLY', [parseInt(d.slice(1))]);
		if (d.match(/^\/\d+$/)) return new Button(definition, 'DIVIDE', [parseInt(d.slice(1))]);
		
		if (d.match(/^\d+\->\d+$/)) {
			const [a, b] = d.split('->');
			return new Button(definition, 'SWAP', [parseInt(a), parseInt(b)])
		}
	}

	handle(state: string) {
		const ops: Record<OPERATION, (s: string) => string> = {
			OCT: s => parseInt(s).toString(8),
			BACKSPACE: s => {
				const ns = s.slice(0, s.length - 1);
				return ns.length === 0 ? '0' : ns;
			},
			APPEND: s => `${s}${this.operands![0]}`,
			MULTIPLY: s => String(parseInt(s) * this.operands![0]),
			DIVIDE: s => String(Math.floor(parseInt(s) / this.operands![0])),
			SWAP: s => s.replaceAll(
				String(this.operands![0]),
				String(this.operands![1])
			),
		};
		return ops[this.operation](state);
	}
}

class Display {
	state: string = '0';
}

const buttons = raw.trim().split(' ').map(Button.parse).filter(Boolean) as Button[];

function part1() {
	const possibleNumbers = new Set<number>();
	for (const program of enumerate(buttons, 3)) {
		const display = new Display();
		for (const instruction of program) {
			display.state = instruction.handle(display.state);
		}
		possibleNumbers.add(parseInt(display.state));
	}
	return sum([...possibleNumbers]);
}

function part2() {
	const possibleNumbers = new Set<number>();

	function compute(state: string) {
		if (state.length > 4) return;
		if (possibleNumbers.has(parseInt(state))) return;
		possibleNumbers.add(parseInt(state));
		for (const button of buttons) {
			compute(button.handle(state));
		}
	}

	compute('0');
	return sum([...possibleNumbers]);
}

console.log('part 1', part1());
console.log('part 2', part2());