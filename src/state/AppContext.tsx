import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  ActivityEntry,
  ActivityType,
  Edge,
  GraphData,
  OperationResult,
  RainScenario,
  StructureChange,
  Vertex,
} from '../types';
import { createSeedGraph } from '../data/seed';
import {
  addEdge as addEdgeToGraph,
  addVertex as addVertexToGraph,
  nextEdgeId,
  nextVertexId,
  removeEdge as removeEdgeFromGraph,
  removeVertex as removeVertexFromGraph,
  updateVertex as updateVertexInGraph,
} from '../graph/operations';
import { createStructureChange } from '../graph/diff';
import { getActiveGraph, getRainPreset } from '../graph/scenarios';
import { computeStats } from '../graph/stats';

const STORAGE_KEY = 'teduhgraph.state.v1';

interface Toast {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface Snapshot {
  graph: GraphData;
  scenario: RainScenario;
}

interface CommitMeta {
  operation: string;
  entity: string;
  activityType: ActivityType;
  title: string;
  detail: string;
  vertexIds: string[];
  edgeIds: string[];
  highlightIds: string[];
  beforeGraph?: GraphData;
  before?: string;
  after?: string;
}

interface AppContextValue {
  graph: GraphData;
  activeGraph: GraphData;
  scenario: RainScenario;
  activities: ActivityEntry[];
  changes: StructureChange[];
  stats: ReturnType<typeof computeStats>;
  toasts: Toast[];
  selectedVertexId: string | null;
  selectedEdgeId: string | null;
  highlightPath: string[];
  canUndo: boolean;
  addVertex: (input: Omit<Vertex, 'id'> & { id?: string }) => OperationResult<Vertex>;
  removeVertex: (id: string) => OperationResult<string[]>;
  updateVertex: (id: string, patch: Partial<Vertex>) => OperationResult<Vertex>;
  moveVertex: (id: string, position: { x: number; y: number }) => void;
  addEdge: (input: Omit<Edge, 'id'> & { id?: string }) => OperationResult<Edge[]>;
  removeEdge: (id: string) => OperationResult<Edge>;
  setEdgeStatus: (id: string, status: Edge['status']) => void;
  toggleRain: () => void;
  applyPreset: (presetId: string) => void;
  resetScenario: () => void;
  resetGraph: () => void;
  loadSeed: () => void;
  undo: () => void;
  notify: (message: string, tone?: Toast['tone']) => void;
  dismissToast: (id: string) => void;
  selectVertex: (id: string | null) => void;
  selectEdge: (id: string | null) => void;
  setHighlightPath: (ids: string[]) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function readPersisted(): Snapshot & {
  activities: ActivityEntry[];
  changes: StructureChange[];
} {
  const fresh: Snapshot & { activities: ActivityEntry[]; changes: StructureChange[] } = {
    graph: createSeedGraph(),
    scenario: { enabled: false, disruptedEdgeIds: [], scenarioName: undefined },
    activities: [],
    changes: [],
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<typeof fresh>;
    if (
      !parsed.graph ||
      !Array.isArray(parsed.graph.vertices) ||
      !Array.isArray(parsed.graph.edges)
    ) {
      return fresh;
    }
    return {
      graph: parsed.graph,
      scenario: parsed.scenario ?? fresh.scenario,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      changes: Array.isArray(parsed.changes) ? parsed.changes : [],
    };
  } catch {
    return fresh;
  }
}

function makeId(prefix: string): string {
  return `${prefix}${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(readPersisted);
  const [graph, setGraph] = useState<GraphData>(initial.graph);
  const [scenario, setScenario] = useState<RainScenario>(initial.scenario);
  const [activities, setActivities] = useState<ActivityEntry[]>(initial.activities);
  const [changes, setChanges] = useState<StructureChange[]>(initial.changes);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [selectedVertexId, setSelectedVertexId] = useState<string | null>('V5');
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [highlightPath, setHighlightPath] = useState<string[]>([]);
  const [undoStack, setUndoStack] = useState<Snapshot[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ graph, scenario, activities, changes }),
      );
    } catch {
      // Penyimpanan lokal tidak tersedia; aplikasi tetap berjalan di memori.
    }
  }, [graph, scenario, activities, changes]);

  const notify = (message: string, tone: Toast['tone'] = 'success') => {
    setToasts((current) => [...current, { id: makeId('T'), message, tone }]);
  };

  const dismissToast = (id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const log = (meta: CommitMeta) => {
    const entry: ActivityEntry = {
      id: makeId('A'),
      timestamp: Date.now(),
      type: meta.activityType,
      title: meta.title,
      detail: meta.detail,
      vertexIds: meta.vertexIds,
      edgeIds: meta.edgeIds,
      before: meta.before,
      after: meta.after,
    };
    setActivities((current) => [entry, ...current].slice(0, 250));
  };

  const commitGraph = (nextGraph: GraphData, meta: CommitMeta) => {
    setUndoStack((current) => [...current.slice(-19), { graph, scenario }]);
    const change = createStructureChange(graph, nextGraph, {
      operation: meta.operation,
      entity: meta.entity,
      highlightIds: meta.highlightIds,
    });
    setChanges((current) => [change, ...current].slice(0, 40));
    setGraph(nextGraph);
    log({ ...meta, before: change.adjacencyBefore, after: change.adjacencyAfter });
    notify(`${meta.title} berhasil`, 'success');
  };

  const commitScenario = (
    nextScenario: RainScenario,
    meta: CommitMeta,
    activeBefore: GraphData,
    activeAfter: GraphData,
  ) => {
    setUndoStack((current) => [...current.slice(-19), { graph, scenario }]);
    const change = createStructureChange(activeBefore, activeAfter, {
      operation: meta.operation,
      entity: meta.entity,
      highlightIds: meta.highlightIds,
    });
    setChanges((current) => [change, ...current].slice(0, 40));
    setScenario(nextScenario);
    log({ ...meta, before: change.adjacencyBefore, after: change.adjacencyAfter });
    notify(meta.title, meta.activityType === 'rain_off' ? 'info' : 'success');
  };

  const selectVertex = (id: string | null) => {
    setSelectedVertexId(id);
    if (id) setSelectedEdgeId(null);
  };

  const selectEdge = (id: string | null) => {
    setSelectedEdgeId(id);
    if (id) setSelectedVertexId(null);
  };

  const addVertex = (input: Omit<Vertex, 'id'> & { id?: string }) => {
    const id = input.id?.trim() || nextVertexId(graph);
    const result = addVertexToGraph(graph, { ...input, id });
    if (!result.ok) {
      notify(result.error ?? 'Gagal menambah simpul.', 'error');
      return result;
    }
    commitGraph(result.graph, {
      operation: 'Tambah Vertex',
      entity: `${id}: ${input.name}`,
      activityType: 'vertex_add',
      title: 'Simpul ditambahkan',
      detail: `${id}: ${input.name}`,
      vertexIds: [id],
      edgeIds: [],
      highlightIds: [id],
    });
    setSelectedVertexId(id);
    setSelectedEdgeId(null);
    return result;
  };

  const removeVertex = (id: string) => {
    const result = removeVertexFromGraph(graph, id);
    if (!result.ok) {
      notify(result.error ?? 'Gagal menghapus simpul.', 'error');
      return result;
    }
    const name = graph.vertices.find((vertex) => vertex.id === id)?.name ?? id;
    const removed = result.value ?? [];
    commitGraph(result.graph, {
      operation: 'Hapus Vertex',
      entity: `${id}: ${name}`,
      activityType: 'vertex_remove',
      title: 'Simpul dihapus',
      detail: `${id}: ${name}; ${removed.length} edge terkait ikut dihapus (${removed.join(', ') || 'tidak ada'}).`,
      vertexIds: [id],
      edgeIds: removed,
      highlightIds: [],
    });
    setSelectedVertexId(null);
    return result;
  };

  const updateVertex = (id: string, patch: Partial<Vertex>) => {
    const result = updateVertexInGraph(graph, id, patch);
    if (!result.ok) {
      notify(result.error ?? 'Gagal memperbarui simpul.', 'error');
      return result;
    }
    const name = result.value?.name ?? id;
    commitGraph(result.graph, {
      operation: 'Ubah Vertex',
      entity: `${id}: ${name}`,
      activityType: 'vertex_update',
      title: 'Data simpul diperbarui',
      detail: `${id}: ${name}`,
      vertexIds: [id],
      edgeIds: [],
      highlightIds: [id],
    });
    return result;
  };

  const moveVertex = (id: string, position: { x: number; y: number }) => {
    setGraph((current) => ({
      ...current,
      vertices: current.vertices.map((vertex) =>
        vertex.id === id ? { ...vertex, position } : vertex,
      ),
    }));
  };

  const addEdge = (input: Omit<Edge, 'id'> & { id?: string }) => {
    const id = input.id?.trim() || nextEdgeId(graph);
    const result = addEdgeToGraph(graph, { ...input, id });
    if (!result.ok) {
      notify(result.error ?? 'Gagal menambah edge.', 'error');
      return result;
    }
    const created = result.value ?? [];
    commitGraph(result.graph, {
      operation: 'Tambah Edge',
      entity: `${input.fromVertexId} → ${input.toVertexId} (${input.connectionType})`,
      activityType: 'edge_add',
      title: 'Edge ditambahkan',
      detail: `${created.map((edge) => edge.id).join(', ')}: ${input.fromVertexId} → ${input.toVertexId}${input.isBidirectional ? ' ↔' : ''}`,
      vertexIds: [input.fromVertexId, input.toVertexId],
      edgeIds: created.map((edge) => edge.id),
      highlightIds: [input.fromVertexId, input.toVertexId],
    });
    setSelectedEdgeId(created[0]?.id ?? null);
    setSelectedVertexId(null);
    return result;
  };

  const removeEdge = (id: string) => {
    const result = removeEdgeFromGraph(graph, id);
    if (!result.ok) {
      notify(result.error ?? 'Gagal menghapus edge.', 'error');
      return result;
    }
    const edge = result.value;
    commitGraph(result.graph, {
      operation: 'Hapus Edge',
      entity: `${edge?.fromVertexId} → ${edge?.toVertexId}`,
      activityType: 'edge_remove',
      title: 'Edge dihapus',
      detail: `${id}: ${edge?.fromVertexId} → ${edge?.toVertexId}`,
      vertexIds: edge ? [edge.fromVertexId, edge.toVertexId] : [],
      edgeIds: [id],
      highlightIds: [],
    });
    setSelectedEdgeId(null);
    return result;
  };

  const setEdgeStatus = (id: string, status: Edge['status']) => {
    const current = graph.edges.find((edge) => edge.id === id);
    if (!current || current.status === status) return;
    const nextGraph: GraphData = {
      ...graph,
      edges: graph.edges.map((edge) =>
        edge.id === id
          ? {
              ...edge,
              status,
              disruptionReason:
                status === 'disrupted'
                  ? edge.disruptionReason ?? 'Ditandai terganggu melalui Graph Editor (simulasi).'
                  : undefined,
            }
          : edge,
      ),
    };
    commitGraph(nextGraph, {
      operation: status === 'disrupted' ? 'Edge ditandai terganggu' : 'Edge dipulihkan',
      entity: `${id}: ${current.fromVertexId} → ${current.toVertexId}`,
      activityType: status === 'disrupted' ? 'edge_disrupt' : 'edge_restore',
      title: status === 'disrupted' ? 'Edge ditandai terganggu' : 'Edge dipulihkan',
      detail: `${id}: ${current.fromVertexId} → ${current.toVertexId} (status dasar: ${status}).`,
      vertexIds: [current.fromVertexId, current.toVertexId],
      edgeIds: [id],
      highlightIds: [current.fromVertexId, current.toVertexId],
    });
  };

  const toggleRain = () => {
    const enabled = !scenario.enabled;
    const next: RainScenario = {
      ...scenario,
      enabled,
      disruptedEdgeIds: enabled ? scenario.disruptedEdgeIds : [],
      scenarioName: enabled ? scenario.scenarioName : undefined,
    };
    commitScenario(
      next,
      {
        operation: enabled ? 'Mode Hujan aktif' : 'Mode Hujan nonaktif',
        entity: enabled ? 'Simulasi hujan' : 'Kondisi dasar',
        activityType: enabled ? 'rain_on' : 'rain_off',
        title: enabled ? 'Mode Hujan dinyalakan' : 'Mode Hujan dimatikan',
        detail: enabled
          ? 'Simulasi: bukan status genangan real-time.'
          : 'Graph aktif kembali menggunakan seluruh edge dasar.',
        vertexIds: [],
        edgeIds: scenario.disruptedEdgeIds,
        highlightIds: [],
      },
      getActiveGraph(graph, scenario),
      getActiveGraph(graph, next),
    );
  };

  const applyPreset = (presetId: string) => {
    const preset = getRainPreset(presetId);
    if (!preset) {
      notify('Skenario tidak ditemukan.', 'error');
      return;
    }
    const targets = preset.targets(graph);
    const next: RainScenario = {
      enabled: true,
      disruptedEdgeIds: targets,
      scenarioName: preset.name,
    };
    commitScenario(
      next,
      {
        operation: 'Terapkan skenario',
        entity: preset.name,
        activityType: 'scenario_apply',
        title: `Skenario diterapkan: ${preset.name}`,
        detail: `${targets.length} edge terganggu dalam simulasi. ${preset.description}`,
        vertexIds: [],
        edgeIds: targets,
        highlightIds: targets,
      },
      getActiveGraph(graph, scenario),
      getActiveGraph(graph, next),
    );
  };

  const resetScenario = () => {
    const next: RainScenario = {
      enabled: false,
      disruptedEdgeIds: [],
      scenarioName: undefined,
    };
    commitScenario(
      next,
      {
        operation: 'Reset skenario',
        entity: 'Kondisi dasar',
        activityType: 'scenario_reset',
        title: 'Skenario direset',
        detail: 'Mode Hujan dimatikan dan overlay gangguan dihapus; Vertex dan Edge tidak berubah.',
        vertexIds: [],
        edgeIds: scenario.disruptedEdgeIds,
        highlightIds: [],
      },
      getActiveGraph(graph, scenario),
      getActiveGraph(graph, next),
    );
  };

  const resetGraph = () => {
    const fresh = createSeedGraph();
    const freshScenario: RainScenario = {
      enabled: false,
      disruptedEdgeIds: [],
      scenarioName: undefined,
    };
    commitGraph(fresh, {
      operation: 'Reset Graph',
      entity: 'Data contoh awal',
      activityType: 'seed_load',
      title: 'Graph dikembalikan ke data contoh',
      detail: 'Seluruh perubahan pengguna pada Vertex dan Edge diganti dengan data contoh.',
      vertexIds: fresh.vertices.map((vertex) => vertex.id),
      edgeIds: fresh.edges.map((edge) => edge.id),
      highlightIds: [],
    });
    setScenario(freshScenario);
    setSelectedVertexId('V5');
    setSelectedEdgeId(null);
    setHighlightPath([]);
  };

  const loadSeed = () => {
    const fresh = createSeedGraph();
    commitGraph(fresh, {
      operation: 'Muat data contoh',
      entity: 'Data contoh awal',
      activityType: 'seed_load',
      title: 'Data contoh dimuat',
      detail: `${fresh.vertices.length} Vertex dan ${fresh.edges.length} Edge dimuat dari data contoh.`,
      vertexIds: [],
      edgeIds: [],
      highlightIds: [],
    });
    setSelectedVertexId('V5');
  };

  const undo = () => {
    const previous = undoStack[undoStack.length - 1];
    if (!previous) {
      notify('Tidak ada operasi untuk dibatalkan.', 'info');
      return;
    }
    setUndoStack((current) => current.slice(0, -1));
    const change = createStructureChange(graph, previous.graph, {
      operation: 'Undo',
      entity: 'Operasi sebelumnya',
      highlightIds: [],
    });
    setChanges((current) => [change, ...current].slice(0, 40));
    setGraph(previous.graph);
    setScenario(previous.scenario);
    log({
      operation: 'Undo',
      entity: 'Operasi sebelumnya',
      activityType: 'undo',
      title: 'Operasi terakhir dibatalkan',
      detail: 'Graph dan skenario dikembalikan ke kondisi sebelum operasi terakhir.',
      vertexIds: [],
      edgeIds: [],
      highlightIds: [],
      beforeGraph: graph,
    });
    notify('Operasi terakhir dibatalkan', 'info');
  };

  const activeGraph = useMemo(
    () => getActiveGraph(graph, scenario),
    [graph, scenario],
  );
  const stats = useMemo(() => computeStats(graph, scenario), [graph, scenario]);

  const value: AppContextValue = {
    graph,
    activeGraph,
    scenario,
    activities,
    changes,
    stats,
    toasts,
    selectedVertexId,
    selectedEdgeId,
    highlightPath,
    canUndo: undoStack.length > 0,
    addVertex,
    removeVertex,
    updateVertex,
    moveVertex,
    addEdge,
    removeEdge,
    setEdgeStatus,
    toggleRain,
    applyPreset,
    resetScenario,
    resetGraph,
    loadSeed,
    undo,
    notify,
    dismissToast,
    selectVertex,
    selectEdge,
    setHighlightPath,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp harus dipakai di dalam AppProvider.');
  return context;
}
