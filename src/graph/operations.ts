import type { Edge, GraphData, OperationResult, Vertex } from '../types';

function uniqueId(prefix: string, edges: Edge[]): string {
  let index = 1;
  while (edges.some((edge) => edge.id === `${prefix}${index}`)) index += 1;
  return `${prefix}${index}`;
}

export function nextVertexId(graph: GraphData): string {
  let index = 1;
  while (graph.vertices.some((vertex) => vertex.id === `V${index}`)) index += 1;
  return `V${index}`;
}

export function nextEdgeId(graph: GraphData): string {
  return uniqueId('E', graph.edges);
}

export function addVertex(graph: GraphData, vertex: Vertex): OperationResult<Vertex> {
  const id = vertex.id.trim();
  if (!id) return { ok: false, graph, error: 'ID simpul wajib diisi.' };
  if (!vertex.name.trim()) return { ok: false, graph, error: 'Nama lokasi wajib diisi.' };
  if (graph.vertices.some((item) => item.id === id)) {
    return { ok: false, graph, error: 'ID simpul sudah digunakan.' };
  }

  return {
    ok: true,
    graph: { ...graph, vertices: [...graph.vertices, { ...vertex, id }] },
    value: { ...vertex, id },
  };
}

export function removeVertex(graph: GraphData, vertexId: string): OperationResult<string[]> {
  const vertex = graph.vertices.find((item) => item.id === vertexId);
  if (!vertex) return { ok: false, graph, error: 'Simpul tidak ditemukan.' };

  const removedEdgeIds = graph.edges
    .filter(
      (edge) => edge.fromVertexId === vertexId || edge.toVertexId === vertexId,
    )
    .map((edge) => edge.id);

  return {
    ok: true,
    graph: {
      vertices: graph.vertices.filter((item) => item.id !== vertexId),
      edges: graph.edges.filter(
        (edge) => edge.fromVertexId !== vertexId && edge.toVertexId !== vertexId,
      ),
    },
    value: removedEdgeIds,
  };
}

export function updateVertex(
  graph: GraphData,
  vertexId: string,
  patch: Partial<Vertex>,
): OperationResult<Vertex> {
  const index = graph.vertices.findIndex((item) => item.id === vertexId);
  if (index === -1) return { ok: false, graph, error: 'Simpul tidak ditemukan.' };
  if (patch.name !== undefined && !patch.name.trim()) {
    return { ok: false, graph, error: 'Nama lokasi wajib diisi.' };
  }
  if (
    patch.id !== undefined &&
    patch.id !== vertexId &&
    graph.vertices.some((item) => item.id === patch.id)
  ) {
    return { ok: false, graph, error: 'ID simpul sudah digunakan.' };
  }

  const vertices = graph.vertices.map((item, itemIndex) =>
    itemIndex === index ? { ...item, ...patch, id: vertexId } : item,
  );
  return { ok: true, graph: { ...graph, vertices }, value: vertices[index] };
}

export function addEdge(graph: GraphData, edge: Edge): OperationResult<Edge[]> {
  const from = edge.fromVertexId;
  const to = edge.toVertexId;
  const exists = (id: string) => graph.vertices.some((vertex) => vertex.id === id);

  if (!exists(from) || !exists(to)) {
    return { ok: false, graph, error: 'Pilih dua simpul yang tersedia.' };
  }
  if (from === to) {
    return { ok: false, graph, error: 'Simpul asal dan tujuan harus berbeda.' };
  }

  const isDuplicate = graph.edges.some(
    (item) =>
      item.connectionType === edge.connectionType &&
      ((item.fromVertexId === from && item.toVertexId === to) ||
        (edge.isBidirectional &&
          item.fromVertexId === to &&
          item.toVertexId === from)),
  );
  if (isDuplicate) {
    return { ok: false, graph, error: 'Hubungan ini sudah tersedia.' };
  }

  const first: Edge = { ...edge, id: edge.id.trim() || nextEdgeId(graph) };
  if (graph.edges.some((item) => item.id === first.id)) {
    first.id = nextEdgeId(graph);
  }

  const created = [first];
  if (edge.isBidirectional) {
    created.push({
      ...first,
      id: uniqueId('E', [...graph.edges, ...created]),
      fromVertexId: to,
      toVertexId: from,
      notes: edge.notes
        ? `${edge.notes} (edge balik untuk arah dua arah)`
        : 'Edge balik untuk arah dua arah.',
    });
  }

  return { ok: true, graph: { ...graph, edges: [...graph.edges, ...created] }, value: created };
}

export function removeEdge(graph: GraphData, edgeId: string): OperationResult<Edge> {
  const edge = graph.edges.find((item) => item.id === edgeId);
  if (!edge) return { ok: false, graph, error: 'Edge tidak ditemukan.' };
  return {
    ok: true,
    graph: { ...graph, edges: graph.edges.filter((item) => item.id !== edgeId) },
    value: edge,
  };
}

export function getOutgoingEdges(graph: GraphData, vertexId: string): Edge[] {
  return graph.edges.filter((edge) => edge.fromVertexId === vertexId);
}

export function getNeighbors(graph: GraphData, vertexId: string): string[] {
  return getOutgoingEdges(graph, vertexId).map((edge) => edge.toVertexId);
}
