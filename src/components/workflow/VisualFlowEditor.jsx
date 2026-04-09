import React, { useState, useEffect, useRef, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Plus, Trash2, Edit2, MessageSquare, HelpCircle, 
  CheckCircle2, Info, Zap, StopCircle, Play, X, 
  ZoomIn, ZoomOut, Maximize2, Phone, GitBranch, 
  Send, Variable, Move, Settings
} from 'lucide-react';
import { toast } from 'sonner';

const NODE_TYPES = [
  { value: 'GREETING', label: 'Greeting', icon: Play, color: '#10b981', bgColor: '#d1fae5' },
  { value: 'CONVERSATION', label: 'Conversation', icon: MessageSquare, color: '#8b5cf6', bgColor: '#ede9fe' },
  { value: 'QUESTION', label: 'Question', icon: HelpCircle, color: '#3b82f6', bgColor: '#dbeafe' },
  { value: 'CONFIRMATION', label: 'Confirmation', icon: CheckCircle2, color: '#f59e0b', bgColor: '#fef3c7' },
  { value: 'INFO', label: 'Information', icon: Info, color: '#6366f1', bgColor: '#e0e7ff' },
  { value: 'ACTION', label: 'Function', icon: Zap, color: '#ec4899', bgColor: '#fce7f3' },
  { value: 'TRANSFER', label: 'Call Transfer', icon: Phone, color: '#14b8a6', bgColor: '#ccfbf1' },
  { value: 'LOGIC', label: 'Logic Split', icon: GitBranch, color: '#f97316', bgColor: '#ffedd5' },
  { value: 'SMS', label: 'SMS', icon: Send, color: '#06b6d4', bgColor: '#cffafe' },
  { value: 'VARIABLE', label: 'Extract Variable', icon: Variable, color: '#84cc16', bgColor: '#ecfccb' },
  { value: 'END', label: 'Ending', icon: StopCircle, color: '#ef4444', bgColor: '#fee2e2' },
];

const CONDITION_TYPES = [
  { value: 'CONFIRM', label: 'If confirmed' },
  { value: 'DECLINE', label: 'If declined' },
  { value: 'MISMATCH', label: 'If mismatch' },
  { value: 'OTHER', label: 'Other' },
  { value: 'DEFAULT', label: 'Default' },
];

// Node component rendered on canvas
function FlowNode({ node, isStart, isSelected, onSelect, onStartConnect, onDelete, scale }) {
  const nodeType = NODE_TYPES.find(t => t.value === node.type) || NODE_TYPES[0];
  const Icon = nodeType.icon;
  
  const handleMouseDown = (e) => {
    if (e.target.closest('.node-handle')) return;
    onSelect(node, e);
  };

  return (
    <div
      className={`absolute cursor-move select-none transition-shadow ${isSelected ? 'z-20' : 'z-10'}`}
      style={{
        left: node.position_x,
        top: node.position_y,
        transform: `scale(${1/scale})`,
        transformOrigin: 'top left'
      }}
      onMouseDown={handleMouseDown}
    >
      <div 
        className={`relative rounded-xl shadow-lg border-2 min-w-[220px] max-w-[280px] ${isSelected ? 'ring-2 ring-violet-500 ring-offset-2' : ''}`}
        style={{ 
          backgroundColor: nodeType.bgColor,
          borderColor: nodeType.color
        }}
      >
        {/* Start badge */}
        {isStart && (
          <div className="absolute -top-3 left-3 bg-emerald-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
            Start
          </div>
        )}
        
        {/* Input handle */}
        <div 
          className="node-handle absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white cursor-crosshair hover:scale-125 transition-transform"
          style={{ backgroundColor: nodeType.color }}
          title="Connect from another node"
        />
        
        {/* Header */}
        <div 
          className="px-3 py-2 rounded-t-lg flex items-center gap-2"
          style={{ backgroundColor: nodeType.color }}
        >
          <Icon className="w-4 h-4 text-white" />
          <span className="text-white text-sm font-semibold truncate flex-1">{nodeType.label}</span>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(node); }}
            className="text-white/70 hover:text-white p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-3 bg-white/80 rounded-b-lg">
          <p className="font-medium text-sm text-slate-800 truncate">{node.title}</p>
          {node.message && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{node.message}</p>
          )}
          {node.variables_to_collect?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {node.variables_to_collect.slice(0, 3).map((v, i) => (
                <span key={i} className="text-xs bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded">
                  {v}
                </span>
              ))}
              {node.variables_to_collect.length > 3 && (
                <span className="text-xs text-slate-400">+{node.variables_to_collect.length - 3}</span>
              )}
            </div>
          )}
        </div>
        
        {/* Output handle */}
        <div 
          className="node-handle absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white cursor-crosshair hover:scale-125 transition-transform"
          style={{ backgroundColor: nodeType.color }}
          onMouseDown={(e) => { e.stopPropagation(); onStartConnect(node, e); }}
          title="Drag to connect"
        />
      </div>
    </div>
  );
}

// Sidebar with node types
function NodePalette({ onAddNode }) {
  return (
    <div className="w-48 bg-white border-r border-slate-200 p-3 flex flex-col gap-1 overflow-y-auto">
      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-2">Nodes</div>
      {NODE_TYPES.map((type) => {
        const Icon = type.icon;
        return (
          <button
            key={type.value}
            onClick={() => onAddNode(type.value)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-left"
          >
            <div 
              className="w-6 h-6 rounded flex items-center justify-center"
              style={{ backgroundColor: type.bgColor }}
            >
              <Icon className="w-3.5 h-3.5" style={{ color: type.color }} />
            </div>
            <span className="text-sm text-slate-700">{type.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// Connection line component
function ConnectionLine({ fromNode, toNode, label, isTemp, mousePos, nodes }) {
  if (!fromNode) return null;
  
  const from = nodes?.find(n => n.id === fromNode) || fromNode;
  const to = toNode ? (nodes?.find(n => n.id === toNode) || toNode) : null;
  
  const fromX = (from.position_x || 0) + 280; // right edge
  const fromY = (from.position_y || 0) + 50; // middle
  const toX = to ? to.position_x : (mousePos?.x || fromX + 100);
  const toY = to ? (to.position_y || 0) + 50 : (mousePos?.y || fromY);
  
  // Calculate control points for curved line
  const midX = (fromX + toX) / 2;
  const cp1X = fromX + Math.min(80, Math.abs(toX - fromX) / 3);
  const cp2X = toX - Math.min(80, Math.abs(toX - fromX) / 3);
  
  const pathD = `M ${fromX} ${fromY} C ${cp1X} ${fromY}, ${cp2X} ${toY}, ${toX} ${toY}`;
  
  return (
    <g>
      <path
        d={pathD}
        fill="none"
        stroke={isTemp ? '#8b5cf6' : '#94a3b8'}
        strokeWidth={isTemp ? 2 : 2}
        strokeDasharray={isTemp ? '5,5' : 'none'}
        markerEnd={isTemp ? '' : 'url(#arrowhead)'}
      />
      {label && !isTemp && (
        <text
          x={midX}
          y={(fromY + toY) / 2 - 8}
          textAnchor="middle"
          className="text-xs fill-slate-500"
          style={{ fontSize: '10px' }}
        >
          {label}
        </text>
      )}
    </g>
  );
}

export default function VisualFlowEditor({ agentId, startNodeId, onStartNodeChange }) {
  const [nodes, setNodes] = useState([]);
  const [transitions, setTransitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState(null);
  const [showNodeModal, setShowNodeModal] = useState(false);
  const [showTransitionModal, setShowTransitionModal] = useState(false);
  const [editingNode, setEditingNode] = useState(null);
  const [editingTransition, setEditingTransition] = useState(null);
  
  // Canvas state
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  
  // Dragging state
  const [draggingNode, setDraggingNode] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // Connection state
  const [connectingFrom, setConnectingFrom] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  
  const canvasRef = useRef(null);
  const svgRef = useRef(null);

  useEffect(() => {
    if (agentId) loadWorkflowData();
  }, [agentId]);

  const loadWorkflowData = async () => {
    setLoading(true);
    try {
      const [nodesData, transitionsData] = await Promise.all([
        base44.entities.WorkflowNode.filter({ agent_id: agentId }),
        base44.entities.WorkflowTransition.filter({ agent_id: agentId })
      ]);
      setNodes(nodesData);
      setTransitions(transitionsData);
    } catch (error) {
      console.error('Failed to load workflow:', error);
      toast.error('Failed to load workflow');
    } finally {
      setLoading(false);
    }
  };

  const getCanvasCoords = (clientX, clientY) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - offset.x) / scale,
      y: (clientY - rect.top - offset.y) / scale
    };
  };

  // Handle adding new node
  const handleAddNode = async (type) => {
    const newNode = {
      agent_id: agentId,
      type,
      title: `New ${NODE_TYPES.find(t => t.value === type)?.label || 'Node'}`,
      message: '',
      variables_to_collect: [],
      position_x: 300 + Math.random() * 100,
      position_y: 200 + Math.random() * 100
    };
    
    try {
      const created = await base44.entities.WorkflowNode.create(newNode);
      setNodes([...nodes, created]);
      if (nodes.length === 0) onStartNodeChange(created.id);
      toast.success('Node added');
    } catch (error) {
      toast.error('Failed to add node');
    }
  };

  // Handle node selection and dragging
  const handleNodeSelect = (node, e) => {
    setSelectedNode(node);
    setDraggingNode(node);
    const coords = getCanvasCoords(e.clientX, e.clientY);
    setDragOffset({
      x: coords.x - node.position_x,
      y: coords.y - node.position_y
    });
  };

  // Handle starting a connection
  const handleStartConnect = (node, e) => {
    e.stopPropagation();
    setConnectingFrom(node);
    const coords = getCanvasCoords(e.clientX, e.clientY);
    setMousePos(coords);
  };

  // Handle canvas mouse move
  const handleCanvasMouseMove = (e) => {
    const coords = getCanvasCoords(e.clientX, e.clientY);
    
    if (draggingNode) {
      const newX = coords.x - dragOffset.x;
      const newY = coords.y - dragOffset.y;
      setNodes(nodes.map(n => 
        n.id === draggingNode.id ? { ...n, position_x: newX, position_y: newY } : n
      ));
    }
    
    if (connectingFrom) {
      setMousePos(coords);
    }
    
    if (isPanning) {
      setOffset({
        x: offset.x + (e.clientX - panStart.x),
        y: offset.y + (e.clientY - panStart.y)
      });
      setPanStart({ x: e.clientX, y: e.clientY });
    }
  };

  // Handle canvas mouse up
  const handleCanvasMouseUp = async (e) => {
    if (draggingNode) {
      // Save position
      try {
        await base44.entities.WorkflowNode.update(draggingNode.id, {
          position_x: nodes.find(n => n.id === draggingNode.id)?.position_x || 0,
          position_y: nodes.find(n => n.id === draggingNode.id)?.position_y || 0
        });
      } catch (error) {
        console.error('Failed to save position:', error);
      }
      setDraggingNode(null);
    }
    
    if (connectingFrom) {
      // Check if we're over a node
      const targetNode = nodes.find(n => {
        if (n.id === connectingFrom.id) return false;
        const coords = getCanvasCoords(e.clientX, e.clientY);
        return coords.x >= n.position_x && coords.x <= n.position_x + 280 &&
               coords.y >= n.position_y && coords.y <= n.position_y + 100;
      });
      
      if (targetNode) {
        // Create transition
        setEditingTransition({
          source_node_id: connectingFrom.id,
          target_node_id: targetNode.id
        });
        setShowTransitionModal(true);
      }
      setConnectingFrom(null);
    }
    
    setIsPanning(false);
  };

  // Handle canvas click for panning
  const handleCanvasMouseDown = (e) => {
    if (e.target === canvasRef.current || e.target === svgRef.current) {
      setSelectedNode(null);
      if (e.button === 0 && e.shiftKey) {
        setIsPanning(true);
        setPanStart({ x: e.clientX, y: e.clientY });
      }
    }
  };

  // Handle zoom
  const handleZoom = (delta) => {
    setScale(Math.min(2, Math.max(0.25, scale + delta)));
  };

  const handleFitView = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  // Delete node
  const handleDeleteNode = async (node) => {
    if (!confirm(`Delete "${node.title}"?`)) return;
    try {
      // Delete connected transitions
      const connected = transitions.filter(t => 
        t.source_node_id === node.id || t.target_node_id === node.id
      );
      for (const t of connected) {
        await base44.entities.WorkflowTransition.delete(t.id);
      }
      await base44.entities.WorkflowNode.delete(node.id);
      setNodes(nodes.filter(n => n.id !== node.id));
      setTransitions(transitions.filter(t => 
        t.source_node_id !== node.id && t.target_node_id !== node.id
      ));
      if (startNodeId === node.id) onStartNodeChange(null);
      setSelectedNode(null);
      toast.success('Node deleted');
    } catch (error) {
      toast.error('Failed to delete node');
    }
  };

  // Save node
  const handleSaveNode = async (nodeData) => {
    try {
      if (editingNode?.id) {
        await base44.entities.WorkflowNode.update(editingNode.id, nodeData);
        setNodes(nodes.map(n => n.id === editingNode.id ? { ...n, ...nodeData } : n));
      }
      setShowNodeModal(false);
      setEditingNode(null);
      toast.success('Node saved');
    } catch (error) {
      toast.error('Failed to save node');
    }
  };

  // Save transition
  const handleSaveTransition = async (transitionData) => {
    try {
      const newTransition = await base44.entities.WorkflowTransition.create({
        ...transitionData,
        agent_id: agentId
      });
      setTransitions([...transitions, newTransition]);
      setShowTransitionModal(false);
      setEditingTransition(null);
      toast.success('Connection created');
    } catch (error) {
      toast.error('Failed to create connection');
    }
  };

  // Delete transition
  const handleDeleteTransition = async (transition) => {
    try {
      await base44.entities.WorkflowTransition.delete(transition.id);
      setTransitions(transitions.filter(t => t.id !== transition.id));
      toast.success('Connection removed');
    } catch (error) {
      toast.error('Failed to remove connection');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[600px] bg-slate-50 rounded-xl">
        <div className="animate-spin w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="flex h-[600px] bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
      {/* Node Palette */}
      <NodePalette onAddNode={handleAddNode} />
      
      {/* Canvas Area */}
      <div className="flex-1 relative overflow-hidden">
        {/* Toolbar */}
        <div className="absolute top-3 left-3 z-30 flex items-center gap-2 bg-white rounded-lg shadow-md p-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleZoom(0.1)}>
            <ZoomIn className="w-4 h-4" />
          </Button>
          <span className="text-xs text-slate-500 w-12 text-center">{Math.round(scale * 100)}%</span>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleZoom(-0.1)}>
            <ZoomOut className="w-4 h-4" />
          </Button>
          <div className="w-px h-5 bg-slate-200" />
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleFitView}>
            <Maximize2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Start Node Selector */}
        {nodes.length > 0 && (
          <div className="absolute top-3 right-3 z-30 bg-white rounded-lg shadow-md p-2 flex items-center gap-2">
            <span className="text-xs text-slate-500">Start:</span>
            <Select value={startNodeId || ''} onValueChange={onStartNodeChange}>
              <SelectTrigger className="h-7 text-xs w-36">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                {nodes.map(n => (
                  <SelectItem key={n.id} value={n.id} className="text-xs">
                    {n.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Help text */}
        <div className="absolute bottom-3 left-3 z-30 text-xs text-slate-400">
          Shift + drag to pan • Scroll to zoom • Drag handles to connect
        </div>

        {/* Canvas */}
        <div
          ref={canvasRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          style={{
            backgroundImage: 'radial-gradient(circle, #e2e8f0 1px, transparent 1px)',
            backgroundSize: `${20 * scale}px ${20 * scale}px`,
            backgroundPosition: `${offset.x}px ${offset.y}px`
          }}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
          onWheel={(e) => handleZoom(e.deltaY > 0 ? -0.05 : 0.05)}
        >
          {/* SVG for connections */}
          <svg
            ref={svgRef}
            className="absolute inset-0 pointer-events-none"
            style={{
              width: '100%',
              height: '100%',
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
              transformOrigin: '0 0'
            }}
          >
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
              </marker>
            </defs>
            
            {/* Existing connections */}
            {transitions.map((t) => (
              <ConnectionLine
                key={t.id}
                fromNode={t.source_node_id}
                toNode={t.target_node_id}
                label={t.condition_label || CONDITION_TYPES.find(c => c.value === t.condition_type)?.label}
                nodes={nodes}
              />
            ))}
            
            {/* Temporary connection while dragging */}
            {connectingFrom && (
              <ConnectionLine
                fromNode={connectingFrom}
                toNode={null}
                mousePos={mousePos}
                isTemp={true}
                nodes={nodes}
              />
            )}
          </svg>

          {/* Nodes container */}
          <div
            className="absolute inset-0"
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
              transformOrigin: '0 0'
            }}
          >
            {nodes.map((node) => (
              <FlowNode
                key={node.id}
                node={node}
                isStart={startNodeId === node.id}
                isSelected={selectedNode?.id === node.id}
                onSelect={handleNodeSelect}
                onStartConnect={handleStartConnect}
                onDelete={handleDeleteNode}
                scale={scale}
              />
            ))}
          </div>
        </div>

        {/* Empty state */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <p className="text-slate-500 mb-1">No nodes yet</p>
              <p className="text-sm text-slate-400">Click a node type on the left to add</p>
            </div>
          </div>
        )}
      </div>

      {/* Properties Panel */}
      {selectedNode && (
        <div className="w-64 bg-white border-l border-slate-200 p-4 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">Properties</h3>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setSelectedNode(null)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label className="text-xs">Title</Label>
              <Input 
                value={selectedNode.title} 
                onChange={(e) => {
                  const newTitle = e.target.value;
                  setNodes(nodes.map(n => n.id === selectedNode.id ? {...n, title: newTitle} : n));
                  setSelectedNode({...selectedNode, title: newTitle});
                }}
                className="h-8 text-sm mt-1"
              />
            </div>
            
            <div>
              <Label className="text-xs">Message</Label>
              <Textarea 
                value={selectedNode.message || ''} 
                onChange={(e) => {
                  const newMsg = e.target.value;
                  setNodes(nodes.map(n => n.id === selectedNode.id ? {...n, message: newMsg} : n));
                  setSelectedNode({...selectedNode, message: newMsg});
                }}
                rows={4}
                className="text-sm mt-1"
              />
            </div>

            {/* Outgoing transitions */}
            <div>
              <Label className="text-xs">Transitions from this node</Label>
              <div className="space-y-2 mt-2">
                {transitions.filter(t => t.source_node_id === selectedNode.id).map((t) => {
                  const targetNode = nodes.find(n => n.id === t.target_node_id);
                  return (
                    <div key={t.id} className="flex items-center justify-between bg-slate-50 rounded p-2 text-xs">
                      <span className="truncate flex-1">→ {targetNode?.title || 'Unknown'}</span>
                      <button 
                        onClick={() => handleDeleteTransition(t)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="pt-4 border-t space-y-2">
              <Button 
                size="sm" 
                className="w-full"
                onClick={async () => {
                  try {
                    await base44.entities.WorkflowNode.update(selectedNode.id, {
                      title: selectedNode.title,
                      message: selectedNode.message
                    });
                    toast.success('Saved');
                  } catch (e) {
                    toast.error('Failed to save');
                  }
                }}
              >
                Save Changes
              </Button>
              <Button 
                variant="outline"
                size="sm" 
                className="w-full"
                onClick={() => { setEditingNode(selectedNode); setShowNodeModal(true); }}
              >
                <Settings className="w-3 h-3 mr-1" />
                Advanced Settings
              </Button>
              {startNodeId !== selectedNode.id && (
                <Button 
                  variant="outline"
                  size="sm" 
                  className="w-full text-emerald-600"
                  onClick={() => onStartNodeChange(selectedNode.id)}
                >
                  <Play className="w-3 h-3 mr-1" />
                  Set as Start Node
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Node Edit Modal */}
      <Dialog open={showNodeModal} onOpenChange={setShowNodeModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Node</DialogTitle>
          </DialogHeader>
          <NodeEditForm
            initialData={editingNode}
            onSave={handleSaveNode}
            onCancel={() => { setShowNodeModal(false); setEditingNode(null); }}
          />
        </DialogContent>
      </Dialog>

      {/* Transition Edit Modal */}
      <Dialog open={showTransitionModal} onOpenChange={setShowTransitionModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Connection</DialogTitle>
          </DialogHeader>
          <TransitionForm
            initialData={editingTransition}
            nodes={nodes}
            onSave={handleSaveTransition}
            onCancel={() => { setShowTransitionModal(false); setEditingTransition(null); }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NodeEditForm({ initialData, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    message: initialData?.message || '',
    variables_to_collect: initialData?.variables_to_collect || [],
    action_type: initialData?.action_type || '',
    action_payload: initialData?.action_payload || {}
  });
  const [newVar, setNewVar] = useState('');

  return (
    <div className="space-y-4 mt-2">
      <div>
        <Label className="text-sm">Title</Label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData({...formData, title: e.target.value})}
          className="mt-1"
        />
      </div>
      
      <div>
        <Label className="text-sm">Message / Instructions</Label>
        <Textarea
          value={formData.message}
          onChange={(e) => setFormData({...formData, message: e.target.value})}
          rows={4}
          className="mt-1"
        />
      </div>
      
      <div>
        <Label className="text-sm">Variables to Collect</Label>
        <div className="flex gap-2 mt-1">
          <Input
            value={newVar}
            onChange={(e) => setNewVar(e.target.value)}
            placeholder="e.g. name, email"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newVar) {
                e.preventDefault();
                setFormData({...formData, variables_to_collect: [...formData.variables_to_collect, newVar]});
                setNewVar('');
              }
            }}
          />
          <Button type="button" variant="outline" onClick={() => {
            if (newVar) {
              setFormData({...formData, variables_to_collect: [...formData.variables_to_collect, newVar]});
              setNewVar('');
            }
          }}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        {formData.variables_to_collect.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {formData.variables_to_collect.map((v, i) => (
              <Badge key={i} variant="secondary" className="gap-1">
                {v}
                <button onClick={() => setFormData({
                  ...formData, 
                  variables_to_collect: formData.variables_to_collect.filter((_, idx) => idx !== i)
                })}>
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>
      
      <div className="flex gap-2 justify-end pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(formData)}>Save</Button>
      </div>
    </div>
  );
}

function TransitionForm({ initialData, nodes, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    source_node_id: initialData?.source_node_id || '',
    target_node_id: initialData?.target_node_id || '',
    condition_label: '',
    condition_type: 'DEFAULT',
    priority: 0
  });

  const sourceNode = nodes.find(n => n.id === formData.source_node_id);
  const targetNode = nodes.find(n => n.id === formData.target_node_id);

  return (
    <div className="space-y-4 mt-2">
      <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg text-sm">
        <span className="font-medium truncate">{sourceNode?.title || 'Unknown'}</span>
        <span className="text-slate-400">→</span>
        <span className="font-medium truncate">{targetNode?.title || 'Unknown'}</span>
      </div>
      
      <div>
        <Label className="text-sm">Condition Type</Label>
        <Select 
          value={formData.condition_type} 
          onValueChange={(v) => setFormData({...formData, condition_type: v})}
        >
          <SelectTrigger className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONDITION_TYPES.map(c => (
              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <Label className="text-sm">Custom Label (optional)</Label>
        <Input
          value={formData.condition_label}
          onChange={(e) => setFormData({...formData, condition_label: e.target.value})}
          placeholder="e.g. If user says yes"
          className="mt-1"
        />
      </div>
      
      <div className="flex gap-2 justify-end pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(formData)}>Create Connection</Button>
      </div>
    </div>
  );
}