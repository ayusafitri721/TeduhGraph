import type { AdjacencyEntry, GraphData } from '../types';

export function buildAdjacencyList(graph: GraphData): AdjacencyEntry[] {
  return graph.vertices.map((vertex) => ({
    vertexId: vertex.id,
    neighbors: graph.edges
      .filter((edge) => edge.fromVertexId === vertex.id)
      .map((edge) => ({
        vertexId: edge.toVertexId,
        edgeId: edge.id,
        connectionType: edge.connectionType,
        status: edge.status,
      })),
  }));
}

export interface AdjacencyMatrixResult {
  ids: string[];
  matrix: number[][];
  edgeIds: Array<Array<string | null>>;
}

export function buildAdjacencyMatrix(graph: GraphData): AdjacencyMatrixResult {
  const ids = graph.vertices.map((vertex) => vertex.id);
  const index = new Map(ids.map((id, i) => [id, i]));
  const matrix = ids.map(() => ids.map(() => 0));
  const edgeIds = ids.map(() => ids.map(() => null as string | null));

  for (const edge of graph.edges) {
    const row = index.get(edge.fromVertexId);
    const column = index.get(edge.toVertexId);
    if (row === undefined || column === undefined) continue;
    matrix[row][column] = 1;
    edgeIds[row][column] = edge.id;
  }

  return { ids, matrix, edgeIds };
}
