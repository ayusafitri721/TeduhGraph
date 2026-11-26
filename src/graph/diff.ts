import type { GraphData, StructureChange } from '../types';
import { calculateAllDegrees } from './degrees';
import { buildAdjacencyList, buildAdjacencyMatrix } from './representations';

export function formatAdjacency(graph: GraphData): string[] {
  return buildAdjacencyList(graph).map(
    (entry) =>
      `${entry.vertexId} → ${entry.neighbors.length ? entry.neighbors.map((item) => item.vertexId).join(', ') : 'tidak ada tetangga'}`,
  );
}

export function formatDegrees(graph: GraphData): string[] {
  const degrees = calculateAllDegrees(graph);
  return graph.vertices.map(
    (vertex) =>
      `${vertex.id}: in ${degrees[vertex.id].inDegree} · out ${degrees[vertex.id].outDegree} · total ${degrees[vertex.id].totalDegree}`,
  );
}

export function createStructureChange(
  before: GraphData,
  after: GraphData,
  meta: { operation: string; entity: string; highlightIds: string[] },
): StructureChange {
  const matrixBefore = buildAdjacencyMatrix(before);
  const matrixAfter = buildAdjacencyMatrix(after);
  const ids = Array.from(new Set([...matrixBefore.ids, ...matrixAfter.ids]));
  const beforeIndex = new Map(matrixBefore.ids.map((id, i) => [id, i]));
  const afterIndex = new Map(matrixAfter.ids.map((id, i) => [id, i]));

  const matrixChanges: string[] = [];
  for (const from of ids) {
    for (const to of ids) {
      const rowBefore = beforeIndex.get(from);
      const colBefore = beforeIndex.get(to);
      const rowAfter = afterIndex.get(from);
      const colAfter = afterIndex.get(to);
      const valueBefore =
        rowBefore === undefined || colBefore === undefined
          ? 0
          : matrixBefore.matrix[rowBefore][colBefore];
      const valueAfter =
        rowAfter === undefined || colAfter === undefined
          ? 0
          : matrixAfter.matrix[rowAfter][colAfter];
      if (valueBefore !== valueAfter) {
        matrixChanges.push(`${from} → ${to}: ${valueBefore} → ${valueAfter}`);
      }
    }
  }

  return {
    id: `C${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    operation: meta.operation,
    entity: meta.entity,
    adjacencyBefore: formatAdjacency(before).join('\n') || 'Graph kosong',
    adjacencyAfter: formatAdjacency(after).join('\n') || 'Graph kosong',
    matrixChanges: matrixChanges.length ? matrixChanges : ['Tidak ada perubahan sel matriks'],
    degreeBefore: formatDegrees(before).join('\n') || 'Graph kosong',
    degreeAfter: formatDegrees(after).join('\n') || 'Graph kosong',
    highlightIds: meta.highlightIds,
  };
}
