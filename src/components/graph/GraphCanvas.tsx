import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';
import type { Edge, GraphData, Vertex } from '../../types';

const NODE_RADIUS = 14;

function truncate(text: string, max = 20): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

interface GraphCanvasProps {
  graph: GraphData;
  disruptedEdgeIds?: string[];
  highlightPath?: string[];
  selectedVertexId?: string | null;
  selectedEdgeId?: string | null;
  onVertexClick?: (id: string) => void;
  onEdgeClick?: (id: string) => void;
  onVertexMove?: (id: string, position: { x: number; y: number }) => void;
  height?: number;
  editable?: boolean;
  showControls?: boolean;
  title?: string;
}

export function GraphCanvas({
  graph,
  disruptedEdgeIds = [],
  highlightPath = [],
  selectedVertexId = null,
  selectedEdgeId = null,
  onVertexClick,
  onEdgeClick,
  onVertexMove,
  height = 380,
  editable = false,
  showControls = true,
  title = 'Visualisasi Graph',
}: GraphCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const panRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const dragRef = useRef<{
    id: string;
    x: number;
    y: number;
    originX: number;
    originY: number;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const bounds = useMemo(() => {
    if (graph.vertices.length === 0) {
      return { minX: 0, minY: 0, width: 800, height: 400 };
    }
    const xs = graph.vertices.map((vertex) => vertex.position.x);
    const ys = graph.vertices.map((vertex) => vertex.position.y);
    const pad = 110;
    const minX = Math.min(...xs) - pad;
    const minY = Math.min(...ys) - pad;
    return {
      minX,
      minY,
      width: Math.max(420, Math.max(...xs) + pad - minX),
      height: Math.max(300, Math.max(...ys) + pad - minY),
    };
  }, [graph.vertices]);

  const viewWidth = bounds.width / zoom;
  const viewHeight = bounds.height / zoom;
  const viewX = bounds.minX + (bounds.width - viewWidth) / 2 + pan.x;
  const viewY = bounds.minY + (bounds.height - viewHeight) / 2 + pan.y;

  const vertexById = useMemo(
    () => new Map(graph.vertices.map((vertex) => [vertex.id, vertex])),
    [graph.vertices],
  );

  const highlightEdges = useMemo(() => {
    const pairs = new Set<string>();
    for (let i = 0; i < highlightPath.length - 1; i += 1) {
      pairs.add(`${highlightPath[i]}>${highlightPath[i + 1]}`);
    }
    return new Set(
      graph.edges
        .filter((edge) => pairs.has(`${edge.fromVertexId}>${edge.toVertexId}`))
        .map((edge) => edge.id),
    );
  }, [graph.edges, highlightPath]);

  const delta = (dxPx: number, dyPx: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    return {
      x: (dxPx / (rect?.width || 1)) * viewWidth,
      y: (dyPx / (rect?.height || 1)) * viewHeight,
    };
  };

  const onBackgroundDown = (event: PointerEvent<SVGRectElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    panRef.current = {
      x: event.clientX,
      y: event.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const onBackgroundMove = (event: PointerEvent<SVGRectElement>) => {
    if (!panRef.current) return;
    const d = delta(event.clientX - panRef.current.x, event.clientY - panRef.current.y);
    setPan({ x: panRef.current.panX - d.x, y: panRef.current.panY - d.y });
  };

  const onNodeDown = (
    event: PointerEvent<SVGGElement>,
    vertex: Vertex,
  ) => {
    event.stopPropagation();
    if (!editable || !onVertexMove) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: vertex.id,
      x: event.clientX,
      y: event.clientY,
      originX: vertex.position.x,
      originY: vertex.position.y,
    };
  };

  const onNodeMove = (event: PointerEvent<SVGGElement>) => {
    const dragging = dragRef.current;
    if (!dragging) return;
    const d = delta(event.clientX - dragging.x, event.clientY - dragging.y);
    onVertexMove?.(
      dragging.id,
      { x: Math.round(dragging.originX + d.x), y: Math.round(dragging.originY + d.y) },
    );
  };

  const edgeGeometry = (edge: Edge) => {
    const from = vertexById.get(edge.fromVertexId);
    const to = vertexById.get(edge.toVertexId);
    if (!from || !to) return null;
    const dx = to.position.x - from.position.x;
    const dy = to.position.y - from.position.y;
    const length = Math.hypot(dx, dy) || 1;
    const unitX = dx / length;
    const unitY = dy / length;
    const trim = NODE_RADIUS + 3;
    return {
      x1: from.position.x + unitX * trim,
      y1: from.position.y + unitY * trim,
      x2: to.position.x - unitX * trim,
      y2: to.position.y - unitY * trim,
      midX: (from.position.x + to.position.x) / 2,
      midY: (from.position.y + to.position.y) / 2,
    };
  };

  const edgeStyle = (edge: Edge) => {
    if (disruptedEdgeIds.includes(edge.id)) {
      return { stroke: 'var(--red)', dashed: true, label: 'Terganggu', marker: 'red' };
    }
    if (edge.status === 'disrupted') {
      return { stroke: 'var(--red)', dashed: true, label: 'Terganggu (dasar)', marker: 'red' };
    }
    if (edge.connectionType === 'pedestrian_access' || edge.connectionType === 'simulated') {
      return { stroke: 'var(--amber)', dashed: true, label: 'Akses pejalan kaki', marker: 'amber' };
    }
    if (edge.connectionType === 'transfer') {
      return { stroke: '#0b6b82', dashed: false, label: 'Transfer', marker: 'purple' };
    }
    return { stroke: '#0e7c93', dashed: false, label: '', marker: 'cyan' };
  };

  const nodeColor = (vertex: Vertex) => {
    switch (vertex.category) {
      case 'campus':
        return 'var(--purple)';
      case 'pedestrian_access':
        return 'var(--amber)';
      case 'transfer':
        return '#4ea9c4';
      case 'landmark':
        return 'var(--text-muted)';
      default:
        return 'var(--cyan-strong)';
    }
  };

  return (
    <div className="graph-frame" style={{ height }}>
      <svg
        ref={svgRef}
        className="graph-svg"
        viewBox={`${viewX} ${viewY} ${viewWidth} ${viewHeight}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={title}
      >
        <defs>
          {[
            ['cyan', 'var(--cyan)'],
            ['amber', 'var(--amber)'],
            ['red', 'var(--red)'],
            ['purple', 'var(--purple)'],
          ].map(([name, color]) => (
            <marker
              key={name}
              id={`arrow-${name}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={color} />
            </marker>
          ))}
        </defs>

        <rect
          x={viewX}
          y={viewY}
          width={viewWidth}
          height={viewHeight}
          fill="transparent"
          onPointerDown={onBackgroundDown}
          onPointerMove={onBackgroundMove}
          onPointerUp={() => {
            panRef.current = null;
          }}
          onPointerCancel={() => {
            panRef.current = null;
          }}
        />

        <g>
          {graph.edges.map((edge) => {
            const geometry = edgeGeometry(edge);
            if (!geometry) return null;
            const style = edgeStyle(edge);
            const isSelected = selectedEdgeId === edge.id;
            const isHighlighted = highlightEdges.has(edge.id);
            const stroke = isSelected
              ? 'var(--amber)'
              : isHighlighted
                ? 'var(--cyan)'
                : style.stroke;
            const width = isSelected || isHighlighted ? 3 : 2;
            return (
              <g key={edge.id}>
                <line
                  x1={geometry.x1}
                  y1={geometry.y1}
                  x2={geometry.x2}
                  y2={geometry.y2}
                  stroke="transparent"
                  strokeWidth={16}
                  style={{ cursor: onEdgeClick ? 'pointer' : 'default' }}
                  onClick={() => onEdgeClick?.(edge.id)}
                >
                  <title>{`${edge.id}: ${edge.fromVertexId} → ${edge.toVertexId}`}</title>
                </line>
                <line
                  x1={geometry.x1}
                  y1={geometry.y1}
                  x2={geometry.x2}
                  y2={geometry.y2}
                  stroke={stroke}
                  strokeWidth={width}
                  strokeDasharray={style.dashed ? '7 5' : undefined}
                  markerEnd={`url(#arrow-${style.marker})`}
                  markerStart={
                    edge.isBidirectional ? `url(#arrow-${style.marker})` : undefined
                  }
                  pointerEvents="none"
                />
                {(style.label || isSelected) && (
                  <text
                    className="graph-edge-label"
                    x={geometry.midX}
                    y={geometry.midY - 8}
                    fill={stroke}
                  >
                    {style.label || edge.id}
                  </text>
                )}
              </g>
            );
          })}

          {graph.vertices.map((vertex) => {
            const isSelected = selectedVertexId === vertex.id;
            const inPath = highlightPath.includes(vertex.id);
            const isDropOff = vertex.name.toLowerCase().includes('one belpark 2');
            return (
              <g
                key={vertex.id}
                onPointerDown={(event) => onNodeDown(event, vertex)}
                onPointerMove={onNodeMove}
                onPointerUp={() => {
                  dragRef.current = null;
                }}
                onPointerCancel={() => {
                  dragRef.current = null;
                }}
                onClick={() => onVertexClick?.(vertex.id)}
                style={{ cursor: onVertexClick ? 'pointer' : 'default' }}
              >
                <title>{`${vertex.id}: ${vertex.name}`}</title>
                {(isSelected || inPath) && (
                  <circle
                    cx={vertex.position.x}
                    cy={vertex.position.y}
                    r={NODE_RADIUS + 6}
                    fill="none"
                    stroke={isSelected ? 'var(--amber)' : 'var(--cyan)'}
                    strokeWidth={2}
                    strokeDasharray={isSelected ? undefined : '4 4'}
                  />
                )}
                <circle
                  cx={vertex.position.x}
                  cy={vertex.position.y}
                  r={NODE_RADIUS}
                  fill={nodeColor(vertex)}
                  stroke={isSelected ? 'var(--amber)' : 'rgba(16,40,50,0.35)'}
                  strokeWidth={isSelected ? 3 : 1}
                />
                <text
                  className="graph-node-label"
                  x={vertex.position.x}
                  y={vertex.position.y + 27}
                >
                  {truncate(vertex.name)}
                </text>
                <text
                  className="graph-node-id"
                  x={vertex.position.x}
                  y={vertex.position.y + 39}
                >
                  {vertex.id}
                </text>
                {isDropOff && (
                  <text
                    className="graph-edge-label"
                    x={vertex.position.x}
                    y={vertex.position.y - 22}
                    fill="var(--amber)"
                    style={{ fontSize: 10, fontWeight: 700 }}
                  >
                    Turun di sini
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {showControls && (
        <div className="graph-controls">
          <button
            type="button"
            onClick={() => setZoom((value) => Math.min(2.5, value + 0.2))}
            aria-label="Perbesar graph"
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            onClick={() => setZoom((value) => Math.max(0.55, value - 0.2))}
            aria-label="Perkecil graph"
          >
            <Minus size={15} />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            aria-label="Fit graph"
            title="Fit graph"
          >
            <Maximize2 size={14} />
          </button>
        </div>
      )}

      {graph.vertices.length === 0 && (
        <div className="empty-state" style={{ position: 'absolute', inset: 0 }}>
          <p>Tambahkan simpul untuk mulai membangun Graph.</p>
        </div>
      )}
    </div>
  );
}
