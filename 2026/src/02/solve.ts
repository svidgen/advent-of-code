
import { raw, count } from '../common/index.js';

const WAYPOINT_PATTERN = `roygbv`;

const WP_DISTANCE_ORDER = [
	WAYPOINT_PATTERN[0],                              // to "self" is distance of 6
	...WAYPOINT_PATTERN.slice(1).split('').reverse()  // else, next furthest away
];

const colorAt = (index: number) => WAYPOINT_PATTERN[index % WAYPOINT_PATTERN.length];

function buildIndex() {
	const index = new Map<string, number>();
	for (let a = 0; a < WAYPOINT_PATTERN.length; a++) {
		for (let b = 1; b < WAYPOINT_PATTERN.length + 1; b++) {
			const A = colorAt(a);
			const B = colorAt(a + b);
			index.set(`${A}${B}`, b);
		}
	}
	return index;
}

const distances = buildIndex();

function part1() {
	let total = 0;
	let lastPosition = 'r';
	for (const newPosition of raw) {
		total += distances.get(`${lastPosition}${newPosition}`)!;
		lastPosition = newPosition;
	}
	return total;
}

function part2() {
	const counts = count(Array.from(raw));
	const sortedGroups = WP_DISTANCE_ORDER.map(c => ({
		color: c,
		count: counts.get(c) ?? 0
	}));

	let sum = 0;
	let lastPosition = 'r';
	for (const group of sortedGroups) {
		let { color, count } = group;
		if (count > 0) {
			count--;
			sum += (6 * count) + distances.get(`${lastPosition}${color}`)!;
			lastPosition = color;
		}
	}

	return sum;
}

console.log('part 1', part1());
console.log('part 2', part2());