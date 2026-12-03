import {
	lines,
	Grid,
	Coord,
} from '../common/index.js';

const grid = Grid.parse(lines);
const TREE = '#';

type Square = {
	origin: Coord;
	dx: number;
	dy: number;
};

function isSquare(g: Grid<string>, { origin, dx, dy }: Square) {
	const squareCoords: Coord[] = [
		origin,
		{ x: origin.x + dx, y: origin.y + dy },
		{ x: origin.x + dx - dy, y: origin.y + dx + dy },
		{ x: origin.x - dy, y: origin.y + dx },
	];
	for (const corner of squareCoords) {
		if (g.get(corner) !== TREE) return false;
	}
	return true;
}

function candidateSquares(g: Grid<string>) {
	const candidates: Square[] = [];
	const trees = Array.from(g.find(cell => cell === TREE));
	for (let a = 0; a < trees.length; a++) {
		const A = trees[a];
		for (let b = a + 1; b < trees.length; b++) {
			const B = trees[b];
			const dx = B.x - A.x;
			const dy = B.y - A.y;
			if (dx > 0 && dy >= 0) {
				candidates.push({
					origin: A, dx, dy
				})
			}
		}
	}
	return candidates;
}

function findSquares(g: Grid<string>, candidates: Square[]) {
	const squares: Square[] = [];
	for (const candidate of candidates) {
		if (isSquare(g, candidate)) squares.push(candidate);
	}
	return squares;
}

function part1() {
	const squares = findSquares(
		grid,
		candidateSquares(grid).filter(s => s.dy === 0)
	);
	return {
		// squares,
		count: squares.length
	};
}


function part2() {
	const squares = findSquares(grid, candidateSquares(grid));
	return {
		// squares,
		count: squares.length
	};
}

console.log('part 1', part1());
console.log('part 2', part2());