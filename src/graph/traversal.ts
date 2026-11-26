import type { BfsResult, GraphData } from '../types';
import { buildAdjacencyList } from './representations';

export function bfsNearestShelter(graph: GraphData, startId: string): BfsResult {
  const empty: BfsResult = { status: 'not_found', path: [], edgeCount: 0 };
  if (!graph.vertices.some((vertex) => vertex.id === startId)) {
    return { ...empty, status: 'invalid_start' };
  }

  const roots = buildAdjacencyList(graph);
  const adjacency = new Map(roots.map((entry) => [entry.vertexId, entry.neighbors]));
  const names = new Map(graph.vertices.map((vertex) => [vertex.id, vertex.name]));
  const shelter = new Map(
    graph.vertices
      .filter((vertex) => vertex.shelterStatus === 'yes')
      .map((vertex) => [vertex.id, vertex]),
  );

  const queue: string[] = [startId];
  const visited = new Set<string>([startId]);
  const predecessor = new Map<string, string | null>([[startId, null]]);
  let head = 0;

  while (head < queue.length) {
    const current = queue[head];
    head += 1;

    if (current !== startId && shelter.has(current)) {
      const path: string[] = [current];
      let cursor: string | null | undefined = predecessor.get(current);
      while (cursor) {
        path.unshift(cursor);
        cursor = predecessor.get(cursor);
      }
      return {
        status: 'found',
        shelterId: current,
        shelterName: names.get(current) ?? current,
        path,
        edgeCount: path.length - 1,
      };
    }

    for (const neighbor of adjacency.get(current) ?? []) {
      if (visited.has(neighbor.vertexId)) continue;
      visited.add(neighbor.vertexId);
      predecessor.set(neighbor.vertexId, current);
      queue.push(neighbor.vertexId);
    }
  }

  return empty;
}
