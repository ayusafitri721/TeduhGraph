import type { DegreeInfo, Edge, GraphData } from '../types';

export function calculateDegrees(vertexId: string, edges: Edge[]): DegreeInfo {
  const inDegree = edges.filter((edge) => edge.toVertexId === vertexId).length;
  const outDegree = edges.filter((edge) => edge.fromVertexId === vertexId).length;
  return { inDegree, outDegree, totalDegree: inDegree + outDegree };
}

export function calculateAllDegrees(graph: GraphData): Record<string, DegreeInfo> {
  return Object.fromEntries(
    graph.vertices.map((vertex) => [
      vertex.id,
      calculateDegrees(vertex.id, graph.edges),
    ]),
  );
}
