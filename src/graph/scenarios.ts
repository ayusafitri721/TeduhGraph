import type { GraphData, RainScenario } from '../types';

export interface RainPreset {
  id: string;
  name: string;
  description: string;
  targets: (graph: GraphData) => string[];
}

export const RAIN_PRESETS: RainPreset[] = [
  {
    id: 'pasar_mede',
    name: 'Contoh: ruas sekitar Pasar Mede terganggu',
    description: 'Skenario simulasi: menonaktifkan segmen bus yang menyentuh Pasar Mede.',
    targets: (graph) => {
      const ids = graph.vertices
        .filter((vertex) => vertex.name.toLowerCase().includes('pasar mede'))
        .map((vertex) => vertex.id);
      return graph.edges
        .filter(
          (edge) =>
            edge.connectionType === 'bus_1e' &&
            (ids.includes(edge.fromVertexId) || ids.includes(edge.toVertexId)),
        )
        .map((edge) => edge.id);
    },
  },
  {
    id: 'akses_pejalan_kaki',
    name: 'Contoh: akses pejalan kaki terganggu',
    description: 'Skenario simulasi: menonaktifkan seluruh edge akses pejalan kaki ke UPNVJ.',
    targets: (graph) =>
      graph.edges
        .filter((edge) => edge.connectionType === 'pedestrian_access')
        .map((edge) => edge.id),
  },
  {
    id: 'pulihkan',
    name: 'Pulihkan semua ruas',
    description: 'Skenario simulasi: menghapus overlay gangguan tanpa mengubah data Graph dasar.',
    targets: () => [],
  },
];

export function getRainPreset(presetId: string): RainPreset | undefined {
  return RAIN_PRESETS.find((preset) => preset.id === presetId);
}

export function isEdgeDisrupted(
  edge: { id: string; status: string },
  scenario: RainScenario,
): boolean {
  if (!scenario.enabled) return false;
  return edge.status === 'disrupted' || scenario.disruptedEdgeIds.includes(edge.id);
}

export function getActiveGraph(graph: GraphData, scenario: RainScenario): GraphData {
  return {
    vertices: graph.vertices,
    edges: graph.edges.filter((edge) => !isEdgeDisrupted(edge, scenario)),
  };
}
