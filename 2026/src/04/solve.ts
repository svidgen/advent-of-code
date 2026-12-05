import { lines, sum } from '../common/index.js';

class PatternSet {
	private hits: Set<string>[] = [];

	private getHits(index: number) {
		this.hits[index] = this.hits[index] ?? new Set<string>();
		return this.hits[index]!;
	}

	addCode(code: string) {
		for (let i = 0; i < code.length; i++) this.addDigit(code[i], i);
	}

	private addDigit(digit: string, index: number) {
		if (digit !== '?') this.getHits(index).add(digit);
		return this.getHits(index).size <= 1;
	}

	get isValid() {
		return this.hits.every(h => h.size <= 1);
	}
}

function optimalLength(code: string) {
	for (let i = 1; i <= code.length; i++) {
		if (couldWork(code, i)) return i;
	}
	throw new Error("No valid length found!");
}

function couldWork(code: string, length: number) {
	const matcher = new PatternSet();
	for (let i = 0; i < code.length; i = i + length) {
		matcher.addCode(code.slice(i, i + length));

		// returning early if possible brings combined runtime
		// of both parts down from ~1.2s to 0.4s.
		if (!matcher.isValid) return false;
	}
	return matcher.isValid;
}

function part1() {
	return sum(lines.map(line => optimalLength(line)));
}

function part2() {
	return optimalLength(lines.join(''));
}

console.log('part 1', part1());
console.log('part 2', part2());