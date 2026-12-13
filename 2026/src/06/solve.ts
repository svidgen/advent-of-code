import { off } from 'process';
import { lines, Grid, Coord } from '../common/index.js';

const idMaps = lines.map(line => line.split(/[-,]/).map(s => parseInt(s)));

class BiGraph {
	public edges = new Map<number, Set<number>>();

	add(id: number, connections: number[]) {
		for (const connection of connections) {
			this.get(id).add(connection);
			this.get(connection).add(id);
		}
	}

	get(node: number) {
		const entry = this.edges.get(node) ?? new Set<number>();
		this.edges.set(node, entry);
		return entry;
	}

	sortBySize(nodes?: number[]) {
		const filter = nodes ? new Set(nodes) : undefined;
		let entries = Array.from(this.edges.entries());
		if (filter) entries = entries.filter(e => filter.has(e[0]));
		return entries.sort((a, b) => a[1].size - b[1].size).map(e => e[0]);
	}

	leastConnected(nodes?: number[]) {
		const sorted = this.sortBySize(nodes);
		const smallestSize = this.get(sorted[0]).size;
		return sorted.filter(node => this.get(node).size === smallestSize);
	}

	mostConnected(nodes?: number[]) {
		const sorted = this.sortBySize(nodes);
		const smallestSize = this.get(sorted[sorted.length - 1]).size;
		return sorted.filter(node => this.get(node).size === smallestSize);
	}

	remove(node: number) {
		const neighbors = this.edges.get(node) ?? new Set<number>();
		for (const neighbor of neighbors) {
			const neighborEntry = this.get(neighbor);
			neighborEntry.delete(node);
		}
		this.edges.delete(node);
		return neighbors;
	}

	toGrid() {
		const workQueue = new BiGraph();
		for (const id of this.edges.keys()) {
			workQueue.edges.set(id, new Set(this.edges.get(id)));
		}
		const width = Math.sqrt(this.edges.size);

		let [currentNode, ..._rest] = workQueue.leastConnected();
		
		const grid = Grid.fromDimensions(width, width, () => 0);
		let direction = ['LR', 'RL'] as const;
		for (let y = 0; y < width; y++) {
			for (let xi = 0; xi < width; xi++) {
				// "snake through, rather than LR every row
				const x = direction[y % 2] === 'LR' ? xi : (width - 1 - xi);
				const isMovingIn = xi === 0;
				grid.set({ x, y }, currentNode);
				const neighbors = Array.from(workQueue.remove(currentNode));
				const candidates = isMovingIn
					? workQueue.mostConnected(neighbors)
					: workQueue.leastConnected(neighbors)
				;
				[currentNode] = this.mostConnected(candidates);
			}
		}
		return grid;
	}
}

const graph = new BiGraph();
for (const idMap of idMaps) graph.add(idMap[0], [...idMap.slice(1)]);
let grid = graph.toGrid();
const center = {
	x: Math.floor(grid.width / 2),
	y: Math.floor(grid.width / 2),
};

function transpose(coord: Coord, by: Coord) {
	return ({ x: coord.x + by.x, y: coord.y + by.y });
}

function getDelta(fromCoord: Coord, toCoord: Coord) {
	return {
		x: toCoord.x - fromCoord.x,
		y: toCoord.y - fromCoord.y,
	};
}

function coordsMatch(a: Coord, b: Coord) {
	return a.x === b.x && a.y === b.y;
}

function part1() {
	return grid.get(center);
}

function part2() {
	const FIXED = [
		{ id: 1, coord: { x: 47, y: 30 }},
		{ id: 2, coord: { x: 29, y: 59 }},
		{ id: 3, coord: { x: 56, y: 35 }},
	];
	const QUERY = 2026;

	/**
	 * Query the grid for [...FIXED, SEARCH] transpose around FIXED[0]
	 * as though it is the only coordinate we know to be fixed. The other
	 * coords (for indexes 2, 3, ...) will not necessarily match their
	 * intended fixed locations.
	 */
	function queryFromFixed(grid: Grid<number>) {
		const searches = FIXED.map(f => f.id);
		const original = searches.map(i => Array.from(grid.find(gi => gi === i))[0]);
		const offset = getDelta(original[0], FIXED[0].coord);
		const transposed = original.map(c => transpose(c, offset));
		if (FIXED.every((f, i) => coordsMatch(f.coord, transposed[i]))) {
			const query = Array.from(grid.find(v => v === QUERY))[0]
			const coord = transpose(query, offset);
			return `${coord.x},${coord.y}`;
		}
		return undefined;
	}

	for (let i = 0; i < 4; i++) {
		const q1 = queryFromFixed(grid);
		if (q1) return q1;
		
		const flippedHorizontally = grid.flip('horizontally');
		const q2 = queryFromFixed(flippedHorizontally);
		if (q2) return q2;

		const flippedVertically = grid.flip('vertically');
		const q3 = queryFromFixed(flippedVertically);
		if (q3) return q3;

		grid = grid.rotateLeft();
	}
}

console.log('part 1', part1());
console.log('part 2', part2());
