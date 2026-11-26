import type { GraphData, RainScenario } from '../types';
import { getActiveGraph } from './scenarios';

export interface GraphStats {
  vertexCount: number;
  edgeCount: number;
  activeEdgeCount: number;
  disruptedEdgeCount: number;
  verifiedShelterCount: number;
}

export function computeStats(graph: GraphData, scenario: RainScenario): GraphStats {
  const active = getActiveGraph(graph, scenario);
  return {
    vertexCount: graph.vertices.length,
    edgeCount: graph.edges.length,
    activeEdgeCount: active.edges.length,
    disruptedEdgeCount: graph.edges.length - active.edges.length,
    verifiedShelterCount: graph.vertices.filter(
      (vertex) => vertex.shelterStatus === 'yes' && vertex.verificationStatus === 'verified',
    ).length,
  };
}
