import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BusFront,
  CloudRain,
  Footprints,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import { GraphCanvas } from '../components/graph/GraphCanvas';
import { GraphLegend } from '../components/graph/GraphLegend';
import { AdjacencyListTable, MatrixTable } from '../components/data-display';
import { Badge, EmptyState, StatCards, WarningNote } from '../components/ui';
import { bfsNearestShelter } from '../graph/traversal';
import { RAIN_PRESETS } from '../graph/scenarios';
import { calculateDegrees } from '../graph/degrees';
import {
  CATEGORY_LABELS,
  CONNECTION_LABELS,
  formatTime,
  SHELTER_LABELS,
  VERIFICATION_LABELS,
} from '../utils/labels';
import type { BfsResult } from '../types';

export function DashboardPage() {
  const {
    graph,
    activeGraph,
    stats,
    scenario,
    activities,
    selectedVertexId,
    selectVertex,
    selectEdge,
    setHighlightPath,
    applyPreset,
    resetScenario,
    loadSeed,
  } = useApp();

  const [tab, setTab] = useState<'list' | 'matrix'>('list');
  const [startId, setStartId] = useState('');
  const [quickResult, setQuickResult] = useState<BfsResult | null>(null);

  const selected = graph.vertices.find((vertex) => vertex.id === selectedVertexId);
  const degrees = selected ? calculateDegrees(selected.id, activeGraph.edges) : null;
  const neighbors = selected
    ? activeGraph.edges
        .filter((edge) => edge.fromVertexId === selected.id)
        .map((edge) => graph.vertices.find((vertex) => vertex.id === edge.toVertexId)?.name ?? edge.toVertexId)
    : [];
  const disruptedIds = scenario.enabled
    ? [
        ...new Set([
          ...scenario.disruptedEdgeIds,
          ...graph.edges.filter((edge) => edge.status === 'disrupted').map((edge) => edge.id),
        ]),
      ]
    : [];
  const effectiveStart = startId || graph.vertices[0]?.id || '';

  const runQuickSearch = () => {
    if (!effectiveStart) return;
    const result = bfsNearestShelter(activeGraph, effectiveStart);
    setQuickResult(result);
    setHighlightPath(result.status === 'found' ? result.path : []);
    if (result.status === 'found' && result.shelterId) {
      selectVertex(result.shelterId);
    }
  };

  if (graph.vertices.length === 0) {
    return (
      <div className="stack">
        <div className="page-heading">
          <span className="kicker">Beranda</span>
          <h1>Akses UPNVJ dari koridor 1E</h1>
        </div>
        <div className="card">
          <EmptyState
            message="Belum ada data jaringan"
            action={
              <button type="button" className="btn btn-primary" onClick={loadSeed}>
                Muat data contoh
              </button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="page-heading">
        <span className="kicker">Beranda · Ringkasan jaringan</span>
        <h1>Akses UPNVJ dari koridor 1E</h1>
        <p>Lihat halte, koneksi pejalan kaki, dan dampak gangguan pada jaringan.</p>
      </div>

      <div className="grid-main">
        <div className="stack">
          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Jaringan rute 1E arah Blok M</div>
                <div className="card-subtitle">
                  Visualisasi topologi: bukan peta navigasi berskala geografis. Klik
                  simpul untuk melihat detail.
                </div>
              </div>
              <Badge tone={scenario.enabled ? 'amber' : 'cyan'}>
                {scenario.enabled ? 'Graph aktif (simulasi)' : 'Graph dasar'}
              </Badge>
            </div>
            <GraphCanvas
              graph={graph}
              disruptedEdgeIds={disruptedIds}
              selectedVertexId={selectedVertexId}
              selectedEdgeId={null}
              onVertexClick={selectVertex}
              onEdgeClick={selectEdge}
              height={400}
              title="Graph rute 1E dan akses ke UPNVJ"
            />
            <GraphLegend />
          </section>

          <section className="card">
            <div className="card-header">
              <div className="card-title">Statistik Graph</div>
              <span className="caption">Dihitung dari struktur Graph saat ini</span>
            </div>
            <StatCards stats={stats} />
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <div className="card-header">
              <div className="card-title">Perjalanan ke UPNVJ</div>
              <Footprints size={17} className="muted" />
            </div>
            <ol className="trip-steps">
              <li className="trip-step">
                <span className="trip-index">1</span>
                <p>
                  Naik 1E arah Blok M dari{' '}
                  <strong>{selected?.name ?? 'halte keberangkatan yang dipilih'}</strong>.
                  <small>Urutan halte mengikuti data yang perlu diverifikasi.</small>
                </p>
              </li>
              <li className="trip-step">
                <span className="trip-index">2</span>
                <p>
                  Turun di <strong>One Belpark 2</strong>.
                  <small>UPNVJ bukan halte yang dilewati bus 1E.</small>
                </p>
              </li>
              <li className="trip-step">
                <span className="trip-index">3</span>
                <p>
                  Lanjutkan jalan kaki menuju UPNVJ.
                  <small>Estimasi perlu diverifikasi: tidak ditampilkan sebagai fakta.</small>
                </p>
              </li>
            </ol>
            <div style={{ marginTop: 14 }}>
              <WarningNote>Jarak dan durasi belum diverifikasi.</WarningNote>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div className="card-title">Detail simpul</div>
              <MapPin size={17} className="muted" />
            </div>
            {selected ? (
              <div className="detail-grid">
                <dl className="detail-row">
                  <dt>Nama</dt>
                  <dd>{selected.name}</dd>
                </dl>
                <dl className="detail-row">
                  <dt>ID · Kategori</dt>
                  <dd>
                    {selected.id} · {CATEGORY_LABELS[selected.category]}
                  </dd>
                </dl>
                <dl className="detail-row">
                  <dt>Rute</dt>
                  <dd>{selected.route ?? 'Tanpa rute'}</dd>
                </dl>
                <dl className="detail-row">
                  <dt>Status terlindung</dt>
                  <dd>{SHELTER_LABELS[selected.shelterStatus]}</dd>
                </dl>
                <dl className="detail-row">
                  <dt>Status data</dt>
                  <dd>{VERIFICATION_LABELS[selected.verificationStatus]}</dd>
                </dl>
                <dl className="detail-row">
                  <dt>Status koneksi</dt>
                  <dd>
                    {(() => {
                      const incident = graph.edges.filter(
                        (edge) =>
                          edge.fromVertexId === selected.id ||
                          edge.toVertexId === selected.id,
                      );
                      if (!incident.length) return 'Tidak ada edge';
                      return scenario.enabled &&
                        incident.some((edge) => disruptedIds.includes(edge.id))
                        ? 'Ada edge terganggu'
                        : 'Aktif';
                    })()}
                  </dd>
                </dl>
                {degrees && (
                  <dl className="detail-row">
                    <dt>In / Out / Total degree</dt>
                    <dd className="tabular">
                      {degrees.inDegree} / {degrees.outDegree} / {degrees.totalDegree}
                    </dd>
                  </dl>
                )}
                <div>
                  <span className="caption">Tetangga keluar (Graph aktif)</span>
                  <div className="chip-list" style={{ marginTop: 6 }}>
                    {neighbors.length ? (
                      neighbors.map((name, index) => (
                        <span className="chip" key={`${name}-${index}`}>
                          {name}
                        </span>
                      ))
                    ) : (
                      <span className="muted">Tidak ada</span>
                    )}
                  </div>
                </div>
                <Link className="btn btn-subtle btn-small" to={`/graph-editor?select=${selected.id}`}>
                  Lihat di Graph Editor <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <p className="muted">Klik simpul pada Graph untuk melihat detail.</p>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <div className="card-title">Cari tempat berteduh</div>
              <Badge tone="cyan">BFS</Badge>
            </div>
            <div className="field">
              <label htmlFor="quick-start">Lokasi awal</label>
              <select
                id="quick-start"
                value={effectiveStart}
                onChange={(event) => setStartId(event.target.value)}
              >
                {graph.vertices.map((vertex) => (
                  <option key={vertex.id} value={vertex.id}>
                    {vertex.name} ({vertex.id})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 12, width: '100%' }}
              onClick={runQuickSearch}
            >
              <Search size={15} /> Cari tempat berteduh
            </button>
            {quickResult && (
              <div style={{ marginTop: 12 }}>
                {quickResult.status === 'found' ? (
                  <div className="card card-raised" style={{ padding: 14 }}>
                    <div className="card-title" style={{ color: 'var(--green)' }}>
                      Ditemukan: {quickResult.shelterName}
                    </div>
                    <p className="caption" style={{ marginTop: 6 }}>
                      {quickResult.edgeCount} edge dari {effectiveStart} · BFS pada Graph aktif
                    </p>
                    <div className="chip-list" style={{ marginTop: 8 }}>
                      {quickResult.path.map((id) => (
                        <span className="chip" key={id}>
                          {graph.vertices.find((vertex) => vertex.id === id)?.name ?? id}
                        </span>
                      ))}
                    </div>
                    <WarningNote>Jumlah edge pada Graph, bukan jarak meter.</WarningNote>
                  </div>
                ) : (
                  <p className="muted">
                    {quickResult.status === 'invalid_start'
                      ? 'Pilih dua simpul yang tersedia.'
                      : 'Belum ditemukan lokasi terlindung yang terhubung dari titik ini.'}
                  </p>
                )}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <div className="card-title">Skenario hujan</div>
              <CloudRain size={17} className="muted" />
            </div>
            <div className="stack" style={{ gap: 8 }}>
              {RAIN_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="btn btn-subtle btn-small"
                  style={{ justifyContent: 'flex-start', whiteSpace: 'normal' }}
                  onClick={() => applyPreset(preset.id)}
                >
                  {preset.name}
                </button>
              ))}
              <button
                type="button"
                className="btn btn-subtle btn-small"
                onClick={resetScenario}
              >
                <RotateCcw size={14} /> Reset skenario
              </button>
            </div>
            <p className="caption" style={{ marginTop: 10 }}>
              Semua preset adalah skenario simulasi, bukan laporan genangan.
            </p>
          </section>
        </div>
      </div>

      <div className="grid-two">
        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Representasi Graph ringkas</div>
              <div className="card-subtitle">
                Berasal dari satu sumber data Graph yang sama.
              </div>
            </div>
            <Link className="btn btn-subtle btn-small" to="/graph-structure">
              Lihat lengkap <ArrowRight size={14} />
            </Link>
          </div>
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
          </div>
          {tab === 'list' ? (
            <AdjacencyListTable
              graph={activeGraph}
              selectedVertexId={selectedVertexId}
              onSelect={selectVertex}
            />
          ) : (
            <MatrixTable graph={activeGraph} selectedEdgeId={null} onSelectEdge={selectEdge} />
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div className="card-title">Aktivitas terbaru</div>
            <Link className="btn btn-subtle btn-small" to="/activity">
              Semua aktivitas <ArrowRight size={14} />
            </Link>
          </div>
          {activities.length === 0 ? (
            <p className="muted">Belum ada aktivitas.</p>
          ) : (
            <ul className="timeline">
              {activities.slice(0, 5).map((entry) => (
                <li className="timeline-item" key={entry.id}>
                  <span className="timeline-icon">
                    {entry.type.startsWith('edge') ? (
                      <ArrowRight size={14} />
                    ) : entry.type.startsWith('vertex') ? (
                      <MapPin size={14} />
                    ) : (
                      <CloudRain size={14} />
                    )}
                  </span>
                  <div>
                    <strong>{entry.title}</strong>
                    <p className="caption">{entry.detail}</p>
                  </div>
                  <span className="timeline-time">{formatTime(entry.timestamp)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Konteks perjalanan</div>
            <div className="card-subtitle">
              Rute 1E berarah Pondok Labu → Blok M; UPNVJ dicapai dari One Belpark 2
              melalui akses pejalan kaki terpisah.
            </div>
          </div>
          <div className="chip-list">
            <span className="chip">
              <BusFront size={13} /> {CONNECTION_LABELS.bus_1e}
            </span>
            <span className="chip">
              <ShieldCheck size={13} /> {stats.verifiedShelterCount} terlindung terverifikasi
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
