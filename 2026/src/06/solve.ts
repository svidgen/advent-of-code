import { lines } from '../common/index.js';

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
		const siblings = this.edges.get(node) ?? new Set<number>();
		for (const sibling of siblings) {
			const siblingEntry = this.get(sibling);
			siblingEntry.delete(node);
		}
		this.edges.delete(node);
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
	return graph.listLeastConnected();
}

console.log('part 1', part1());
console.log('part 2', part2());
