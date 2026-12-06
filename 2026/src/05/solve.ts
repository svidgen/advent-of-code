import { raw, enumerate } from '../common/index.js';

type OPERATION =
	| 'APPEND'
	| 'MULTIPLY'
	| 'DIVIDE'
	| 'SWAP'
	| 'OCT'
	| 'BACKSPACE'
;

class Button {
	constructor(public operation: OPERATION, public operands?: number[]) {}

	/**
	 * 
	 * @param definition "[code]"
	 */
	static parse(definition: string) {
		if (!(definition.startsWith('[') && definition.endsWith(']'))) {
			return undefined;
		}
		const d = definition.slice(1, definition.length - 1);

		if (d === 'oct')return new Button('OCT');
		if (d === 'bksp') return new Button('BACKSPACE');

		if (d.match(/^\d+$/)) return new Button('APPEND', [parseInt(d)]);
		if (d.match(/^\*\d+$/)) return new Button('MULTIPLY', [parseInt(d.slice(1))]);
		if (d.match(/^\/\d+$/)) return new Button('DIVIDE', [parseInt(d.slice(1))]);
		
		if (d.match(/^\d+\->\d+$/)) {
			const [a, b] = d.split('->');
			return new Button('SWAP', [parseInt(a), parseInt(b)])
		}
	}
}

const buttons = raw.trim().split(' ').map(Button.parse).filter(Boolean) as Button[];

function part1() {
	return Array.from(enumerate([1,2,3], 3));
	// const possibleNumbers = new Set<number>();
	// for (const program of enumerate(buttons, 3)) {

	// }
}

console.log('part 1', part1());