import { off } from 'process';
import { lines, Grid, Coord, Queue } from '../common/index.js';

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

function part1() {
	return grid.get(center);
}

function summarize(grid: Grid<number>) {
	const searches = [1, 2, 3, 2026];
	const original = searches.map(i => Array.from(grid.find(gi => gi === i))[0]);
	const offset = getDelta(original[0], { x: 47, y: 30 });
	const transposed = transpose(original, offset);
	console.log({ original, offset, transposed });
}

function transpose(coord: Coord[], by: Coord) {
	return coord.map(c => ({
		x: c.x + by.x,
		y: c.y + by.y,
	}));
}

function getDelta(fromCoord: Coord, toCoord: Coord) {
	return {
		x: toCoord.x - fromCoord.x,
		y: toCoord.y - fromCoord.y,
	};
}

function part2() {
	const fixed = [
		{ id: 1, coord: { x: 47, y: 30 }},
		{ id: 2, coord: { x: 29, y: 59 }},
		{ id: 3, coord: { x: 56, y: 35 }},
	];
	for (let i = 0; i < 4; i++) {
		summarize(grid);

		if (fixed.every(f => grid.get(f.coord) === f.id)) {
			return grid.find(i => i === 2026);
		}
		
		const flippedHorizontally = grid.flip('horizontally');
		summarize(flippedHorizontally);
		if (fixed.every(f => flippedHorizontally.get(f.coord) === f.id)) {
			return flippedHorizontally.find(i => i === 2026);
		}

		const flippedVertically = grid.flip('vertically');
		summarize(flippedVertically);
		if (fixed.every(f => flippedVertically.get(f.coord) === f.id)) {
			return flippedVertically.find(i => i === 2026);
		}

		grid = grid.rotateLeft();
	}
}

console.log('part 1', part1());
console.log('part 2', part2());
