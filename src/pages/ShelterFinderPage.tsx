import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Footprints, Search, ShieldCheck } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { GraphCanvas } from '../components/graph/GraphCanvas';
import { GraphLegend } from '../components/graph/GraphLegend';
import { Badge, WarningNote } from '../components/ui';
import { bfsNearestShelter } from '../graph/traversal';
import { CATEGORY_LABELS } from '../utils/labels';
import type { BfsResult } from '../types';

export function ShelterFinderPage() {
  const { graph, activeGraph, scenario, selectVertex, setHighlightPath, highlightPath } = useApp();
  const [startId, setStartId] = useState(graph.vertices[0]?.id ?? '');
  const [considerDisruption, setConsiderDisruption] = useState(scenario.enabled);
  const [result, setResult] = useState<BfsResult | null>(null);

  useEffect(() => {
    setConsiderDisruption(scenario.enabled);
  }, [scenario.enabled]);

  const searchGraph = considerDisruption ? activeGraph : graph;
  const shelter = result?.shelterId
    ? graph.vertices.find((vertex) => vertex.id === result.shelterId)
    : undefined;
  const disruptedIds = scenario.enabled
    ? [
        ...new Set([
          ...scenario.disruptedEdgeIds,
          ...graph.edges.filter((edge) => edge.status === 'disrupted').map((edge) => edge.id),
        ]),
      ]
    : [];

  const runSearch = () => {
    const bfs = bfsNearestShelter(searchGraph, startId);
    setResult(bfs);
    setHighlightPath(bfs.status === 'found' ? bfs.path : []);
    if (bfs.shelterId) selectVertex(bfs.shelterId);
  };

  return (
    <div className="stack">
      <div className="page-heading">
        <span className="kicker">Halaman 04 · Penelusuran Graph</span>
        <h1>Cari Tempat Berteduh</h1>
        <p>Temukan lokasi terlindung yang terhubung dari titik keberangkatan Anda.</p>
      </div>

      <div className="grid-main">
        <div className="stack">
          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Graph dengan jalur hasil pencarian</div>
                <div className="card-subtitle">
                  Sorotan mengikuti arah Edge dan melewati Edge aktif saja sesuai pengaturan.
                </div>
              </div>
              <Badge tone="cyan">BFS · O(V + E)</Badge>
            </div>
            <GraphCanvas
              graph={graph}
              disruptedEdgeIds={disruptedIds}
              highlightPath={highlightPath}
              selectedVertexId={result?.shelterId ?? null}
              selectedEdgeId={null}
              onVertexClick={(id) => setStartId(id)}
              height={420}
              title="Graph hasil pencarian tempat berteduh"
            />
            <GraphLegend />
          </section>

          <section className="card">
            <div className="card-title">Keterangan hasil</div>
            <p className="secondary" style={{ marginTop: 8 }}>
              Pencarian memakai Breadth-First Search (BFS) pada Graph berbobot seragam.
              Hasilnya adalah simpul berstatus terlindung dengan <strong>jumlah Edge</strong>{' '}
              paling sedikit dari titik awal, bukan jarak meter atau waktu tempuh.
            </p>
            <div className="banner" style={{ marginTop: 12 }}>
              <ShieldCheck size={14} />
              <span>
                Status terlindung memakai tiga nilai: Ya, Tidak, Belum diverifikasi. Nilai
                "Ya" pada data contoh diberi label Data simulasi.
              </span>
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <div className="card-header">
              <div className="card-title">Form pencarian</div>
              <Footprints size={17} className="muted" />
            </div>
            <div className="field">
              <label htmlFor="shelter-start">Titik awal</label>
              <select
                id="shelter-start"
                value={startId}
                onChange={(event) => {
                  setStartId(event.target.value);
                  setResult(null);
                  setHighlightPath([]);
                }}
              >
                {graph.vertices.map((vertex) => (
                  <option key={vertex.id} value={vertex.id}>
                    {vertex.name} ({vertex.id})
                  </option>
                ))}
              </select>
            </div>
            <label
              className="badge"
              style={{
                marginTop: 14,
                display: 'flex',
                justifyContent: 'space-between',
                width: '100%',
                cursor: 'pointer',
              }}
            >
              <span>Pertimbangkan ruas terganggu</span>
              <input
                type="checkbox"
                checked={considerDisruption}
                onChange={(event) => setConsiderDisruption(event.target.checked)}
                aria-label="Pertimbangkan ruas terganggu"
              />
            </label>
            <p className="caption" style={{ marginTop: 8 }}>
              Default mengikuti Mode Hujan global. Saat aktif, Edge terganggu tidak
              dilewati.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 14 }}
              onClick={runSearch}
              disabled={!startId}
            >
              <Search size={15} /> Cari
            </button>
          </section>

          <section className="card">
            <div className="card-header">
              <div className="card-title">Hasil pencarian</div>
              <Badge tone={result?.status === 'found' ? 'green' : 'neutral'}>
                {result?.status === 'found'
                  ? 'Ditemukan'
                  : result
                    ? 'Tidak ditemukan'
                    : 'Belum mencari'}
              </Badge>
            </div>
            {!result && <p className="muted">Pilih titik awal, lalu tekan Cari.</p>}
            {result?.status === 'invalid_start' && (
              <p className="muted">Pilih dua simpul yang tersedia.</p>
            )}
            {result?.status === 'not_found' && (
              <p className="muted">
                Belum ditemukan lokasi terlindung yang terhubung dari titik ini.
              </p>
            )}
            {result?.status === 'found' && shelter && (
              <div className="card card-raised" style={{ padding: 16 }}>
                <div className="card-title" style={{ color: 'var(--green)' }}>
                  {shelter.name}
                </div>
                <p className="caption" style={{ marginTop: 4 }}>
                  {CATEGORY_LABELS[shelter.category]} · {shelter.id}
                </p>
                <div className="detail-grid" style={{ marginTop: 12 }}>
                  <dl className="detail-row">
                    <dt>Jumlah Edge</dt>
                    <dd className="tabular">{result.edgeCount}</dd>
                  </dl>
                  <dl className="detail-row">
                    <dt>Algoritma</dt>
                    <dd>BFS</dd>
                  </dl>
                </div>
                <div style={{ marginTop: 12 }}>
                  <span className="caption">Urutan Vertex pada path</span>
                  <div className="chip-list" style={{ marginTop: 6 }}>
                    {result.path.map((id) => (
                      <span className="chip" key={id}>
                        {graph.vertices.find((vertex) => vertex.id === id)?.name ?? id}
                      </span>
                    ))}
                  </div>
                </div>
                <WarningNote>Jumlah Edge bukan jarak atau waktu tempuh.</WarningNote>
                <button
                  type="button"
                  className="btn btn-subtle btn-small"
                  style={{ marginTop: 12 }}
                  onClick={() => setHighlightPath(result.path)}
                >
                  Sorot di Graph
                </button>
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-title">Mode eksplorasi tetangga</div>
            <p className="secondary" style={{ marginTop: 8 }}>
              Jika dosen tidak memperbolehkan algoritma penelusuran, gunakan halaman
              Representasi Graph untuk melihat tetangga langsung. Aplikasi tidak akan
              mengklaim shelter "terdekat secara global" pada mode tersebut.
            </p>
            <Link className="btn btn-subtle btn-small" style={{ marginTop: 12 }} to="/graph-structure">
              Lihat tetangga langsung <ArrowRight size={14} />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
