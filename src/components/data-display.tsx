import type { GraphData, StructureChange } from '../types';
import { buildAdjacencyList, buildAdjacencyMatrix } from '../graph/representations';
import { calculateAllDegrees } from '../graph/degrees';
import { CONNECTION_LABELS, formatTime } from '../utils/labels';

export function AdjacencyListTable({
  graph,
  selectedVertexId,
  onSelect,
}: {
  graph: GraphData;
  selectedVertexId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const list = buildAdjacencyList(graph);
  const names = new Map(graph.vertices.map((vertex) => [vertex.id, vertex.name]));

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Vertex</th>
            <th>Tetangga keluar</th>
          </tr>
        </thead>
        <tbody>
          {list.map((entry) => (
            <tr
              key={entry.vertexId}
              className={selectedVertexId === entry.vertexId ? 'selected' : ''}
            >
              <td className="sticky-col">
                <button
                  type="button"
                  className="row-button"
                  onClick={() => onSelect?.(entry.vertexId)}
                >
                  <strong>{entry.vertexId}</strong> · {names.get(entry.vertexId)}
                </button>
              </td>
              <td>
                {entry.neighbors.length === 0 ? (
                  <span className="muted">Tidak ada</span>
                ) : (
                  <div className="chip-list">
                    {entry.neighbors.map((neighbor) => (
                      <span
                        className={`chip ${neighbor.status === 'disrupted' ? 'badge-red' : ''}`}
                        key={`${neighbor.edgeId}-${neighbor.vertexId}`}
                        title={`${neighbor.edgeId} · ${CONNECTION_LABELS[neighbor.connectionType]}`}
                      >
                        {entry.vertexId} → {neighbor.vertexId}{' '}
                        <span className="muted">({neighbor.edgeId})</span>
                        {neighbor.status === 'disrupted' ? ' · terganggu' : ''}
                      </span>
                    ))}
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {list.length === 0 && <div className="empty-state">Tambahkan simpul untuk mulai membangun Graph.</div>}
    </div>
  );
}

export function MatrixTable({
  graph,
  selectedEdgeId,
  onSelectEdge,
}: {
  graph: GraphData;
  selectedEdgeId?: string | null;
  onSelectEdge?: (id: string) => void;
}) {
  const { ids, matrix, edgeIds } = buildAdjacencyMatrix(graph);
  const names = new Map(graph.vertices.map((vertex) => [vertex.id, vertex.name]));

  return (
    <>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th className="sticky-col">Dari \ Ke</th>
              {ids.map((id) => (
                <th key={id} style={{ textAlign: 'center' }} title={names.get(id)}>
                  {id}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ids.map((rowId, row) => (
              <tr key={rowId}>
                <th className="sticky-col" scope="row">
                  {rowId}
                </th>
                {ids.map((colId, column) => {
                  const edgeId = edgeIds[row][column];
                  return (
                    <td key={colId} style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        className={`matrix-cell ${matrix[row][column] ? 'one' : ''} ${edgeId && edgeId === selectedEdgeId ? 'edge-selected' : ''}`}
                        disabled={!edgeId}
                        onClick={() => edgeId && onSelectEdge?.(edgeId)}
                        aria-label={`${rowId} ke ${colId}: ${matrix[row][column]}${edgeId ? `, edge ${edgeId}` : ''}`}
                      >
                        {matrix[row][column]}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="caption" style={{ marginTop: 10 }}>
        1 = ada Edge dari simpul baris ke simpul kolom · 0 = tidak ada Edge. Matriks
        Graph berarah tidak harus simetris.
      </p>
    </>
  );
}

export function DegreeTable({
  graph,
  selectedVertexId,
  onSelect,
}: {
  graph: GraphData;
  selectedVertexId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const degrees = calculateAllDegrees(graph);
  const names = new Map(graph.vertices.map((vertex) => [vertex.id, vertex.name]));

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Vertex</th>
            <th>In-degree</th>
            <th>Out-degree</th>
            <th>Total degree</th>
          </tr>
        </thead>
        <tbody>
          {graph.vertices.map((vertex) => (
            <tr
              key={vertex.id}
              className={selectedVertexId === vertex.id ? 'selected' : ''}
            >
              <td>
                <button
                  type="button"
                  className="row-button"
                  onClick={() => onSelect?.(vertex.id)}
                >
                  <strong>{vertex.id}</strong> · {names.get(vertex.id)}
                </button>
              </td>
              <td className="tabular">{degrees[vertex.id].inDegree}</td>
              <td className="tabular">{degrees[vertex.id].outDegree}</td>
              <td className="tabular">{degrees[vertex.id].totalDegree}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StructureChangesPanel({
  changes,
  flashId,
}: {
  changes: StructureChange[];
  flashId?: string;
}) {
  if (changes.length === 0) {
    return (
      <div className="empty-state">
        <p>Belum ada perubahan struktur. Lakukan operasi pada Graph Editor.</p>
      </div>
    );
  }

  return (
    <div className="stack" style={{ gap: 12 }}>
      {changes.slice(0, 12).map((change) => (
        <article
          key={change.id}
          className={`card ${change.id === flashId ? 'flash' : ''}`}
          style={{ padding: 16 }}
        >
          <div className="card-header" style={{ marginBottom: 10 }}>
            <div>
              <div className="card-title">{change.operation}</div>
              <div className="card-subtitle">{change.entity}</div>
            </div>
            <span className="caption">{formatTime(change.timestamp)}</span>
          </div>
          <div className="diff-grid">
            <div>
              <span className="caption">Adjacency List: sebelum</span>
              <pre className="diff-pre">{change.adjacencyBefore}</pre>
            </div>
            <div>
              <span className="caption">Adjacency List: sesudah</span>
              <pre className="diff-pre">{change.adjacencyAfter}</pre>
            </div>
          </div>
          <div style={{ marginTop: 10 }}>
            <span className="caption">Sel Matrix yang berubah</span>
            <div className="chip-list" style={{ marginTop: 6 }}>
              {change.matrixChanges.map((item) => (
                <span className="chip" key={item}>
                  {item}
                </span>
              ))}
            </div>
          </div>
          <div className="diff-grid" style={{ marginTop: 10 }}>
            <div>
              <span className="caption">Degree: sebelum</span>
              <pre className="diff-pre">{change.degreeBefore}</pre>
            </div>
            <div>
              <span className="caption">Degree: sesudah</span>
              <pre className="diff-pre">{change.degreeAfter}</pre>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
