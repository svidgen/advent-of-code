import { lines, Grid, Coord, Queue } from '../common/index.js';

const idMaps = lines.map(line => line.split(/[-,]/).map(s => parseInt(s)));

class BiGraph {
	public edges = new Map<number, Set<number>>();

	add(ids: number[]) {
		const [first, ...rest] = ids;
		for (const connection of rest) {
			this.get(first).add(connection);
			this.get(connection).add(first);
		}
	}

	get(node: number) {
		const entry = this.edges.get(node) ?? new Set<number>();
		this.edges.set(node, entry);
		return entry;
	}

	listSorted() {
		return Array.from(this.edges.entries()).sort(
			(a, b) => a[1].size - b[1].size
		);
	}

	listLeastConnected() {
		const sorted = this.listSorted();
		const smallestSize = sorted[0][1].size;
		return sorted
			.filter(entry => entry[1].size === smallestSize)
			.map(entry => entry[0])
		;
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
}

class GraphMap {
	public nodes = new Map<number, Coord>();

	set(node: number, coord: Coord) {
		this.nodes.set(node, coord);
	}

	position(node: number, reference: BiGraph) {
		const neighbors = reference.get(node);
	}

	ingest(graph: BiGraph) {
		let q = new Queue<number>();

		// establish a 0,0 node based on any of the corners
		const [startNode] = graph.listLeastConnected();
		this.set(startNode, { x: 0, y: 0 });

		// establish an orientation by selecting which neighbor is [0,1]
		const [nextNode, _] = graph.get(startNode);
		this.set(nextNode, { x: 0, y: 1 });

		// now, can we "snake" our way through the nodes by repeatedly
		// selecting neghbors and choosing the most connected one to
		// traverse next?
		// for (const n of graph.get(a)) q.enqueue(n);

		while (!q.isEmpty) {
			const currentNode = q.dequeue();
			if (!currentNode) continue;
			if (this.nodes.has(currentNode)) continue;
			this.position(currentNode, graph);
			for (const n of graph.get(currentNode)) q.enqueue(n);
		}
	}
}

function part1() {
	const graph = new BiGraph();
	for (const idMap of idMaps) graph.add(idMap);
	while (graph.edges.size > 1) {
		graph.listLeastConnected().map(g => graph.remove(g));
	}
	return [...graph.edges.keys()];
}

function part2() {
	const graph = new BiGraph();
	for (const idMap of idMaps) graph.add(idMap);
	const width = Math.sqrt(graph.edges.size);

	let [currentNode, ..._rest] = graph.listLeastConnected();
	let [nextNode, nextRowStart] = graph.get(currentNode);
	
	const grid = Grid.fromDimensions(width, width, () => 0);
	for (let y = 0; y < width; y++) {
		for (let x = 0; x < width; x++) {
			grid.set({ x, y }, currentNode);
			const neighbors = Array.from(graph.remove(currentNode));
			nextNode = neighbors.filter(n => n !== nextRowStart);
		}
	}

	// return { width, startingCorner };
}

console.log('part 1', part1());
console.log('part 2', part2());
