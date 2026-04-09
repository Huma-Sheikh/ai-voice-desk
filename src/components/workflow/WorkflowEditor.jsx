import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Plus, Trash2, Edit2, ArrowRight, MessageSquare, HelpCircle, 
  CheckCircle2, Info, Zap, StopCircle, Play, X
} from 'lucide-react';
import { toast } from 'sonner';

const NODE_TYPES = [
  { value: 'GREETING', label: 'Greeting', icon: Play, color: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  { value: 'QUESTION', label: 'Question', icon: HelpCircle, color: 'bg-blue-100 text-blue-700 border-blue-300' },
  { value: 'CONFIRMATION', label: 'Confirmation', icon: CheckCircle2, color: 'bg-amber-100 text-amber-700 border-amber-300' },
  { value: 'INFO', label: 'Information', icon: Info, color: 'bg-purple-100 text-purple-700 border-purple-300' },
  { value: 'ACTION', label: 'Action', icon: Zap, color: 'bg-orange-100 text-orange-700 border-orange-300' },
  { value: 'END', label: 'End', icon: StopCircle, color: 'bg-red-100 text-red-700 border-red-300' },
];

const ACTION_TYPES = [
  { value: 'CALL_FUNCTION', label: 'Call Function' },
  { value: 'TRANSFER_CALL', label: 'Transfer Call' },
  { value: 'END_CALL', label: 'End Call' },
  { value: 'SEND_SMS', label: 'Send SMS' },
  { value: 'WEBHOOK', label: 'Webhook' },
];

const CONDITION_TYPES = [
  { value: 'CONFIRM', label: 'If customer confirms' },
  { value: 'DECLINE', label: 'If customer declines' },
  { value: 'MISMATCH', label: 'If information does not match' },
  { value: 'OTHER', label: 'Other condition' },
  { value: 'DEFAULT', label: 'Default (always)' },
];

function NodeCard({ node, isStart, onEdit, onDelete, onAddTransition }) {
  const nodeType = NODE_TYPES.find(t => t.value === node.type) || NODE_TYPES[0];
  const Icon = nodeType.icon;

  return (
    <div className={`relative p-4 rounded-xl border-2 ${nodeType.color} min-w-[250px]`}>
      {isStart && (
        <Badge className="absolute -top-2 -left-2 bg-emerald-500 text-white text-xs">
          Start
        </Badge>
      )}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-white/50 flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{node.title}</p>
          <p className="text-xs opacity-70">{nodeType.label}</p>
          {node.message && (
            <p className="text-xs mt-2 line-clamp-2 opacity-80">{node.message}</p>
          )}
          {node.variables_to_collect?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {node.variables_to_collect.map((v, i) => (
                <span key={i} className="text-xs bg-white/50 px-1.5 py-0.5 rounded">
                  {v}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-current/20">
        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => onEdit(node)}>
          <Edit2 className="w-3 h-3 mr-1" />
          Edit
        </Button>
        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => onAddTransition(node)}>
          <ArrowRight className="w-3 h-3 mr-1" />
          Link
        </Button>
        <Button variant="ghost" size="sm" className="h-7 text-xs text-red-600" onClick={() => onDelete(node)}>
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}

function TransitionCard({ transition, nodes, onEdit, onDelete }) {
  const sourceNode = nodes.find(n => n.id === transition.source_node_id);
  const targetNode = nodes.find(n => n.id === transition.target_node_id);
  const conditionType = CONDITION_TYPES.find(c => c.value === transition.condition_type);

  return (
    <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium truncate">{sourceNode?.title || 'Unknown'}</span>
          <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <span className="font-medium truncate">{targetNode?.title || 'Unknown'}</span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {transition.condition_label || conditionType?.label || 'Default'}
        </p>
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(transition)}>
          <Edit2 className="w-3 h-3" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => onDelete(transition)}>
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}

export default function WorkflowEditor({ agentId, startNodeId, onStartNodeChange }) {
  const [nodes, setNodes] = useState([]);
  const [transitions, setTransitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNodeModal, setShowNodeModal] = useState(false);
  const [showTransitionModal, setShowTransitionModal] = useState(false);
  const [editingNode, setEditingNode] = useState(null);
  const [editingTransition, setEditingTransition] = useState(null);
  const [sourceNodeForTransition, setSourceNodeForTransition] = useState(null);

  useEffect(() => {
    if (agentId) {
      loadWorkflowData();
    }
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
      console.error('Failed to load workflow data:', error);
      toast.error('Failed to load workflow');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNode = async (nodeData) => {
    try {
      if (editingNode?.id) {
        await base44.entities.WorkflowNode.update(editingNode.id, nodeData);
        setNodes(nodes.map(n => n.id === editingNode.id ? { ...n, ...nodeData } : n));
        toast.success('Node updated');
      } else {
        const newNode = await base44.entities.WorkflowNode.create({
          ...nodeData,
          agent_id: agentId
        });
        setNodes([...nodes, newNode]);
        
        // If this is the first node, set it as start node
        if (nodes.length === 0) {
          onStartNodeChange(newNode.id);
        }
        toast.success('Node created');
      }
      setShowNodeModal(false);
      setEditingNode(null);
    } catch (error) {
      console.error('Failed to save node:', error);
      toast.error('Failed to save node');
    }
  };

  const handleDeleteNode = async (node) => {
    if (!confirm(`Delete node "${node.title}"? This will also delete all connected transitions.`)) return;
    
    try {
      // Delete all transitions connected to this node
      const connectedTransitions = transitions.filter(
        t => t.source_node_id === node.id || t.target_node_id === node.id
      );
      for (const t of connectedTransitions) {
        await base44.entities.WorkflowTransition.delete(t.id);
      }
      
      await base44.entities.WorkflowNode.delete(node.id);
      setNodes(nodes.filter(n => n.id !== node.id));
      setTransitions(transitions.filter(t => 
        t.source_node_id !== node.id && t.target_node_id !== node.id
      ));
      
      // If this was the start node, clear it
      if (startNodeId === node.id) {
        onStartNodeChange(null);
      }
      toast.success('Node deleted');
    } catch (error) {
      console.error('Failed to delete node:', error);
      toast.error('Failed to delete node');
    }
  };

  const handleSaveTransition = async (transitionData) => {
    try {
      if (editingTransition?.id) {
        await base44.entities.WorkflowTransition.update(editingTransition.id, transitionData);
        setTransitions(transitions.map(t => 
          t.id === editingTransition.id ? { ...t, ...transitionData } : t
        ));
        toast.success('Transition updated');
      } else {
        const newTransition = await base44.entities.WorkflowTransition.create({
          ...transitionData,
          agent_id: agentId
        });
        setTransitions([...transitions, newTransition]);
        toast.success('Transition created');
      }
      setShowTransitionModal(false);
      setEditingTransition(null);
      setSourceNodeForTransition(null);
    } catch (error) {
      console.error('Failed to save transition:', error);
      toast.error('Failed to save transition');
    }
  };

  const handleDeleteTransition = async (transition) => {
    try {
      await base44.entities.WorkflowTransition.delete(transition.id);
      setTransitions(transitions.filter(t => t.id !== transition.id));
      toast.success('Transition deleted');
    } catch (error) {
      console.error('Failed to delete transition:', error);
      toast.error('Failed to delete transition');
    }
  };

  const handleAddTransition = (fromNode) => {
    setSourceNodeForTransition(fromNode);
    setEditingTransition(null);
    setShowTransitionModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-900">Conversation Flow</h3>
          <p className="text-sm text-slate-500">{nodes.length} nodes, {transitions.length} transitions</p>
        </div>
        <Button onClick={() => { setEditingNode(null); setShowNodeModal(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Node
        </Button>
      </div>

      {/* Start Node Selector */}
      {nodes.length > 0 && (
        <div className="space-y-2">
          <Label>Start Node (Entry Point)</Label>
          <Select value={startNodeId || ''} onValueChange={onStartNodeChange}>
            <SelectTrigger className="w-full max-w-xs">
              <SelectValue placeholder="Select start node" />
            </SelectTrigger>
            <SelectContent>
              {nodes.map(node => (
                <SelectItem key={node.id} value={node.id}>
                  {node.title} ({node.type})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Nodes Grid */}
      {nodes.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
          <MessageSquare className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500 mb-2">No nodes yet</p>
          <p className="text-sm text-slate-400 mb-4">Start building your conversation flow</p>
          <Button onClick={() => { setEditingNode(null); setShowNodeModal(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Add First Node
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {nodes.map(node => (
            <NodeCard
              key={node.id}
              node={node}
              isStart={startNodeId === node.id}
              onEdit={(n) => { setEditingNode(n); setShowNodeModal(true); }}
              onDelete={handleDeleteNode}
              onAddTransition={handleAddTransition}
            />
          ))}
        </div>
      )}

      {/* Transitions List */}
      {transitions.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Transitions</Label>
            <Button variant="outline" size="sm" onClick={() => { 
              setEditingTransition(null); 
              setSourceNodeForTransition(null);
              setShowTransitionModal(true); 
            }}>
              <Plus className="w-4 h-4 mr-2" />
              Add Transition
            </Button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {transitions.map(transition => (
              <TransitionCard
                key={transition.id}
                transition={transition}
                nodes={nodes}
                onEdit={(t) => { setEditingTransition(t); setShowTransitionModal(true); }}
                onDelete={handleDeleteTransition}
              />
            ))}
          </div>
        </div>
      )}

      {/* Node Modal */}
      <Dialog open={showNodeModal} onOpenChange={setShowNodeModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingNode ? 'Edit Node' : 'Add Node'}</DialogTitle>
          </DialogHeader>
          <NodeForm
            initialData={editingNode}
            onSave={handleSaveNode}
            onCancel={() => { setShowNodeModal(false); setEditingNode(null); }}
          />
        </DialogContent>
      </Dialog>

      {/* Transition Modal */}
      <Dialog open={showTransitionModal} onOpenChange={setShowTransitionModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingTransition ? 'Edit Transition' : 'Add Transition'}</DialogTitle>
          </DialogHeader>
          <TransitionForm
            initialData={editingTransition}
            sourceNode={sourceNodeForTransition}
            nodes={nodes}
            onSave={handleSaveTransition}
            onCancel={() => { 
              setShowTransitionModal(false); 
              setEditingTransition(null);
              setSourceNodeForTransition(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NodeForm({ initialData, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    type: initialData?.type || 'QUESTION',
    title: initialData?.title || '',
    message: initialData?.message || '',
    variables_to_collect: initialData?.variables_to_collect || [],
    action_type: initialData?.action_type || '',
    action_payload: initialData?.action_payload || {}
  });
  const [newVariable, setNewVariable] = useState('');

  const addVariable = () => {
    if (newVariable && !formData.variables_to_collect.includes(newVariable)) {
      setFormData({
        ...formData,
        variables_to_collect: [...formData.variables_to_collect, newVariable]
      });
      setNewVariable('');
    }
  };

  const removeVariable = (v) => {
    setFormData({
      ...formData,
      variables_to_collect: formData.variables_to_collect.filter(x => x !== v)
    });
  };

  return (
    <div className="space-y-4 mt-4 max-h-[70vh] overflow-y-auto pr-2">
      <div className="space-y-2">
        <Label>Node Type <span className="text-red-500">*</span></Label>
        <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {NODE_TYPES.map(type => (
              <SelectItem key={type.value} value={type.value}>
                <div className="flex items-center gap-2">
                  <type.icon className="w-4 h-4" />
                  {type.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Title <span className="text-red-500">*</span></Label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="e.g. Ask for name"
        />
      </div>

      <div className="space-y-2">
        <Label>Message / Instructions</Label>
        <Textarea
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          rows={3}
          placeholder="What the agent should say or do at this step"
        />
      </div>

      {formData.type !== 'ACTION' && formData.type !== 'END' && (
        <div className="space-y-2">
          <Label>Variables to Collect</Label>
          <div className="flex gap-2">
            <Input
              value={newVariable}
              onChange={(e) => setNewVariable(e.target.value)}
              placeholder="e.g. name, email, date"
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addVariable())}
            />
            <Button type="button" variant="outline" onClick={addVariable}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          {formData.variables_to_collect.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.variables_to_collect.map((v, i) => (
                <Badge key={i} variant="secondary" className="gap-1">
                  {v}
                  <button onClick={() => removeVariable(v)} className="ml-1 hover:text-red-600">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>
      )}

      {formData.type === 'ACTION' && (
        <>
          <div className="space-y-2">
            <Label>Action Type</Label>
            <Select 
              value={formData.action_type} 
              onValueChange={(value) => setFormData({ ...formData, action_type: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select action type" />
              </SelectTrigger>
              <SelectContent>
                {ACTION_TYPES.map(type => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {formData.action_type === 'CALL_FUNCTION' && (
            <div className="space-y-2">
              <Label>Function Name</Label>
              <Input
                value={formData.action_payload.function_name || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  action_payload: { ...formData.action_payload, function_name: e.target.value }
                })}
                placeholder="e.g. check_availability_cal"
              />
            </div>
          )}

          {formData.action_type === 'TRANSFER_CALL' && (
            <div className="space-y-2">
              <Label>Transfer Number</Label>
              <Input
                value={formData.action_payload.transfer_number || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  action_payload: { ...formData.action_payload, transfer_number: e.target.value }
                })}
                placeholder="+1234567890"
              />
            </div>
          )}
        </>
      )}

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button 
          onClick={() => onSave(formData)}
          disabled={!formData.title || !formData.type}
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
        >
          Save Node
        </Button>
      </div>
    </div>
  );
}

function TransitionForm({ initialData, sourceNode, nodes, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    source_node_id: initialData?.source_node_id || sourceNode?.id || '',
    target_node_id: initialData?.target_node_id || '',
    condition_label: initialData?.condition_label || '',
    condition_type: initialData?.condition_type || 'DEFAULT',
    priority: initialData?.priority || 0
  });

  return (
    <div className="space-y-4 mt-4">
      <div className="space-y-2">
        <Label>From Node <span className="text-red-500">*</span></Label>
        <Select 
          value={formData.source_node_id} 
          onValueChange={(value) => setFormData({ ...formData, source_node_id: value })}
          disabled={!!sourceNode}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select source node" />
          </SelectTrigger>
          <SelectContent>
            {nodes.map(node => (
              <SelectItem key={node.id} value={node.id}>
                {node.title} ({node.type})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>To Node <span className="text-red-500">*</span></Label>
        <Select 
          value={formData.target_node_id} 
          onValueChange={(value) => setFormData({ ...formData, target_node_id: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select target node" />
          </SelectTrigger>
          <SelectContent>
            {nodes.filter(n => n.id !== formData.source_node_id).map(node => (
              <SelectItem key={node.id} value={node.id}>
                {node.title} ({node.type})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Condition Type</Label>
        <Select 
          value={formData.condition_type} 
          onValueChange={(value) => setFormData({ ...formData, condition_type: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONDITION_TYPES.map(type => (
              <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Custom Condition Label</Label>
        <Input
          value={formData.condition_label}
          onChange={(e) => setFormData({ ...formData, condition_label: e.target.value })}
          placeholder="e.g. If customer wants to reschedule"
        />
      </div>

      <div className="space-y-2">
        <Label>Priority</Label>
        <Input
          type="number"
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
          placeholder="0"
        />
        <p className="text-xs text-slate-500">Higher priority transitions are evaluated first</p>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button 
          onClick={() => onSave(formData)}
          disabled={!formData.source_node_id || !formData.target_node_id}
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
        >
          Save Transition
        </Button>
      </div>
    </div>
  );
}