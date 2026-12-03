import {
	lines,
	Grid,
	Coord,
} from '../common/index.js';

const grid = Grid.parse(lines);
const TREE = '#';

type Square = Coord & {
	width: number;
}

function isSquare(g: Grid<string>, square: Square) {
	const squareCoords: Coord[] = [
		square,
		{ x: square.x, y: square.y + square.width },
		{ x: square.x + square.width, y: square.y },
		{ x: square.x + square.width, y: square.y + square.width },
	];
	for (const corner of squareCoords) {
		if (g.get(corner) !== TREE) return false;
	}
	return true;
}

function * candidateSquaresAt(g: Grid<string>, coord: Coord) {
	const maxWidthX = g.width - coord.x;
	const maxWidthY = g.height - coord.y;
	const maxWidth = Math.min(maxWidthX, maxWidthY);
	for (let width = 1; width < maxWidth; width++) {
		yield { ...coord, width };
	}
}

function * candidateSquares(g: Grid<string>) {
	for (const coord of g.coords) {
		if (g.get(coord) !== TREE) continue;
		yield * candidateSquaresAt(g, coord);
	}
}

function findSquares(g: Grid<string>) {
	const squares: Square[] = [];
	for (const candidate of candidateSquares(g)) {
		if (isSquare(g, candidate)) squares.push(candidate);
	}
	return squares;
}

function part1() {
	const squares = findSquares(grid);
	return {
		// squares,
		count: squares.length
	};
}

console.log('part 1', part1());