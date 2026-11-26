import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CirclePlus,
  GitBranch,
  Pencil,
  RotateCcw,
  Trash2,
  Undo2,
  Unplug,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import { GraphCanvas } from '../components/graph/GraphCanvas';
import { GraphLegend } from '../components/graph/GraphLegend';
import { StructureChangesPanel } from '../components/data-display';
import { Badge, ConfirmDialog, Modal, WarningNote } from '../components/ui';
import { calculateDegrees } from '../graph/degrees';
import {
  CATEGORY_LABELS,
  CONNECTION_LABELS,
  SHELTER_LABELS,
  VERIFICATION_LABELS,
} from '../utils/labels';
import type {
  ConnectionType,
  EdgeStatus,
  ShelterStatus,
  VerificationStatus,
  VertexCategory,
} from '../types';

interface VertexForm {
  id: string;
  name: string;
  category: VertexCategory;
  route: string;
  shelterStatus: ShelterStatus;
  verificationStatus: VerificationStatus;
  notes: string;
}

interface EdgeForm {
  fromVertexId: string;
  toVertexId: string;
  connectionType: ConnectionType;
  isBidirectional: boolean;
  status: EdgeStatus;
  verificationStatus: VerificationStatus;
  notes: string;
}

type Errors = Record<string, string>;

const CATEGORIES: VertexCategory[] = [
  'bus_stop',
  'campus',
  'transfer',
  'pedestrian_access',
  'landmark',
];
const CONNECTIONS: ConnectionType[] = [
  'bus_1e',
  'pedestrian_access',
  'transfer',
  'simulated',
];

function emptyVertexForm(): VertexForm {
  return {
    id: '',
    name: '',
    category: 'bus_stop',
    route: '1E',
    shelterStatus: 'unknown',
    verificationStatus: 'needs_verification',
    notes: '',
  };
}

function emptyEdgeForm(vertices: { id: string }[]): EdgeForm {
  return {
    fromVertexId: vertices[0]?.id ?? '',
    toVertexId: vertices[1]?.id ?? '',
    connectionType: 'bus_1e',
    isBidirectional: false,
    status: 'active',
    verificationStatus: 'needs_verification',
    notes: '',
  };
}

export function GraphEditorPage() {
  const {
    graph,
    scenario,
    selectedVertexId,
    selectedEdgeId,
    selectVertex,
    selectEdge,
    moveVertex,
    addVertex,
    updateVertex,
    removeVertex,
    addEdge,
    removeEdge,
    setEdgeStatus,
    resetGraph,
    undo,
    canUndo,
    changes,
    notify,
  } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [vertexModal, setVertexModal] = useState<'add' | 'edit' | null>(null);
  const [edgeModal, setEdgeModal] = useState(false);
  const [vertexForm, setVertexForm] = useState<VertexForm>(emptyVertexForm());
  const [edgeForm, setEdgeForm] = useState<EdgeForm>(emptyEdgeForm(graph.vertices));
  const [vertexErrors, setVertexErrors] = useState<Errors>({});
  const [edgeErrors, setEdgeErrors] = useState<Errors>({});
  const [deleteVertexId, setDeleteVertexId] = useState<string | null>(null);
  const [deleteEdgeId, setDeleteEdgeId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const requested = searchParams.get('select');
    if (requested && graph.vertices.some((vertex) => vertex.id === requested)) {
      selectVertex(requested);
    }
  }, [searchParams]);

  const selectedVertex = graph.vertices.find((vertex) => vertex.id === selectedVertexId);
  const selectedEdge = graph.edges.find((edge) => edge.id === selectedEdgeId);
  const degrees = selectedVertex ? calculateDegrees(selectedVertex.id, graph.edges) : null;
  const outgoing = selectedVertex
    ? graph.edges.filter((edge) => edge.fromVertexId === selectedVertex.id)
    : [];
  const disruptedIds = scenario.enabled
    ? [
        ...new Set([
          ...scenario.disruptedEdgeIds,
          ...graph.edges.filter((edge) => edge.status === 'disrupted').map((edge) => edge.id),
        ]),
      ]
    : [];

  const openAddVertex = () => {
    setVertexForm(emptyVertexForm());
    setVertexErrors({});
    setVertexModal('add');
  };

  const openEditVertex = () => {
    if (!selectedVertex) return;
    setVertexForm({
      id: selectedVertex.id,
      name: selectedVertex.name,
      category: selectedVertex.category,
      route: selectedVertex.route ?? '',
      shelterStatus: selectedVertex.shelterStatus,
      verificationStatus: selectedVertex.verificationStatus,
      notes: selectedVertex.notes ?? '',
    });
    setVertexErrors({});
    setVertexModal('edit');
  };

  const openAddEdge = () => {
    setEdgeForm(emptyEdgeForm(graph.vertices));
    setEdgeErrors({});
    setEdgeModal(true);
  };

  const submitVertex = () => {
    const errors: Errors = {};
    if (vertexModal === 'add' && !vertexForm.id.trim()) errors.id = 'ID simpul wajib diisi.';
    if (!vertexForm.name.trim()) errors.name = 'Nama lokasi wajib diisi.';
    if (
      vertexModal === 'add' &&
      graph.vertices.some((vertex) => vertex.id === vertexForm.id.trim())
    ) {
      errors.id = 'ID simpul sudah digunakan.';
    }
    setVertexErrors(errors);
    if (Object.keys(errors).length) return;

    const payload = {
      name: vertexForm.name.trim(),
      category: vertexForm.category,
      route: vertexForm.route.trim() || undefined,
      shelterStatus: vertexForm.shelterStatus,
      verificationStatus: vertexForm.verificationStatus,
      notes: vertexForm.notes.trim() || undefined,
      position: {
        x: 180 + ((graph.vertices.length * 137) % 900),
        y: 120 + ((graph.vertices.length * 83) % 320),
      },
    };

    if (vertexModal === 'edit' && selectedVertex) {
      const result = updateVertex(selectedVertex.id, payload);
      if (!result.ok) {
        setVertexErrors({ name: result.error ?? 'Gagal memperbarui simpul.' });
        return;
      }
    } else {
      const result = addVertex({ ...payload, id: vertexForm.id.trim() });
      if (!result.ok) {
        setVertexErrors({ id: result.error ?? 'Gagal menambah simpul.' });
        return;
      }
    }
    setVertexModal(null);
  };

  const submitEdge = () => {
    const errors: Errors = {};
    if (!graph.vertices.some((vertex) => vertex.id === edgeForm.fromVertexId)) {
      errors.fromVertexId = 'Pilih dua simpul yang tersedia.';
    }
    if (!graph.vertices.some((vertex) => vertex.id === edgeForm.toVertexId)) {
      errors.toVertexId = 'Pilih dua simpul yang tersedia.';
    }
    if (edgeForm.fromVertexId === edgeForm.toVertexId) {
      errors.toVertexId = 'Simpul asal dan tujuan harus berbeda.';
    }
    const duplicate = graph.edges.some(
      (edge) =>
        edge.connectionType === edgeForm.connectionType &&
        ((edge.fromVertexId === edgeForm.fromVertexId &&
          edge.toVertexId === edgeForm.toVertexId) ||
          (edgeForm.isBidirectional &&
            edge.fromVertexId === edgeForm.toVertexId &&
            edge.toVertexId === edgeForm.fromVertexId)),
    );
    if (duplicate) errors.toVertexId = 'Hubungan ini sudah tersedia.';
    setEdgeErrors(errors);
    if (Object.keys(errors).length) return;

    const result = addEdge({
      fromVertexId: edgeForm.fromVertexId,
      toVertexId: edgeForm.toVertexId,
      connectionType: edgeForm.connectionType,
      isBidirectional: edgeForm.isBidirectional,
      status: edgeForm.status,
      verificationStatus: edgeForm.verificationStatus,
      notes: edgeForm.notes.trim() || undefined,
    });
    if (!result.ok) {
      setEdgeErrors({ toVertexId: result.error ?? 'Gagal menambah edge.' });
      return;
    }
    setEdgeModal(false);
  };

  const vertexToDelete = graph.vertices.find((vertex) => vertex.id === deleteVertexId);
  const edgeToDelete = graph.edges.find((edge) => edge.id === deleteEdgeId);
  const relatedEdges = deleteVertexId
    ? graph.edges.filter(
        (edge) =>
          edge.fromVertexId === deleteVertexId || edge.toVertexId === deleteVertexId,
      ).length
    : 0;

  const nameOf = (id: string) => graph.vertices.find((vertex) => vertex.id === id)?.name ?? id;

  return (
    <div className="stack">
      <div className="page-heading">
        <span className="kicker">Halaman 02 · Operasi Graph</span>
        <h1>Graph Editor</h1>
        <p>Kelola simpul dan hubungan pada koridor 1E.</p>
      </div>

      <section className="card">
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={openAddVertex}>
            <CirclePlus size={15} /> Tambah Vertex
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => (selectedVertex ? setDeleteVertexId(selectedVertex.id) : notify('Pilih simpul terlebih dahulu.', 'info'))}
          >
            <Trash2 size={15} /> Hapus Vertex
          </button>
          <button
            type="button"
            className="btn"
            onClick={openAddEdge}
            disabled={graph.vertices.length < 2}
          >
            <GitBranch size={15} /> Tambah Edge
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => (selectedEdge ? setDeleteEdgeId(selectedEdge.id) : notify('Pilih edge terlebih dahulu.', 'info'))}
          >
            <Trash2 size={15} /> Hapus Edge
          </button>
          <button type="button" className="btn btn-subtle" onClick={undo} disabled={!canUndo}>
            <Undo2 size={15} /> Undo
          </button>
          <button
            type="button"
            className="btn btn-subtle"
            onClick={() => setConfirmReset(true)}
          >
            <RotateCcw size={15} /> Reset contoh
          </button>
        </div>
      </section>

      <div className="grid-main">
        <div className="stack">
          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Canvas Graph</div>
                <div className="card-subtitle">
                  Klik simpul atau garis untuk memilih. Geser simpul untuk mengubah posisi
                  tampilan tanpa mengubah koneksi data.
                </div>
              </div>
              <Badge tone={scenario.enabled ? 'amber' : 'cyan'}>
                {graph.vertices.length} Vertex · {graph.edges.length} Edge
              </Badge>
            </div>
            <GraphCanvas
              graph={graph}
              disruptedEdgeIds={disruptedIds}
              selectedVertexId={selectedVertexId}
              selectedEdgeId={selectedEdgeId}
              onVertexClick={selectVertex}
              onEdgeClick={selectEdge}
              onVertexMove={moveVertex}
              editable
              height={480}
              title="Canvas editor Graph"
            />
            <GraphLegend />
          </section>

          <section className="card">
            <div className="card-header">
              <div className="card-title">Struktur berubah</div>
              <Link className="btn btn-subtle btn-small" to="/graph-structure">
                Lihat riwayat <ArrowRight size={14} />
              </Link>
            </div>
            <StructureChangesPanel changes={changes.slice(0, 1)} flashId={changes[0]?.id} />
          </section>
        </div>

        <section className="card">
          <div className="card-header">
            <div className="card-title">Inspector</div>
            {selectedVertex && <Badge tone="cyan">{selectedVertex.id}</Badge>}
            {selectedEdge && <Badge tone="cyan">{selectedEdge.id}</Badge>}
          </div>

          {selectedVertex ? (
            <div className="detail-grid">
              <dl className="detail-row">
                <dt>Nama</dt>
                <dd>{selectedVertex.name}</dd>
              </dl>
              <dl className="detail-row">
                <dt>Kategori</dt>
                <dd>{CATEGORY_LABELS[selectedVertex.category]}</dd>
              </dl>
              <dl className="detail-row">
                <dt>Rute</dt>
                <dd>{selectedVertex.route ?? 'Tanpa rute'}</dd>
              </dl>
              <dl className="detail-row">
                <dt>Status terlindung</dt>
                <dd>{SHELTER_LABELS[selectedVertex.shelterStatus]}</dd>
              </dl>
              <dl className="detail-row">
                <dt>Status data</dt>
                <dd>{VERIFICATION_LABELS[selectedVertex.verificationStatus]}</dd>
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
                <span className="caption">Tetangga keluar</span>
                <div className="chip-list" style={{ marginTop: 6 }}>
                  {outgoing.length ? (
                    outgoing.map((edge) => (
                      <button
                        type="button"
                        className="chip"
                        key={edge.id}
                        onClick={() => selectEdge(edge.id)}
                      >
                        → {nameOf(edge.toVertexId)} ({edge.id})
                      </button>
                    ))
                  ) : (
                    <span className="muted">Tidak ada</span>
                  )}
                </div>
              </div>
              {selectedVertex.notes && <p className="caption">{selectedVertex.notes}</p>}
              <div className="toolbar">
                <button type="button" className="btn btn-small" onClick={openEditVertex}>
                  <Pencil size={14} /> Ubah data
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={() => setDeleteVertexId(selectedVertex.id)}
                >
                  <Trash2 size={14} /> Hapus
                </button>
                <Link
                  className="btn btn-subtle btn-small"
                  to={`/graph-structure?vertex=${selectedVertex.id}`}
                >
                  Lihat Representasi
                </Link>
              </div>
            </div>
          ) : selectedEdge ? (
            <div className="detail-grid">
              <dl className="detail-row">
                <dt>ID edge</dt>
                <dd>{selectedEdge.id}</dd>
              </dl>
              <dl className="detail-row">
                <dt>Dari → ke</dt>
                <dd>
                  {nameOf(selectedEdge.fromVertexId)} → {nameOf(selectedEdge.toVertexId)}
                </dd>
              </dl>
              <dl className="detail-row">
                <dt>Jenis koneksi</dt>
                <dd>{CONNECTION_LABELS[selectedEdge.connectionType]}</dd>
              </dl>
              <dl className="detail-row">
                <dt>Arah</dt>
                <dd>{selectedEdge.isBidirectional ? 'Dua arah' : 'Satu arah'}</dd>
              </dl>
              <dl className="detail-row">
                <dt>Status dasar</dt>
                <dd>
                  {selectedEdge.status === 'disrupted' ? 'Terganggu' : 'Aktif'}
                </dd>
              </dl>
              <dl className="detail-row">
                <dt>Status data</dt>
                <dd>{VERIFICATION_LABELS[selectedEdge.verificationStatus]}</dd>
              </dl>
              {selectedEdge.notes && <p className="caption">{selectedEdge.notes}</p>}
              <div className="toolbar">
                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() =>
                    setEdgeStatus(
                      selectedEdge.id,
                      selectedEdge.status === 'active' ? 'disrupted' : 'active',
                    )
                  }
                >
                  <Unplug size={14} />
                  {selectedEdge.status === 'active' ? 'Tandai terganggu' : 'Pulihkan edge'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={() => setDeleteEdgeId(selectedEdge.id)}
                >
                  <Trash2 size={14} /> Hapus
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <p>Pilih simpul atau garis pada canvas untuk melihat detail.</p>
            </div>
          )}
        </section>
      </div>

      {vertexModal && (
        <Modal
          title={vertexModal === 'add' ? 'Tambah Vertex' : 'Ubah Vertex'}
          subtitle="ID simpul harus unik. Error ditampilkan di dekat field yang bermasalah."
          onClose={() => setVertexModal(null)}
          footer={
            <>
              <button type="button" className="btn btn-subtle" onClick={() => setVertexModal(null)}>
                Batal
              </button>
              <button type="button" className="btn btn-primary" onClick={submitVertex}>
                {vertexModal === 'add' ? 'Tambah Simpul' : 'Simpan Perubahan'}
              </button>
            </>
          }
        >
          <div className="form-grid">
            <div className="field">
              <label htmlFor="vertex-id">ID simpul</label>
              <input
                id="vertex-id"
                value={vertexForm.id}
                disabled={vertexModal === 'edit'}
                onChange={(event) => setVertexForm({ ...vertexForm, id: event.target.value })}
                placeholder="Contoh: V14"
                aria-invalid={Boolean(vertexErrors.id)}
              />
              {vertexErrors.id && <span className="field-error">{vertexErrors.id}</span>}
            </div>
            <div className="field">
              <label htmlFor="vertex-name">Nama lokasi</label>
              <input
                id="vertex-name"
                value={vertexForm.name}
                onChange={(event) => setVertexForm({ ...vertexForm, name: event.target.value })}
                placeholder="Contoh: Halte contoh"
                aria-invalid={Boolean(vertexErrors.name)}
              />
              {vertexErrors.name && <span className="field-error">{vertexErrors.name}</span>}
            </div>
            <div className="field">
              <label htmlFor="vertex-category">Kategori</label>
              <select
                id="vertex-category"
                value={vertexForm.category}
                onChange={(event) =>
                  setVertexForm({ ...vertexForm, category: event.target.value as VertexCategory })
                }
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="vertex-route">Nama rute (opsional)</label>
              <input
                id="vertex-route"
                value={vertexForm.route}
                onChange={(event) => setVertexForm({ ...vertexForm, route: event.target.value })}
                placeholder="Contoh: 1E"
              />
            </div>
            <div className="field">
              <label htmlFor="vertex-shelter">Status terlindung</label>
              <select
                id="vertex-shelter"
                value={vertexForm.shelterStatus}
                onChange={(event) =>
                  setVertexForm({
                    ...vertexForm,
                    shelterStatus: event.target.value as ShelterStatus,
                  })
                }
              >
                {(['yes', 'no', 'unknown'] as ShelterStatus[]).map((status) => (
                  <option key={status} value={status}>
                    {SHELTER_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="vertex-verification">Status verifikasi</label>
              <select
                id="vertex-verification"
                value={vertexForm.verificationStatus}
                onChange={(event) =>
                  setVertexForm({
                    ...vertexForm,
                    verificationStatus: event.target.value as VerificationStatus,
                  })
                }
              >
                {(['verified', 'needs_verification', 'simulated'] as VerificationStatus[]).map(
                  (status) => (
                    <option key={status} value={status}>
                      {VERIFICATION_LABELS[status]}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="vertex-notes">Catatan (opsional)</label>
              <textarea
                id="vertex-notes"
                value={vertexForm.notes}
                onChange={(event) => setVertexForm({ ...vertexForm, notes: event.target.value })}
                placeholder="Sumber data, asumsi, atau catatan verifikasi"
              />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <WarningNote>Jangan mengisi status terlindung tanpa dasar yang jelas.</WarningNote>
          </div>
        </Modal>
      )}

      {edgeModal && (
        <Modal
          title="Tambah Edge"
          subtitle="Edge dua arah dibuat sebagai dua hubungan terarah yang berlawanan."
          onClose={() => setEdgeModal(false)}
          footer={
            <>
              <button type="button" className="btn btn-subtle" onClick={() => setEdgeModal(false)}>
                Batal
              </button>
              <button type="button" className="btn btn-primary" onClick={submitEdge}>
                Tambah Edge
              </button>
            </>
          }
        >
          <div className="form-grid">
            <div className="field">
              <label htmlFor="edge-from">Simpul asal</label>
              <select
                id="edge-from"
                value={edgeForm.fromVertexId}
                onChange={(event) => setEdgeForm({ ...edgeForm, fromVertexId: event.target.value })}
              >
                {graph.vertices.map((vertex) => (
                  <option key={vertex.id} value={vertex.id}>
                    {vertex.name} ({vertex.id})
                  </option>
                ))}
              </select>
              {edgeErrors.fromVertexId && (
                <span className="field-error">{edgeErrors.fromVertexId}</span>
              )}
            </div>
            <div className="field">
              <label htmlFor="edge-to">Simpul tujuan</label>
              <select
                id="edge-to"
                value={edgeForm.toVertexId}
                onChange={(event) => setEdgeForm({ ...edgeForm, toVertexId: event.target.value })}
              >
                {graph.vertices.map((vertex) => (
                  <option key={vertex.id} value={vertex.id}>
                    {vertex.name} ({vertex.id})
                  </option>
                ))}
              </select>
              {edgeErrors.toVertexId && (
                <span className="field-error">{edgeErrors.toVertexId}</span>
              )}
            </div>
            <div className="field">
              <label htmlFor="edge-type">Jenis koneksi</label>
              <select
                id="edge-type"
                value={edgeForm.connectionType}
                onChange={(event) =>
                  setEdgeForm({ ...edgeForm, connectionType: event.target.value as ConnectionType })
                }
              >
                {CONNECTIONS.map((type) => (
                  <option key={type} value={type}>
                    {CONNECTION_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="edge-direction">Arah</label>
              <select
                id="edge-direction"
                value={edgeForm.isBidirectional ? 'two' : 'one'}
                onChange={(event) =>
                  setEdgeForm({ ...edgeForm, isBidirectional: event.target.value === 'two' })
                }
              >
                <option value="one">Satu arah</option>
                <option value="two">Dua arah</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="edge-status">Status</label>
              <select
                id="edge-status"
                value={edgeForm.status}
                onChange={(event) =>
                  setEdgeForm({ ...edgeForm, status: event.target.value as EdgeStatus })
                }
              >
                <option value="active">Aktif</option>
                <option value="disrupted">Terganggu</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="edge-verification">Status verifikasi</label>
              <select
                id="edge-verification"
                value={edgeForm.verificationStatus}
                onChange={(event) =>
                  setEdgeForm({
                    ...edgeForm,
                    verificationStatus: event.target.value as VerificationStatus,
                  })
                }
              >
                {(['verified', 'needs_verification', 'simulated'] as VerificationStatus[]).map(
                  (status) => (
                    <option key={status} value={status}>
                      {VERIFICATION_LABELS[status]}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="edge-notes">Catatan (opsional)</label>
              <textarea
                id="edge-notes"
                value={edgeForm.notes}
                onChange={(event) => setEdgeForm({ ...edgeForm, notes: event.target.value })}
              />
            </div>
          </div>
        </Modal>
      )}

      {vertexToDelete && (
        <ConfirmDialog
          title="Hapus Vertex"
          confirmLabel="Hapus Vertex"
          onCancel={() => setDeleteVertexId(null)}
          onConfirm={() => {
            removeVertex(vertexToDelete.id);
            setDeleteVertexId(null);
          }}
          message={
            <>
              Simpul <strong>{vertexToDelete.name}</strong> ({vertexToDelete.id}) akan dihapus
              beserta {relatedEdges} edge yang terhubung dengannya. Operasi ini tercatat pada
              Activity Log dan dapat dibatalkan dengan Undo.
            </>
          }
        />
      )}

      {edgeToDelete && (
        <ConfirmDialog
          title="Hapus Edge"
          confirmLabel="Hapus Edge"
          onCancel={() => setDeleteEdgeId(null)}
          onConfirm={() => {
            removeEdge(edgeToDelete.id);
            setDeleteEdgeId(null);
          }}
          message={
            <>
              Edge <strong>{edgeToDelete.id}</strong> antara{' '}
              <strong>{nameOf(edgeToDelete.fromVertexId)}</strong> dan{' '}
              <strong>{nameOf(edgeToDelete.toVertexId)}</strong> akan dihapus dari Graph dasar.
            </>
          }
        />
      )}

      {confirmReset && (
        <ConfirmDialog
          title="Reset seluruh Graph"
          confirmLabel="Reset ke data contoh"
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            resetGraph();
            setConfirmReset(false);
            navigate('/graph-editor');
          }}
          message="Seluruh Vertex dan Edge yang Anda buat akan diganti dengan data contoh awal. Skenario hujan juga direset."
        />
      )}
    </div>
  );
}
