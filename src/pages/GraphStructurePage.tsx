import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { GraphCanvas } from '../components/graph/GraphCanvas';
import { GraphLegend } from '../components/graph/GraphLegend';
import {
  AdjacencyListTable,
  DegreeTable,
  MatrixTable,
  StructureChangesPanel,
} from '../components/data-display';
import { Badge } from '../components/ui';
import { buildAdjacencyList } from '../graph/representations';
import { calculateDegrees } from '../graph/degrees';
import { CONNECTION_LABELS, VERIFICATION_LABELS } from '../utils/labels';

type Tab = 'list' | 'matrix' | 'degree' | 'changes';

export function GraphStructurePage() {
  const {
    graph,
    activeGraph,
    stats,
    scenario,
    changes,
    selectedVertexId,
    selectedEdgeId,
    selectVertex,
    selectEdge,
  } = useApp();
  const [searchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<'base' | 'active'>('base');
  const [tab, setTab] = useState<Tab>('list');
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const requested = searchParams.get('vertex');
    if (requested && graph.vertices.some((vertex) => vertex.id === requested)) {
      selectVertex(requested);
    }
  }, [searchParams]);

  const shown = viewMode === 'active' ? activeGraph : graph;
  const disruptedIds = scenario.enabled
    ? [
        ...new Set([
          ...scenario.disruptedEdgeIds,
          ...graph.edges.filter((edge) => edge.status === 'disrupted').map((edge) => edge.id),
        ]),
      ]
    : [];

  const selected = graph.vertices.find((vertex) => vertex.id === selectedVertexId);
  const neighbors = selected
    ? buildAdjacencyList(shown)
        .find((entry) => entry.vertexId === selected.id)
        ?.neighbors.map((neighbor) => neighbor.vertexId) ?? []
    : [];
  const highlightPath = selected ? [selected.id, ...neighbors] : [];
  const selectedEdge = graph.edges.find((edge) => edge.id === selectedEdgeId);
  const degrees = selected ? calculateDegrees(selected.id, shown.edges) : null;
  const filteredVertices = graph.vertices.filter((vertex) =>
    `${vertex.id} ${vertex.name}`.toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <div className="stack">
      <div className="page-heading">
        <span className="kicker">Halaman 03 · Struktur data</span>
        <h1>Representasi Graph</h1>
        <p>Lihat struktur hubungan dalam bentuk daftar dan matriks.</p>
      </div>

      <section className="card">
        <div className="card-header">
          <div className="card-title">Ringkasan struktur</div>
          <div className="chip-list">
            <span className="chip">{stats.vertexCount} Vertex</span>
            <span className="chip">{stats.edgeCount} Edge dasar</span>
            <span className="chip">Directed Unweighted Graph</span>
            <span className="chip">{stats.activeEdgeCount} Edge aktif</span>
          </div>
        </div>
        <div className="filter-row">
          <span className="caption" style={{ marginRight: 4 }}>
            Tampilkan
          </span>
          <button
            type="button"
            className={`btn btn-small ${viewMode === 'base' ? 'btn-primary' : 'btn-subtle'}`}
            onClick={() => setViewMode('base')}
          >
            Graph dasar
          </button>
          <button
            type="button"
            className={`btn btn-small ${viewMode === 'active' ? 'btn-primary' : 'btn-subtle'}`}
            onClick={() => setViewMode('active')}
          >
            Graph aktif
          </button>
          <span className="caption">
            {viewMode === 'active'
              ? 'Edge terganggu pada skenario hujan tidak disertakan.'
              : 'Seluruh Edge yang terdaftar tetap disimpan.'}
          </span>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Fokus simpul</div>
            <div className="card-subtitle">
              Pilih simpul untuk menyorot simpul tersebut dan tetangga keluarannya.
            </div>
          </div>
          <Badge tone={selected ? 'cyan' : 'neutral'}>
            {selected ? `${selected.id}: ${selected.name}` : 'Belum ada simpul dipilih'}
          </Badge>
        </div>
        <GraphCanvas
          graph={graph}
          disruptedEdgeIds={disruptedIds}
          highlightPath={highlightPath}
          selectedVertexId={selectedVertexId}
          selectedEdgeId={selectedEdgeId}
          onVertexClick={selectVertex}
          onEdgeClick={selectEdge}
          height={320}
          title="Fokus representasi Graph"
        />
        <GraphLegend />
        {degrees && selected && (
          <p className="caption" style={{ marginTop: 10 }}>
            {selected.id}: In-degree {degrees.inDegree} · Out-degree {degrees.outDegree} ·
            Total degree {degrees.totalDegree}
          </p>
        )}
        {selectedEdge && (
          <p className="caption" style={{ marginTop: 4 }}>
            Edge terpilih {selectedEdge.id}: {CONNECTION_LABELS[selectedEdge.connectionType]} ·{' '}
            {VERIFICATION_LABELS[selectedEdge.verificationStatus]}
          </p>
        )}
      </section>

      <section className="card">
        <div className="tabs">
          <button
            type="button"
            className={`tab ${tab === 'list' ? 'active' : ''}`}
            onClick={() => setTab('list')}
          >
            Adjacency List
          </button>
          <button
            type="button"
            className={`tab ${tab === 'matrix' ? 'active' : ''}`}
            onClick={() => setTab('matrix')}
          >
            Adjacency Matrix
          </button>
          <button
            type="button"
            className={`tab ${tab === 'degree' ? 'active' : ''}`}
            onClick={() => setTab('degree')}
          >
            Degree
          </button>
          <button
            type="button"
            className={`tab ${tab === 'changes' ? 'active' : ''}`}
            onClick={() => setTab('changes')}
          >
            Struktur berubah
          </button>
        </div>

        {tab === 'list' && (
          <>
            <div className="filter-row">
              <input
                className="search-input"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder="Cari ID atau nama simpul"
                aria-label="Cari simpul pada Adjacency List"
              />
              <span className="caption">
                {filteredVertices.length} dari {shown.vertices.length} simpul
              </span>
            </div>
            <AdjacencyListTable
              graph={{ ...shown, vertices: filteredVertices }}
              selectedVertexId={selectedVertexId}
              onSelect={selectVertex}
            />
            <p className="caption" style={{ marginTop: 10 }}>
              Arah eksplisit A → B hanya menambah B sebagai tetangga keluar A. Edge dua arah
              memiliki pasangan edge balik dalam data.
            </p>
          </>
        )}

        {tab === 'matrix' && (
          <MatrixTable graph={shown} selectedEdgeId={selectedEdgeId} onSelectEdge={selectEdge} />
        )}

        {tab === 'degree' && (
          <>
            <DegreeTable
              graph={shown}
              selectedVertexId={selectedVertexId}
              onSelect={selectVertex}
            />
            <div className="banner" style={{ marginTop: 12 }}>
              <Info size={14} />
              <span>
                Graph berarah: In-degree menghitung Edge masuk, Out-degree menghitung Edge
                keluar, Total degree adalah jumlah keduanya.
              </span>
            </div>
          </>
        )}

        {tab === 'changes' && (
          <StructureChangesPanel changes={changes} flashId={changes[0]?.id} />
        )}
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Konsistensi representasi</div>
            <div className="card-subtitle">
              Canvas, Adjacency List, Matrix, Degree, dan statistik membaca satu Graph yang
              sama.
            </div>
          </div>
          <Link className="btn btn-subtle btn-small" to="/graph-editor">
            Buka Graph Editor <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
