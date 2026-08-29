import React, { useState, useEffect, useRef } from 'react';
import { GraphNode, GraphEdge } from '../../types';
import { RiskBadge } from '../common/RiskBadge';
import { ZoomIn, ZoomOut, RotateCcw, AlertTriangle, ShieldCheck } from 'lucide-react';

interface Props {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onSelectNode?: (nodeId: string) => void;
}

export const RingGraphViewer: React.FC<Props> = ({ nodes, edges, onSelectNode }) => {
  const [zoom, setZoom] = useState(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(nodes[0]?.id || null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Compute 2D node coordinates in circular / force-like layout
  const nodePositions = React.useMemo(() => {
    const pos: Record<string, { x: number; y: number }> = {};
    const center = { x: 350, y: 220 };
    const count = nodes.length;
    
    if (count === 0) return pos;

    // Highest risk node in center
    const sorted = [...nodes].sort((a, b) => b.risk_score - a.risk_score);
    const centerNode = sorted[0];
    pos[centerNode.id] = { x: center.x, y: center.y };

    const outerNodes = sorted.slice(1);
    const radius = Math.min(180, 50 + outerNodes.length * 5);

    outerNodes.forEach((node, idx) => {
      const angle = (idx / outerNodes.length) * 2 * Math.PI;
      pos[node.id] = {
        x: center.x + radius * Math.cos(angle),
        y: center.y + radius * Math.sin(angle)
      };
    });

    return pos;
  }, [nodes]);

  const handleNodeClick = (id: string) => {
    setSelectedNodeId(id);
    if (onSelectNode) onSelectNode(id);
  };

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  return (
    <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-4 flex flex-col gap-3 relative">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <span>Abuse Ring Topology Graph</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
              {nodes.length} Nodes • {edges.length} Identity Edges
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Interactive NetworkX sub-graph analysis for payment identity linkages.
          </p>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700/80 rounded-lg p-1">
          <button
            onClick={() => setZoom(z => Math.max(0.6, z - 0.2))}
            className="p-1 hover:bg-slate-800 rounded text-slate-300"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono px-1.5 text-slate-400">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom(z => Math.min(2.0, z + 0.2))}
            className="p-1 hover:bg-slate-800 rounded text-slate-300"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setZoom(1)}
            className="p-1 hover:bg-slate-800 rounded text-slate-300 border-l border-slate-800 ml-1"
            title="Reset Zoom"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div
        ref={canvasRef}
        className="w-full h-[400px] bg-[#0B0F17] rounded-lg border border-slate-800/80 overflow-hidden relative flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
      >
        <svg
          className="w-full h-full"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
          viewBox="0 0 700 440"
        >
          <defs>
            <radialGradient id="highRiskGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Render Edges */}
          {edges.map((edge, idx) => {
            const p1 = nodePositions[edge.source];
            const p2 = nodePositions[edge.target];
            if (!p1 || !p2) return null;

            const isHighlighted =
              selectedNodeId === edge.source || selectedNodeId === edge.target;

            return (
              <g key={`edge-${idx}`}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={isHighlighted ? '#3B82F6' : '#334155'}
                  strokeWidth={isHighlighted ? 2.5 : 1.2}
                  strokeDasharray={edge.relation.includes('IP') ? '4,4' : 'none'}
                  opacity={isHighlighted ? 0.9 : 0.6}
                />
              </g>
            );
          })}

          {/* Render Nodes */}
          {nodes.map((node) => {
            const pos = nodePositions[node.id];
            if (!pos) return null;

            const isSelected = selectedNodeId === node.id;
            const isHigh = node.is_high_risk;
            const radius = isSelected ? 18 : isHigh ? 16 : 13;

            let fillColor = '#10B981'; // LOW
            if (node.risk_level === 'CRITICAL') fillColor = '#EF4444';
            else if (node.risk_level === 'HIGH') fillColor = '#F97316';
            else if (node.risk_level === 'MEDIUM') fillColor = '#EAB308';
            else if (node.risk_level === 'GUARDED') fillColor = '#3B82F6';

            return (
              <g
                key={`node-${node.id}`}
                transform={`translate(${pos.x}, ${pos.y})`}
                onClick={() => handleNodeClick(node.id)}
                className="cursor-pointer group"
              >
                {/* Glow ring for high risk */}
                {isHigh && (
                  <circle
                    r={radius + 10}
                    fill="url(#highRiskGlow)"
                    className="animate-pulse"
                  />
                )}

                {/* Selection ring */}
                {isSelected && (
                  <circle
                    r={radius + 5}
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth={2}
                    strokeDasharray="3,3"
                  />
                )}

                <circle
                  r={radius}
                  fill={fillColor}
                  stroke="#0F1523"
                  strokeWidth={2}
                  className="transition-all hover:scale-110"
                />

                <text
                  y={radius + 14}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize={10}
                  fontFamily="JetBrains Mono, monospace"
                  className="pointer-events-none group-hover:fill-white font-medium"
                >
                  #{node.id.slice(-6)}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Selected Node Details Drawer Overlay */}
        {selectedNode && (
          <div className="absolute bottom-3 left-3 bg-[#111827]/95 backdrop-blur border border-slate-700/80 rounded-lg p-3 w-72 text-xs shadow-xl space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-mono font-bold text-white">TX #{selectedNode.id}</span>
              <RiskBadge level={selectedNode.risk_level} score={selectedNode.risk_score} showScore />
            </div>

            <div className="space-y-1 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-500">Priority:</span>
                <span className="font-mono font-semibold">{selectedNode.priority}</span>
              </div>
              {selectedNode.centrality !== undefined && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Network Centrality:</span>
                  <span className="font-mono">{selectedNode.centrality}</span>
                </div>
              )}
            </div>

            {onSelectNode && (
              <button
                onClick={() => onSelectNode(selectedNode.id)}
                className="w-full mt-2 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-medium text-center transition-all"
              >
                Inspect Full Transaction →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
