import { describe, expect, it } from 'vitest';
import { createSeedGraph } from '../data/seed';
import type { Edge, GraphData, Vertex } from '../types';
import {
  addEdge,
  addVertex,
  removeEdge,
  removeVertex,
  updateVertex,
} from './operations';
import { buildAdjacencyList, buildAdjacencyMatrix } from './representations';
import { calculateDegrees } from './degrees';
import { getActiveGraph } from './scenarios';
import { bfsNearestShelter } from './traversal';

const vertex = (id: string, overrides: Partial<Vertex> = {}): Vertex => ({
  id,
  name: id,
  category: 'bus_stop',
  shelterStatus: 'unknown',
  verificationStatus: 'needs_verification',
  position: { x: 0, y: 0 },
  ...overrides,
});

const edge = (id: string, from: string, to: string, overrides: Partial<Edge> = {}): Edge => ({
  id,
  fromVertexId: from,
  toVertexId: to,
  connectionType: 'bus_1e',
  isBidirectional: false,
  status: 'active',
  verificationStatus: 'needs_verification',
  ...overrides,
});

const smallGraph = (): GraphData => ({
  vertices: [
    vertex('A', { name: 'A' }),
    vertex('B', { name: 'B' }),
    vertex('C', { name: 'C', shelterStatus: 'yes' }),
  ],
  edges: [edge('e1', 'A', 'B'), edge('e2', 'B', 'C')],
});

describe('Graph operations', () => {
  it('menambah Vertex dengan ID baru', () => {
    const graph = smallGraph();
    const result = addVertex(graph, vertex('D', { name: 'D' }));
    expect(result.ok).toBe(true);
    expect(result.graph.vertices).toHaveLength(4);
    expect(graph.vertices).toHaveLength(3);
  });

  it('menolak ID duplikat, ID kosong, dan nama kosong', () => {
    const graph = smallGraph();
    expect(addVertex(graph, vertex('A')).error).toBe('ID simpul sudah digunakan.');
    expect(addVertex(graph, vertex('')).error).toBe('ID simpul wajib diisi.');
    expect(addVertex(graph, vertex('D', { name: '' })).error).toBe(
      'Nama lokasi wajib diisi.',
    );
  });

  it('menghapus Vertex beserta seluruh Edge masuk dan keluar', () => {
    const result = removeVertex(smallGraph(), 'B');
    expect(result.ok).toBe(true);
    expect(result.graph.vertices.map((item) => item.id)).toEqual(['A', 'C']);
    expect(result.graph.edges).toHaveLength(0);
    expect(result.value).toEqual(['e1', 'e2']);
    expect(removeVertex(result.graph, 'B').error).toBe('Simpul tidak ditemukan.');
  });

  it('menambah Edge dengan endpoint valid dan membuat Edge balik untuk arah dua arah', () => {
    const result = addEdge(smallGraph(), edge('e3', 'C', 'A', { isBidirectional: true }));
    expect(result.ok).toBe(true);
    expect(result.graph.edges).toHaveLength(4);
    expect(result.graph.edges.map((item) => `${item.fromVertexId}>${item.toVertexId}`)).toContain(
      'A>C',
    );
  });

  it('menolak endpoint tidak ada, self-loop, dan Edge ganda', () => {
    const graph = smallGraph();
    expect(addEdge(graph, edge('x', 'A', 'Z')).error).toBe('Pilih dua simpul yang tersedia.');
    expect(addEdge(graph, edge('x', 'A', 'A')).error).toBe(
      'Simpul asal dan tujuan harus berbeda.',
    );
    expect(addEdge(graph, edge('x', 'A', 'B')).error).toBe('Hubungan ini sudah tersedia.');
  });

  it('menghapus Edge yang ada dan memberi error terkontrol untuk Edge tidak ada', () => {
    const result = removeEdge(smallGraph(), 'e1');
    expect(result.ok).toBe(true);
    expect(result.graph.edges.map((item) => item.id)).toEqual(['e2']);
    expect(removeEdge(result.graph, 'e1').error).toBe('Edge tidak ditemukan.');
  });

  it('memperbarui data Vertex tanpa mengubah ID', () => {
    const result = updateVertex(smallGraph(), 'A', { shelterStatus: 'yes' });
    expect(result.ok).toBe(true);
    expect(result.graph.vertices[0].shelterStatus).toBe('yes');
  });
});

describe('Representasi Graph', () => {
  it('Adjacency List hanya memuat tetangga keluar', () => {
    const list = buildAdjacencyList(smallGraph());
    expect(list.find((entry) => entry.vertexId === 'A')?.neighbors.map((n) => n.vertexId)).toEqual([
      'B',
    ]);
    expect(list.find((entry) => entry.vertexId === 'C')?.neighbors).toEqual([]);
  });

  it('Adjacency Matrix bernilai 1 hanya pada arah Edge', () => {
    const { ids, matrix } = buildAdjacencyMatrix(smallGraph());
    expect(ids).toEqual(['A', 'B', 'C']);
    expect(matrix[0][1]).toBe(1);
    expect(matrix[1][0]).toBe(0);
    expect(matrix[0][2]).toBe(0);
  });

  it('Degree menghitung Edge masuk dan keluar secara terpisah', () => {
    expect(calculateDegrees('B', smallGraph().edges)).toEqual({
      inDegree: 1,
      outDegree: 1,
      totalDegree: 2,
    });
    expect(calculateDegrees('A', smallGraph().edges)).toEqual({
      inDegree: 0,
      outDegree: 1,
      totalDegree: 1,
    });
  });

  it('perubahan satu Edge tercermin pada List, Matrix, dan Degree', () => {
    const before = smallGraph();
    const after = addEdge(before, edge('e3', 'C', 'A')).graph;
    expect(buildAdjacencyList(after).find((entry) => entry.vertexId === 'C')?.neighbors).toHaveLength(1);
    expect(buildAdjacencyMatrix(after).matrix[2][0]).toBe(1);
    expect(calculateDegrees('A', after.edges).inDegree).toBe(1);
    expect(buildAdjacencyMatrix(before).matrix[2][0]).toBe(0);
  });
});

describe('Mode Hujan dan BFS', () => {
  const scenario = (enabled: boolean, disruptedEdgeIds: string[] = []) => ({
    enabled,
    disruptedEdgeIds,
  });

  it('Mode Hujan tidak menghapus Edge dari Graph dasar', () => {
    const graph = smallGraph();
    const active = getActiveGraph(graph, scenario(true, ['e2']));
    expect(graph.edges).toHaveLength(2);
    expect(active.edges).toHaveLength(1);
    expect(getActiveGraph(graph, scenario(false, ['e2'])).edges).toHaveLength(2);
  });

  it('BFS menemukan shelter dengan jumlah Edge minimum dan mengikuti arah', () => {
    const graph: GraphData = {
      vertices: [
        vertex('A'),
        vertex('D'),
        vertex('B', { shelterStatus: 'yes', name: 'B shelter' }),
        vertex('C', { shelterStatus: 'yes', name: 'C shelter' }),
      ],
      edges: [edge('e1', 'A', 'D'), edge('e2', 'D', 'C'), edge('e3', 'A', 'B')],
    };
    const result = bfsNearestShelter(graph, 'A');
    expect(result.status).toBe('found');
    expect(result.shelterId).toBe('B');
    expect(result.edgeCount).toBe(1);
    expect(result.path).toEqual(['A', 'B']);
    expect(bfsNearestShelter(graph, 'B').status).toBe('not_found');
  });

  it('BFS tidak melewati Edge terganggu pada Graph aktif', () => {
    const graph = smallGraph();
    const active = getActiveGraph(graph, scenario(true, ['e2']));
    expect(bfsNearestShelter(active, 'A').status).toBe('not_found');
  });

  it('BFS menangani start tidak valid dan Graph kosong', () => {
    expect(bfsNearestShelter(smallGraph(), 'Z').status).toBe('invalid_start');
    expect(bfsNearestShelter({ vertices: [], edges: [] }, 'A').status).toBe('invalid_start');
  });

  it('data contoh memisahkan UPNVJ dari halte dan memuat Edge pejalan kaki', () => {
    const graph = createSeedGraph();
    expect(graph.vertices.find((item) => item.id === 'V13')?.category).toBe('campus');
    expect(
      graph.edges.filter(
        (item) => item.connectionType === 'pedestrian_access' && item.fromVertexId === 'V5',
      ),
    ).toHaveLength(1);
  });
});
