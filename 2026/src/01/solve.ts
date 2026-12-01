import { lines, count, product } from '../common/index.js';

const idNumbers = lines.filter(Boolean).map(line => parseInt(line));
const counts = count(idNumbers);
const uniques = Array.from(counts.keys());
const sorted = uniques
	.sort((a, b) => counts.get(a)! - counts.get(b)!)
	.reverse();

function part1() {
	const top3 = sorted.slice(0, 3);
	return product(top3);
}

function part2() {
	const bottom3 = sorted.reverse().slice(0, 3);
	return product(bottom3);
}

console.log('part 1', part1());
console.log('part 2', part2());