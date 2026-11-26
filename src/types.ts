export type VertexCategory =
  | 'bus_stop'
  | 'campus'
  | 'transfer'
  | 'pedestrian_access'
  | 'landmark';

export type VerificationStatus = 'verified' | 'needs_verification' | 'simulated';

export type ShelterStatus = 'yes' | 'no' | 'unknown';

export type ConnectionType = 'bus_1e' | 'pedestrian_access' | 'transfer' | 'simulated';

export type EdgeStatus = 'active' | 'disrupted';

export interface Vertex {
  id: string;
  name: string;
  category: VertexCategory;
  route?: string;
  shelterStatus: ShelterStatus;
  verificationStatus: VerificationStatus;
  notes?: string;
  position: { x: number; y: number };
}

export interface Edge {
  id: string;
  fromVertexId: string;
  toVertexId: string;
  connectionType: ConnectionType;
  isBidirectional: boolean;
  status: EdgeStatus;
  verificationStatus: VerificationStatus;
  notes?: string;
  disruptionReason?: string;
}

export interface GraphData {
  vertices: Vertex[];
  edges: Edge[];
}

export interface RainScenario {
  enabled: boolean;
  disruptedEdgeIds: string[];
  scenarioName?: string;
}

export type ActivityType =
  | 'vertex_add'
  | 'vertex_remove'
  | 'vertex_update'
  | 'vertex_move'
  | 'edge_add'
  | 'edge_remove'
  | 'edge_disrupt'
  | 'edge_restore'
  | 'rain_on'
  | 'rain_off'
  | 'scenario_apply'
  | 'scenario_reset'
  | 'seed_load'
  | 'undo';

export interface ActivityEntry {
  id: string;
  timestamp: number;
  type: ActivityType;
  title: string;
  detail: string;
  vertexIds: string[];
  edgeIds: string[];
  before?: string;
  after?: string;
}

export type ActivityFilter = 'all' | 'vertex' | 'edge' | 'rain' | 'scenario';

export interface StructureChange {
  id: string;
  timestamp: number;
  operation: string;
  entity: string;
  adjacencyBefore: string;
  adjacencyAfter: string;
  matrixChanges: string[];
  degreeBefore: string;
  degreeAfter: string;
  highlightIds: string[];
}

export interface OperationResult<T = unknown> {
  ok: boolean;
  graph: GraphData;
  error?: string;
  value?: T;
}

export interface AdjacencyEntry {
  vertexId: string;
  neighbors: Array<{
    vertexId: string;
    edgeId: string;
    connectionType: ConnectionType;
    status: EdgeStatus;
  }>;
}

export interface DegreeInfo {
  inDegree: number;
  outDegree: number;
  totalDegree: number;
}

export interface BfsResult {
  status: 'found' | 'not_found' | 'invalid_start';
  shelterId?: string;
  shelterName?: string;
  path: string[];
  edgeCount: number;
}
