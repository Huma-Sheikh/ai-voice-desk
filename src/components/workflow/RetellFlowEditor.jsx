import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, Trash2, X, ZoomIn, ZoomOut, Maximize2, 
  MessageSquare, Zap, Phone, GitBranch, Send, 
  Variable, Bot, StopCircle, Keyboard, Settings,
  ChevronDown, GripVertical, Play, Pencil
} from 'lucide-react';
import { toast } from 'sonner';
import VoiceAIWidget from '@/components/VoiceAIWidget';
import { Phone as PhoneIcon, Globe } from 'lucide-react';

// Test Agent Panel Component
function TestAgentPanel({ agentId, nodeTitle, nodeMessage }) {
  const [testMode, setTestMode] = useState('web'); // 'phone' or 'web'
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isCallingPhone, setIsCallingPhone] = useState(false);

  const handleCallMe = async () => {
    if (!phoneNumber.trim()) {
      toast.error('Please enter a phone number');
      return;
    }
    setIsCallingPhone(true);
    try {
      // This would call the backend to initiate an outbound call
      toast.success('Calling ' + phoneNumber + '...');
      // Simulate call - in real implementation, call backend function
      setTimeout(() => {
        toast.info('Call initiated! Check your phone.');
        setIsCallingPhone(false);
      }, 2000);
    } catch (error) {
      toast.error('Failed to initiate call');
      setIsCallingPhone(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Play className="w-4 h-4 text-emerald-500" />
        <span className="text-sm font-medium text-slate-900">Test Your Agent</span>
      </div>
      <p className="text-xs text-slate-500">Simulate a call to test prompt and voice.</p>

      {/* Mode Selection */}
      <div className="flex gap-2">
        <button
          onClick={() => setTestMode('phone')}
          className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-all ${
            testMode === 'phone' 
              ? 'border-violet-500 bg-violet-50' 
              : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <PhoneIcon className={`w-5 h-5 ${testMode === 'phone' ? 'text-violet-600' : 'text-slate-400'}`} />
          <span className={`text-sm font-medium ${testMode === 'phone' ? 'text-violet-600' : 'text-slate-600'}`}>Phone</span>
          <span className="text-[10px] text-slate-400">(Outbound)</span>
        </button>
        <button
          onClick={() => setTestMode('web')}
          className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-all ${
            testMode === 'web' 
              ? 'border-violet-500 bg-violet-50' 
              : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <Globe className={`w-5 h-5 ${testMode === 'web' ? 'text-violet-600' : 'text-slate-400'}`} />
          <span className={`text-sm font-medium ${testMode === 'web' ? 'text-violet-600' : 'text-slate-600'}`}>Web</span>
          <span className="text-[10px] text-slate-400">(Inbound)</span>
        </button>
      </div>

      {testMode === 'phone' ? (
        /* Phone Mode */
        <div className="space-y-3">
          <div className="space-y-2">
            <Label className="text-xs">LLM Model</Label>
            <Select defaultValue="gpt-4o-mini">
              <SelectTrigger className="h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gpt-4o">GPT-4 Omni</SelectItem>
                <SelectItem value="gpt-4o-mini">GPT-4 Omni Mini</SelectItem>
                <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Receive Call At</Label>
            <Input
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="h-9 text-sm"
            />
          </div>

          <Button 
            onClick={handleCallMe}
            disabled={isCallingPhone || !agentId}
            className="w-full bg-emerald-500 hover:bg-emerald-600"
          >
            {isCallingPhone ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Calling...
              </>
            ) : (
              <>
                <PhoneIcon className="w-4 h-4 mr-2" />
                Call Me
              </>
            )}
          </Button>
          <p className="text-[10px] text-slate-400 text-center">Enter your number to receive a test call.</p>
        </div>
      ) : (
        /* Web Mode */
        <div className="space-y-3">
          {agentId ? (
            <div className="bg-slate-900 rounded-lg overflow-hidden relative h-[250px]">
              <VoiceAIWidget
                config={{
                  general: {
                    title: nodeTitle || 'Test Agent',
                    subtitle: "Testing node",
                    greeting: nodeMessage || "Hello! How can I help you?"
                  },
                  appearance: {
                    widgetColor: '#10b981',
                    callButtonColor: '#6366f1',
                    sphereColor: '#10b981',
                    backgroundColor: '#1e293b',
                    textColor: '#ffffff'
                  },
                  layout: {
                    position: 'center'
                  }
                }}
                agentName={nodeTitle || 'Test Agent'}
                agentId={agentId}
                previewMode={true}
                embeddedMode={true}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 bg-slate-50 rounded-lg">
              <Play className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-sm text-slate-500">Save agent first to test</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Node type definitions matching Retell
const NODE_TYPES = [
  { value: 'CONVERSATION', label: 'Conversation', icon: MessageSquare, color: '#ec4899' },
  { value: 'FUNCTION', label: 'Function', icon: Zap, color: '#f97316' },
  { value: 'CALL_TRANSFER', label: 'Call Transfer', icon: Phone, color: '#14b8a6' },
  { value: 'PRESS_DIGIT', label: 'Press Digit', icon: Keyboard, color: '#8b5cf6' },
  { value: 'LOGIC_SPLIT', label: 'Logic Split Node', icon: GitBranch, color: '#eab308' },
  { value: 'AGENT_TRANSFER', label: 'Agent Transfer', icon: Bot, color: '#6366f1' },
  { value: 'SMS', label: 'SMS', icon: Send, color: '#06b6d4' },
  { value: 'EXTRACT_VARIABLE', label: 'Extract Variable', icon: Variable, color: '#84cc16' },
  { value: 'MCP', label: 'MCP', icon: Settings, color: '#a855f7' },
  { value: 'ENDING', label: 'Ending', icon: StopCircle, color: '#ef4444' },
];

const CONDITION_TYPES = [
  { value: 'DEFAULT', label: 'Default transition' },
  { value: 'CONFIRM', label: 'User confirms' },
  { value: 'DECLINE', label: 'User declines' },
  { value: 'MISMATCH', label: 'Info doesn\'t match' },
  { value: 'INTENT_RETURN', label: 'User needs to return package' },
  { value: 'INTENT_ORDER_STATUS', label: 'User needs to check order status' },
  { value: 'INTENT_SUPPORT', label: 'User needs support' },
  { value: 'INTENT_BOOKING', label: 'User wants to book' },
  { value: 'TIMEOUT', label: 'No response / Timeout' },
  { value: 'ERROR', label: 'Error occurred' },
  { value: 'OTHER', label: 'Custom condition' },
];

// Node Palette Sidebar
function NodePalette({ onAddNode }) {
  return (
    <div className="w-52 bg-white border-r border-slate-200 flex flex-col">
      <Tabs defaultValue="node" className="flex-1 flex flex-col">
        <TabsList className="grid grid-cols-2 mx-2 mt-2">
          <TabsTrigger value="node" className="text-xs">Node</TabsTrigger>
          <TabsTrigger value="components" className="text-xs">Components</TabsTrigger>
        </TabsList>
        <TabsContent value="node" className="flex-1 overflow-y-auto p-2 m-0">
          <div className="space-y-1">
            {NODE_TYPES.map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.value}
                  onClick={() => onAddNode(type.value)}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-slate-100 transition-colors text-left group"
                >
                  <div className="w-5 h-5 rounded flex items-center justify-center" style={{ color: type.color }}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm text-slate-700">{type.label}</span>
                </button>
              );
            })}
          </div>
        </TabsContent>
        <TabsContent value="components" className="flex-1 p-2 m-0">
          <p className="text-xs text-slate-400 text-center py-8">Reusable components coming soon</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Get node background color based on type
function getNodeHeaderColor(type) {
  switch(type) {
    case 'CALL_TRANSFER': return 'bg-red-50 border-red-200';
    case 'AGENT_TRANSFER': return 'bg-red-50 border-red-200';
    case 'EXTRACT_VARIABLE': return 'bg-slate-50 border-slate-200';
    case 'PRESS_DIGIT': return 'bg-violet-50 border-violet-200';
    case 'LOGIC_SPLIT': return 'bg-amber-50 border-amber-200';
    case 'SMS': return 'bg-slate-50 border-slate-200';
    case 'ENDING': return 'bg-orange-50 border-orange-200';
    default: return 'bg-white border-slate-200';
  }
}

// Individual Node Card
function FlowNodeCard({ 
  node, 
  isStart, 
  isSelected, 
  transitions,
  allNodes,
  onSelect, 
  onDragStart,
  onConnectorClick,
  onAddTransition,
  onTransitionConnectorDrag,
  onUpdateTransitionLabel,
  onDeleteTransition,
  onUpdateNode,
  scale,
  webhooks = []
}) {
  const nodeType = NODE_TYPES.find(t => t.value === node.type) || NODE_TYPES[0];
  const Icon = nodeType.icon;
  const outgoingTransitions = transitions.filter(t => t.source_node_id === node.id);
  const [editingTransitionId, setEditingTransitionId] = useState(null);
  const [editingLabel, setEditingLabel] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingMessage, setEditingMessage] = useState(false);
  const [localTitle, setLocalTitle] = useState(node.title || '');
  const [localMessage, setLocalMessage] = useState(node.message || '');
  const [editingVariable, setEditingVariable] = useState(null);
  const [newVariable, setNewVariable] = useState('');

  // Sync local state when node changes
  useEffect(() => {
    setLocalTitle(node.title || '');
    setLocalMessage(node.message || '');
  }, [node.title, node.message]);

  const headerColor = getNodeHeaderColor(node.type);

  // Check if node type should show variables section
  const showVariables = node.type === 'EXTRACT_VARIABLE';
  const [editingVariableIndex, setEditingVariableIndex] = useState(null);
  const [variableForm, setVariableForm] = useState({ name: '', description: '', type: 'text' });
  // Check if node type should show message/content
  const showMessage = ['CONVERSATION', 'ENDING', 'SMS'].includes(node.type);
  // Check if node type has special "Else" transition
  const hasElseTransition = ['LOGIC_SPLIT', 'EXTRACT_VARIABLE'].includes(node.type);
  // Check if node type has "Transfer failed" transition
  const hasTransferFailed = ['CALL_TRANSFER', 'AGENT_TRANSFER'].includes(node.type);
  // Check if node type has specific transitions
  const hasSmsTransitions = node.type === 'SMS';
  // Check if node type should hide transitions section
  const hideTransitions = node.type === 'ENDING';
  
  return (
    <div
      className={`absolute select-none ${isSelected ? 'z-20' : 'z-10'}`}
      style={{
        left: node.position_x || 100,
        top: node.position_y || 100,
      }}
    >
      {/* Start Badge */}
      {isStart && (
        <div className="absolute -top-6 left-0 flex items-center gap-1">
          <div className="bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded font-medium shadow-sm">
            ▶ Start
          </div>
        </div>
      )}
      
      {/* Input Connector */}
      <div 
        className="absolute -left-1.5 top-4 w-3 h-3 bg-slate-300 rounded-full border-2 border-white cursor-pointer hover:bg-slate-400 transition-colors z-30"
        onClick={(e) => { e.stopPropagation(); onConnectorClick(node, 'input'); }}
      />
      
      {/* Node Card */}
      <div
        className={`workflow-node bg-white rounded-lg shadow-md border min-w-[200px] max-w-[240px] cursor-grab active:cursor-grabbing transition-shadow overflow-hidden ${
          isSelected ? 'ring-2 ring-violet-500 shadow-lg' : 'hover:shadow-lg'
        } ${headerColor}`}
        onMouseDown={(e) => {
          if (e.target.closest('.no-drag')) return;
          e.stopPropagation();
          onSelect(node);
          onDragStart(node, e);
        }}
      >
        {/* Header */}
        <div className={`flex items-center gap-2 px-3 py-2 ${headerColor}`}>
          <Icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: nodeType.color }} />
          {editingTitle ? (
            <input
              autoFocus
              className="no-drag text-xs font-medium text-slate-900 flex-1 bg-white border border-violet-300 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-violet-500"
              value={localTitle}
              onChange={(e) => setLocalTitle(e.target.value)}
              onBlur={() => {
                setEditingTitle(false);
                if (localTitle !== node.title) {
                  onUpdateNode({ ...node, title: localTitle });
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setEditingTitle(false);
                  if (localTitle !== node.title) {
                    onUpdateNode({ ...node, title: localTitle });
                  }
                }
                if (e.key === 'Escape') {
                  setEditingTitle(false);
                  setLocalTitle(node.title || '');
                }
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span 
              className="no-drag text-xs font-medium text-slate-800 truncate flex-1 cursor-text hover:bg-white/50 rounded px-1 py-0.5"
              onClick={(e) => { e.stopPropagation(); setEditingTitle(true); }}
            >
              {node.title || nodeType.label}
            </span>
          )}
        </div>

        {/* Variables Section - for EXTRACT_VARIABLE type */}
        {showVariables && (
          <div className="border-t border-slate-100 bg-white">
            <div className="flex items-center justify-between px-3 py-1.5 bg-slate-50/80">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Variable className="w-3 h-3" />
                <span className="text-[10px] font-medium">Variables</span>
              </div>
              <button
                className="no-drag text-slate-400 hover:text-violet-600 hover:bg-violet-100 rounded p-0.5 transition-colors"
                onClick={(e) => { 
                  e.stopPropagation(); 
                  setVariableForm({ name: '', description: '', type: 'text' });
                  setEditingVariableIndex('new');
                }}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
            <div className="px-2 py-1 space-y-1">
              {(node.variables_to_collect || []).map((v, i) => {
                const varObj = typeof v === 'object' ? v : { name: v, description: '', type: 'text' };
                return (
                  <div key={i} className="flex items-center gap-1 group">
                    <span className="text-slate-400 text-[10px]">{`{}`}</span>
                    <span className="no-drag flex-1 text-[11px] text-slate-700 px-1 py-0.5 truncate">
                      {varObj.name || 'unnamed'}
                    </span>
                    <button
                      className="no-drag opacity-0 group-hover:opacity-100 text-slate-400 hover:text-violet-600 p-0.5"
                      onClick={(e) => {
                        e.stopPropagation();
                        setVariableForm(varObj);
                        setEditingVariableIndex(i);
                      }}
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      className="no-drag opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 p-0.5"
                      onClick={(e) => {
                        e.stopPropagation();
                        const vars = (node.variables_to_collect || []).filter((_, idx) => idx !== i);
                        onUpdateNode({ ...node, variables_to_collect: vars });
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
              {(!node.variables_to_collect || node.variables_to_collect.length === 0) && (
                <p className="text-[10px] text-slate-400 italic px-1">No variables</p>
              )}
            </div>
          </div>
        )}

        {/* Content/Message - for CONVERSATION, ENDING, SMS types */}
        {showMessage && (
          <div className="p-3 bg-white border-t border-slate-100">
            {editingMessage ? (
              <textarea
                autoFocus
                className="no-drag w-full text-xs text-slate-600 bg-white border border-violet-300 rounded p-2 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none"
                rows={3}
                value={localMessage}
                onChange={(e) => setLocalMessage(e.target.value)}
                onBlur={() => {
                  setEditingMessage(false);
                  if (localMessage !== node.message) {
                    onUpdateNode({ ...node, message: localMessage });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setEditingMessage(false);
                    setLocalMessage(node.message || '');
                  }
                }}
                onClick={(e) => e.stopPropagation()}
              />
            ) : node.message ? (
              <p 
                className="no-drag text-xs text-slate-600 line-clamp-3 whitespace-pre-wrap cursor-text hover:bg-slate-50 rounded p-1 -m-1"
                onClick={(e) => { e.stopPropagation(); setEditingMessage(true); }}
              >
                {node.message}
              </p>
            ) : (
              <p 
                className="no-drag text-xs text-slate-400 italic cursor-text hover:bg-slate-50 rounded p-1 -m-1"
                onClick={(e) => { e.stopPropagation(); setEditingMessage(true); }}
              >
                {node.type === 'ENDING' ? 'Politely end the call' : 'Click to add message...'}
              </p>
            )}
          </div>
        )}
        
        {/* Variable Edit Popup - Outside the card to avoid overflow issues */}
        {showVariables && editingVariableIndex !== null && (
          <div 
            className="no-drag absolute bg-white border border-slate-200 rounded-lg shadow-xl p-3 w-56 z-[100]"
            style={{
              left: '100%',
              marginLeft: 8,
              top: 40
            }}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-slate-900">Variables</span>
              <button
                onClick={() => setEditingVariableIndex(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">Variable Name</label>
                <input
                  className="w-full text-sm border border-slate-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  value={variableForm.name}
                  onChange={(e) => setVariableForm({...variableForm, name: e.target.value})}
                  placeholder="e.g. email / age"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">Description</label>
                <textarea
                  className="w-full text-sm border border-slate-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none"
                  rows={2}
                  value={variableForm.description}
                  onChange={(e) => setVariableForm({...variableForm, description: e.target.value})}
                  placeholder="e.g. Extract the user's email address from the conversation"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">Variable Type <span className="text-slate-400 font-normal">(Optional)</span></label>
                <select
                  className="w-full text-sm border border-slate-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-violet-500 bg-white"
                  value={variableForm.type}
                  onChange={(e) => setVariableForm({...variableForm, type: e.target.value})}
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                  <option value="date">Date</option>
                  <option value="boolean">Boolean</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-md"
                  onClick={() => setEditingVariableIndex(null)}
                >
                  Cancel
                </button>
                <button
                  className="px-3 py-1.5 text-xs bg-slate-900 text-white rounded-md hover:bg-slate-800"
                  onClick={() => {
                    const vars = [...(node.variables_to_collect || [])];
                    if (editingVariableIndex === 'new') {
                      vars.push(variableForm);
                    } else {
                      vars[editingVariableIndex] = variableForm;
                    }
                    onUpdateNode({ ...node, variables_to_collect: vars });
                    setEditingVariableIndex(null);
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Transitions Section */}
        {!hideTransitions && (
        <div className="border-t border-slate-100 bg-white">
          {/* Transition Header */}
          <div className="flex items-center justify-between px-3 py-1.5 bg-slate-50/50">
            <div className="flex items-center gap-1.5 text-slate-500">
              <ChevronDown className="w-3 h-3" />
              <span className="text-[10px] font-medium">Transition</span>
            </div>
            <button
              className="no-drag text-slate-400 hover:text-violet-600 hover:bg-violet-100 rounded p-0.5 transition-colors"
              onClick={(e) => { 
                e.stopPropagation(); 
                e.preventDefault();
                onAddTransition(node); 
              }}
              onMouseDown={(e) => e.stopPropagation()}
              title="Add transition"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          
          {/* Transition Items */}
          <div className="px-2 py-1 space-y-0.5 relative">
            {outgoingTransitions.map((t, idx) => {
              const targetNode = allNodes?.find(n => n.id === t.target_node_id);
              const isEditing = editingTransitionId === t.id;

              return (
                <div 
                  key={t.id} 
                  className="no-drag group relative flex items-center"
                >
                  {isEditing ? (
                      <div className="flex items-start gap-1 bg-white border border-violet-300 rounded p-1 shadow-sm pr-6 w-full">
                        <textarea
                          autoFocus
                          className="flex-1 text-[10px] px-1 py-0.5 bg-transparent focus:outline-none min-w-0 resize-none overflow-hidden"
                          value={editingLabel}
                          placeholder="Describe the transition condition"
                          rows={1}
                          onChange={(e) => {
                            setEditingLabel(e.target.value);
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                          }}
                          onBlur={(e) => {
                            if (e.relatedTarget?.dataset?.action === 'delete') return;
                            onUpdateTransitionLabel(t.id, editingLabel);
                            setEditingTransitionId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              onUpdateTransitionLabel(t.id, editingLabel);
                              setEditingTransitionId(null);
                            }
                            if (e.key === 'Escape') {
                              setEditingTransitionId(null);
                            }
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      <button
                        className="text-slate-400 hover:text-red-500 p-0.5"
                        data-action="delete"
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          setEditingTransitionId(null);
                          onDeleteTransition(t);
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div 
                      className="flex items-start gap-1.5 px-1.5 py-1 rounded hover:bg-slate-50 cursor-text transition-colors pr-5 w-full"
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setEditingTransitionId(t.id);
                        setEditingLabel(t.condition_label || '');
                      }}
                    >
                      <span className="text-slate-400 text-[10px] mt-0.5">◇</span>
                      <span className="flex-1 text-[10px] text-slate-600 whitespace-pre-wrap break-words">
                        {t.condition_label || 'Describe the transition condition'}
                      </span>
                    </div>
                  )}
                  {/* Connector dot */}
                  <div 
                    className={`absolute -right-3 w-2.5 h-2.5 rounded-full cursor-crosshair transition-all hover:scale-150 border border-white shadow z-30 ${
                      t.target_node_id ? 'bg-slate-400' : 'bg-amber-400 animate-pulse'
                    }`}
                    style={{ top: '50%', transform: 'translateY(-50%)' }}
                    onMouseDown={(e) => { 
                      e.stopPropagation(); 
                      e.preventDefault();
                      onTransitionConnectorDrag(t, node, e); 
                    }}
                    onClick={(e) => e.stopPropagation()}
                    title={t.target_node_id ? `Connected to: ${targetNode?.title}` : 'Drag to connect'}
                  />
                </div>
              );
            })}
            
            {/* Special "Else" transition for Logic Split and Extract Variable */}
            {hasElseTransition && (
              <div className="no-drag group relative flex items-center">
                <div className="flex items-center gap-1.5 px-1.5 py-1 pr-5 w-full">
                  <span className="text-slate-400 text-[10px]">◇</span>
                  <span className="text-[10px] text-slate-500">Else</span>
                </div>
                <div 
                  className="absolute -right-3 w-2.5 h-2.5 rounded-full cursor-crosshair transition-all hover:scale-150 border border-white shadow z-30 bg-slate-300"
                  style={{ top: '50%', transform: 'translateY(-50%)' }}
                />
              </div>
            )}

            {/* Special "Transfer failed" transition for Call/Agent Transfer */}
            {hasTransferFailed && (
              <div className="no-drag group relative flex items-center">
                <div className="flex items-center gap-1.5 px-1.5 py-1 pr-5 w-full">
                  <span className="text-slate-400 text-[10px]">◇</span>
                  <span className="text-[10px] text-slate-500">Transfer failed</span>
                </div>
                <div 
                  className="absolute -right-3 w-2.5 h-2.5 rounded-full cursor-crosshair transition-all hover:scale-150 border border-white shadow z-30 bg-slate-300"
                  style={{ top: '50%', transform: 'translateY(-50%)' }}
                />
              </div>
            )}

            {/* Special transitions for SMS */}
            {hasSmsTransitions && (
              <>
                <div className="no-drag group relative flex items-center">
                  <div className="flex items-center gap-1.5 px-1.5 py-1 pr-5 w-full">
                    <span className="text-slate-400 text-[10px]">◇</span>
                    <span className="text-[10px] text-slate-500">Sent successfully</span>
                  </div>
                  <div 
                    className="absolute -right-3 w-2.5 h-2.5 rounded-full cursor-crosshair transition-all hover:scale-150 border border-white shadow z-30 bg-slate-300"
                    style={{ top: '50%', transform: 'translateY(-50%)' }}
                  />
                </div>
                <div className="no-drag group relative flex items-center">
                  <div className="flex items-center gap-1.5 px-1.5 py-1 pr-5 w-full">
                    <span className="text-slate-400 text-[10px]">◇</span>
                    <span className="text-[10px] text-slate-500">Failed to send</span>
                  </div>
                  <div 
                    className="absolute -right-3 w-2.5 h-2.5 rounded-full cursor-crosshair transition-all hover:scale-150 border border-white shadow z-30 bg-slate-300"
                    style={{ top: '50%', transform: 'translateY(-50%)' }}
                  />
                </div>
              </>
            )}

            {outgoingTransitions.length === 0 && !hasElseTransition && !hasTransferFailed && !hasSmsTransitions && (
              <p className="text-[10px] text-slate-400 italic px-1.5 py-1">No transitions</p>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}

// Properties Panel
function PropertiesPanel({ 
  selectedNode, 
  selectedTransition,
  nodes,
  onUpdateNode, 
  onUpdateTransition,
  onDeleteNode,
  onDeleteTransition,
  onClose,
  onSetAsStart,
  isStart,
  conversationStartMode,
  agentId,
  webhooks = []
}) {
  const [localNode, setLocalNode] = useState(null);
  const [localTransition, setLocalTransition] = useState(null);
  const [newVar, setNewVar] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('settings');

  useEffect(() => {
    if (selectedNode) {
      setLocalNode({ 
        ...selectedNode,
        // Initialize action_payload with defaults if not present
        action_payload: selectedNode.action_payload || {
          speak_during_execution: false,
          transfer_destination_type: 'static',
          transfer_number: '',
          extension_number: false,
          transfer_type: 'cold',
          sip_method: 'sip_invite',
          caller_id: 'retell'
        }
      });
    }
  }, [selectedNode]);

  useEffect(() => {
    if (selectedTransition) setLocalTransition({ ...selectedTransition });
  }, [selectedTransition]);

  if (selectedTransition && localTransition) {
    const sourceNode = nodes.find(n => n.id === localTransition.source_node_id);
    const targetNode = nodes.find(n => n.id === localTransition.target_node_id);
    
    return (
      <div className="w-72 bg-white border-l border-slate-200 flex flex-col">
        <div className="flex items-center justify-between p-3 border-b border-slate-200">
          <h3 className="font-semibold text-sm text-slate-900">Edit Transition</h3>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="bg-slate-50 rounded-lg p-3">
            <p className="text-xs text-slate-500 mb-1">Connection</p>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-800 truncate">{sourceNode?.title || 'Unknown'}</span>
              <span className="text-slate-400">→</span>
              <span className="text-sm font-medium text-slate-800 truncate">{targetNode?.title || 'Unknown'}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Condition Type</Label>
            <Select 
              value={localTransition.condition_type || 'DEFAULT'} 
              onValueChange={(v) => setLocalTransition({...localTransition, condition_type: v})}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONDITION_TYPES.map(c => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Condition Label</Label>
            <Textarea
              value={localTransition.condition_label || ''}
              onChange={(e) => setLocalTransition({...localTransition, condition_label: e.target.value})}
              placeholder="e.g. User needs to return the package, User confirms the appointment..."
              className="text-sm resize-none"
              rows={3}
            />
            <p className="text-[10px] text-slate-400">Describe when this transition should be taken</p>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Priority</Label>
            <Input
              type="number"
              value={localTransition.priority || 0}
              onChange={(e) => setLocalTransition({...localTransition, priority: parseInt(e.target.value) || 0})}
              className="h-9 text-sm"
            />
            <p className="text-[10px] text-slate-400">Higher priority = evaluated first by the LLM</p>
          </div>
        </div>

        <div className="p-3 border-t border-slate-200 space-y-2">
          <Button 
            size="sm" 
            className="w-full"
            disabled={isSaving}
            onClick={async () => {
              setIsSaving(true);
              await onUpdateTransition(localTransition);
              setIsSaving(false);
            }}
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Saving...
              </>
            ) : 'Save Changes'}
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => onDeleteTransition(localTransition)}
          >
            <Trash2 className="w-3 h-3 mr-1" />
            Delete Transition
          </Button>
        </div>
      </div>
    );
  }

  if (!selectedNode || !localNode) return null;

  const nodeType = NODE_TYPES.find(t => t.value === localNode.type);

  return (
    <div className="w-80 bg-white border-l border-slate-200 flex flex-col">
      {/* Header with tabs */}
      <div className="border-b border-slate-200">
        <div className="flex items-center justify-between px-3 pt-3">
          <div className="flex items-center gap-2">
            {nodeType && <nodeType.icon className="w-4 h-4" style={{ color: nodeType.color }} />}
            <h3 className="font-semibold text-sm text-slate-900">{localNode.title || nodeType?.label || 'Node'}</h3>
          </div>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex gap-4 px-3 mt-2">
          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'settings' 
                ? 'border-violet-600 text-violet-600' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Node Settings
          </button>
          <button
            onClick={() => setActiveTab('test')}
            className={`pb-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'test' 
                ? 'border-violet-600 text-violet-600' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Test Agent
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'settings' ? (
          <>
            {/* Call Transfer Settings */}
            {localNode.type === 'CALL_TRANSFER' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-900">Transfer Call Settings</span>
                </div>

                {/* Speak During Execution */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">Speak During Execution</p>
                  </div>
                  <button
                    onClick={() => setLocalNode({
                      ...localNode, 
                      action_payload: {...(localNode.action_payload || {}), speak_during_execution: !localNode.action_payload?.speak_during_execution}
                    })}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.action_payload?.speak_during_execution ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.action_payload?.speak_during_execution ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* Transfer to */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Transfer to</Label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setLocalNode({
                        ...localNode,
                        action_payload: {...(localNode.action_payload || {}), transfer_destination_type: 'static'}
                      })}
                      className={`flex-1 px-3 py-2 text-xs rounded-lg border transition-colors ${
                        (localNode.action_payload?.transfer_destination_type || 'static') === 'static'
                          ? 'border-violet-500 bg-violet-50 text-violet-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Static Destination
                    </button>
                    <button
                      onClick={() => setLocalNode({
                        ...localNode,
                        action_payload: {...(localNode.action_payload || {}), transfer_destination_type: 'dynamic'}
                      })}
                      className={`flex-1 px-3 py-2 text-xs rounded-lg border transition-colors ${
                        localNode.action_payload?.transfer_destination_type === 'dynamic'
                          ? 'border-violet-500 bg-violet-50 text-violet-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Dynamic Routing
                    </button>
                  </div>
                </div>

                {/* Phone Number */}
                <div className="space-y-2">
                  <Input
                    value={localNode.action_payload?.transfer_number || ''}
                    onChange={(e) => setLocalNode({
                      ...localNode,
                      action_payload: {...(localNode.action_payload || {}), transfer_number: e.target.value}
                    })}
                    placeholder="+18563630633"
                    className="h-10 text-sm"
                  />
                  <p className="text-xs text-slate-500">Enter a static phone number / SIP URI / dynamic variable.</p>
                </div>

                {/* Format & Extension */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-600">Format to E.164</span>
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={localNode.action_payload?.extension_number || false}
                      onChange={(e) => setLocalNode({
                        ...localNode,
                        action_payload: {...(localNode.action_payload || {}), extension_number: e.target.checked}
                      })}
                      className="rounded border-slate-300"
                    />
                    <span className="text-xs text-slate-600">Extension Number</span>
                  </div>
                </div>

                {/* Transfer Type */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <Label className="text-sm font-medium">Type</Label>
                  <div className="space-y-2">
                    <button
                      onClick={() => setLocalNode({
                        ...localNode,
                        action_payload: {...(localNode.action_payload || {}), transfer_type: 'cold'}
                      })}
                      className={`w-full p-3 text-left rounded-lg border-2 transition-colors ${
                        (localNode.action_payload?.transfer_type || 'cold') === 'cold'
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                          <Phone className="w-3 h-3 text-blue-600" />
                        </div>
                        <span className="text-sm font-medium text-slate-900">Cold Transfer</span>
                      </div>
                      <p className="text-xs text-slate-500 ml-8">AI transfers the call to the next agent without a debrief.</p>
                    </button>
                    <button
                      onClick={() => setLocalNode({
                        ...localNode,
                        action_payload: {...(localNode.action_payload || {}), transfer_type: 'warm'}
                      })}
                      className={`w-full p-3 text-left rounded-lg border-2 transition-colors ${
                        localNode.action_payload?.transfer_type === 'warm'
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center">
                          <MessageSquare className="w-3 h-3 text-orange-600" />
                        </div>
                        <span className="text-sm font-medium text-slate-900">Warm Transfer</span>
                      </div>
                      <p className="text-xs text-slate-500 ml-8">AI provides a debrief to the next agent after transferring the call.</p>
                    </button>
                  </div>
                </div>

                {/* SIP Transfer Method */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <Label className="text-sm font-medium">SIP Transfer Method</Label>
                  <div className="space-y-2">
                    <label className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer ${
                      localNode.action_payload?.sip_method === 'sip_refer' ? 'border-violet-500 bg-violet-50' : 'border-slate-200'
                    }`}>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-700">SIP REFER</span>
                        <span className="text-slate-400 text-xs">ⓘ</span>
                      </div>
                      <input
                        type="radio"
                        name="sip_method"
                        checked={localNode.action_payload?.sip_method === 'sip_refer'}
                        onChange={() => setLocalNode({
                          ...localNode,
                          action_payload: {...(localNode.action_payload || {}), sip_method: 'sip_refer'}
                        })}
                        className="text-violet-600"
                      />
                    </label>
                    <label className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer ${
                      (localNode.action_payload?.sip_method || 'sip_invite') === 'sip_invite' ? 'border-violet-500 bg-violet-50' : 'border-slate-200'
                    }`}>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-700">SIP INVITE</span>
                        <span className="text-slate-400 text-xs">ⓘ</span>
                      </div>
                      <input
                        type="radio"
                        name="sip_method"
                        checked={(localNode.action_payload?.sip_method || 'sip_invite') === 'sip_invite'}
                        onChange={() => setLocalNode({
                          ...localNode,
                          action_payload: {...(localNode.action_payload || {}), sip_method: 'sip_invite'}
                        })}
                        className="text-violet-600"
                      />
                    </label>
                  </div>
                </div>

                {/* Displayed Caller ID */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <Label className="text-sm font-medium">Displayed Caller ID</Label>
                  <div className="space-y-2">
                    <label className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer ${
                      (localNode.action_payload?.caller_id || 'user') === 'user' ? 'border-violet-500 bg-violet-50' : 'border-slate-200'
                    }`}>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-700">User's Number</span>
                        <span className="text-slate-400 text-xs">ⓘ</span>
                      </div>
                      <input
                        type="radio"
                        name="caller_id"
                        checked={(localNode.action_payload?.caller_id || 'user') === 'user'}
                        onChange={() => setLocalNode({
                          ...localNode,
                          action_payload: {...(localNode.action_payload || {}), caller_id: 'user'}
                        })}
                        className="text-violet-600"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Agent Transfer Settings */}
            {localNode.type === 'AGENT_TRANSFER' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-900">Agent Transfer Settings</span>
                </div>
                <p className="text-xs text-slate-500">Transfer to another agent to bring in new capabilities and fulfill different tasks.</p>

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 flex gap-2">
                  <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-[10px]">i</span>
                  </div>
                  <p className="text-xs text-blue-700">It will be a seamless transition, with all the call context preserved. It will appear as a single call in history.</p>
                </div>

                {/* Select Agent */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Select Agent</Label>
                  <Select 
                    value={localNode.action_payload?.target_agent_id || ''} 
                    onValueChange={(v) => setLocalNode({
                      ...localNode,
                      action_payload: {...(localNode.action_payload || {}), target_agent_id: v}
                    })}
                  >
                    <SelectTrigger className="h-10 text-sm">
                      <SelectValue placeholder="Select an agent..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="agent_1">Dentist Receptionist (from template...)</SelectItem>
                      <SelectItem value="agent_2">Sales Agent</SelectItem>
                      <SelectItem value="agent_3">Support Agent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Voice Info */}
                <div className="bg-slate-50 rounded-lg p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-600">Voice</span>
                      <div className="flex items-center gap-1.5 bg-white rounded-full px-2 py-0.5 border">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-pink-400 to-purple-500" />
                        <span className="text-xs font-medium">Cimo</span>
                      </div>
                    </div>
                    <span className="text-slate-400 text-xs">↗</span>
                  </div>
                  <p className="text-[10px] text-slate-500">It will use the voice that you set for the selected agent.</p>
                </div>

                {/* Speak During Transfer */}
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-900">Speak During Transfer</p>
                  <button
                    onClick={() => setLocalNode({
                      ...localNode,
                      action_payload: {...(localNode.action_payload || {}), speak_during_transfer: !localNode.action_payload?.speak_during_transfer}
                    })}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.action_payload?.speak_during_transfer ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.action_payload?.speak_during_transfer ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* Post Call Analysis Setting */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <p className="text-sm font-medium text-slate-900">Post Call Analysis Setting</p>
                  <p className="text-xs text-slate-500">Select which agent's analysis fields to include in the call history.</p>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="post_call_analysis"
                        checked={(localNode.action_payload?.post_call_analysis || 'transferred') === 'transferred'}
                        onChange={() => setLocalNode({
                          ...localNode,
                          action_payload: {...(localNode.action_payload || {}), post_call_analysis: 'transferred'}
                        })}
                        className="text-violet-600"
                      />
                      <span className="text-sm text-slate-700">Only transferred agent</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="post_call_analysis"
                        checked={localNode.action_payload?.post_call_analysis === 'both'}
                        onChange={() => setLocalNode({
                          ...localNode,
                          action_payload: {...(localNode.action_payload || {}), post_call_analysis: 'both'}
                        })}
                        className="text-violet-600"
                      />
                      <span className="text-sm text-slate-700">Both this agent and transferred agent</span>
                    </label>
                  </div>
                </div>

                {/* Webhook Setting */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <p className="text-sm font-medium text-slate-900">Webhook Setting</p>
                  <p className="text-xs text-slate-500">Select which agent's webhook endpoint to use for sending call updates.</p>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="webhook_setting"
                        checked={localNode.action_payload?.webhook_setting === 'transferred'}
                        onChange={() => setLocalNode({
                          ...localNode,
                          action_payload: {...(localNode.action_payload || {}), webhook_setting: 'transferred'}
                        })}
                        className="text-violet-600"
                      />
                      <span className="text-sm text-slate-700">Only transferred agent</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="webhook_setting"
                        checked={localNode.action_payload?.webhook_setting === 'both'}
                        onChange={() => setLocalNode({
                          ...localNode,
                          action_payload: {...(localNode.action_payload || {}), webhook_setting: 'both'}
                        })}
                        className="text-violet-600"
                      />
                      <span className="text-sm text-slate-700">Both this agent and transferred agent</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="webhook_setting"
                        checked={(localNode.action_payload?.webhook_setting || 'this') === 'this'}
                        onChange={() => setLocalNode({
                          ...localNode,
                          action_payload: {...(localNode.action_payload || {}), webhook_setting: 'this'}
                        })}
                        className="text-violet-600"
                      />
                      <span className="text-sm text-slate-700">Only this agent</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Press Digit Settings */}
            {localNode.type === 'PRESS_DIGIT' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Keyboard className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-900">Press Digit Settings</span>
                </div>

                {/* Instruction */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Instruction</Label>
                  <Textarea
                    value={localNode.message || ''}
                    onChange={(e) => setLocalNode({...localNode, message: e.target.value})}
                    placeholder="Navigate to the human agent of customer support department"
                    className="text-sm resize-none min-h-[100px]"
                    rows={4}
                  />
                </div>

                {/* Pause Detection Delay */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1">
                    <Label className="text-sm font-medium">Pause Detection Delay</Label>
                    <span className="text-xs text-slate-400">(Optional)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={localNode.action_payload?.pause_detection_delay || 1000}
                      onChange={(e) => setLocalNode({
                        ...localNode,
                        action_payload: {...(localNode.action_payload || {}), pause_detection_delay: parseInt(e.target.value) || 1000}
                      })}
                      className="h-9 text-sm"
                    />
                    <span className="text-sm text-slate-500">milliseconds</span>
                  </div>
                </div>

                {/* Global Node */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">Global Node</p>
                    <p className="text-xs text-slate-500">Allow other nodes jump to this node without edges</p>
                  </div>
                  <button
                    onClick={() => setLocalNode({...localNode, is_global: !localNode.is_global})}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.is_global ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.is_global ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* LLM */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">LLM</p>
                    <p className="text-xs text-slate-500">Choose a different LLM for this node</p>
                  </div>
                  <button
                    onClick={() => setLocalNode({...localNode, custom_llm: !localNode.custom_llm})}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.custom_llm ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.custom_llm ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                {localNode.custom_llm && (
                  <Select 
                    value={localNode.llm_model || 'gpt-4o-mini'} 
                    onValueChange={(v) => setLocalNode({...localNode, llm_model: v})}
                  >
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gpt-4o">GPT-4 Omni</SelectItem>
                      <SelectItem value="gpt-4o-mini">GPT-4 Omni Mini</SelectItem>
                      <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                      <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                    </SelectContent>
                  </Select>
                )}

                {/* Fine-tuning Examples */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <p className="text-sm font-medium text-slate-900">Fine-tuning Examples</p>
                  <p className="text-xs text-slate-500">Add example conversations to train your AI agent how to handle specific scenarios</p>
                  <Button variant="outline" size="sm" className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                </div>
              </div>
            )}

            {/* Logic Split Settings */}
            {localNode.type === 'LOGIC_SPLIT' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-900">Node Settings</span>
                </div>

                {/* Global Node */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">Global Node</p>
                    <p className="text-xs text-slate-500">Allow other nodes jump to this node without edges</p>
                  </div>
                  <button
                    onClick={() => setLocalNode({...localNode, is_global: !localNode.is_global})}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.is_global ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.is_global ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* Fine-tuning Examples */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <p className="text-sm font-medium text-slate-900">Fine-tuning Examples</p>
                  <p className="text-xs text-slate-500">Add example conversations to train your AI agent how to handle specific scenarios</p>
                  <Button variant="outline" size="sm" className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                </div>
              </div>
            )}

            {/* Ending Settings */}
            {localNode.type === 'ENDING' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <StopCircle className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-900">End Call Settings</span>
                </div>

                {/* Speak During Execution */}
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-900">Speak During Execution</p>
                  <button
                    onClick={() => setLocalNode({
                      ...localNode, 
                      action_payload: {...(localNode.action_payload || {}), speak_during_execution: !localNode.action_payload?.speak_during_execution}
                    })}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.action_payload?.speak_during_execution ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.action_payload?.speak_during_execution ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* Global Node */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">Global Node</p>
                    <p className="text-xs text-slate-500">Allow other nodes jump to this node without edges</p>
                  </div>
                  <button
                    onClick={() => setLocalNode({...localNode, is_global: !localNode.is_global})}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.is_global ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.is_global ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>
            )}

            {/* Extract Variable Settings */}
            {localNode.type === 'EXTRACT_VARIABLE' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-900">Node Settings</span>
                </div>

                {/* Global Node */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">Global Node</p>
                    <p className="text-xs text-slate-500">Allow other nodes jump to this node without edges</p>
                  </div>
                  <button
                    onClick={() => setLocalNode({...localNode, is_global: !localNode.is_global})}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.is_global ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.is_global ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* LLM */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">LLM</p>
                    <p className="text-xs text-slate-500">Choose a different LLM for this node</p>
                  </div>
                  <button
                    onClick={() => setLocalNode({...localNode, custom_llm: !localNode.custom_llm})}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.custom_llm ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.custom_llm ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                {localNode.custom_llm && (
                  <Select 
                    value={localNode.llm_model || 'gpt-4o-mini'} 
                    onValueChange={(v) => setLocalNode({...localNode, llm_model: v})}
                  >
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gpt-4o">GPT-4 Omni</SelectItem>
                      <SelectItem value="gpt-4o-mini">GPT-4 Omni Mini</SelectItem>
                      <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                      <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                    </SelectContent>
                  </Select>
                )}

                {/* Fine-tuning Examples */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <p className="text-sm font-medium text-slate-900">Fine-tuning Examples</p>
                  <p className="text-xs text-slate-500">Add example conversations to train your AI agent how to handle specific scenarios</p>
                  <Button variant="outline" size="sm" className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                </div>
              </div>
            )}

            {/* SMS Settings */}
            {localNode.type === 'SMS' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-900">Node Settings</span>
                </div>

                {/* Global Node */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">Global Node</p>
                    <p className="text-xs text-slate-500">Allow other nodes jump to this node without edges</p>
                  </div>
                  <button
                    onClick={() => setLocalNode({...localNode, is_global: !localNode.is_global})}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.is_global ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.is_global ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* LLM */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">LLM</p>
                    <p className="text-xs text-slate-500">Choose a different LLM for this node</p>
                  </div>
                  <button
                    onClick={() => setLocalNode({...localNode, custom_llm: !localNode.custom_llm})}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.custom_llm ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.custom_llm ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                {localNode.custom_llm && (
                  <Select 
                    value={localNode.llm_model || 'gpt-4o-mini'} 
                    onValueChange={(v) => setLocalNode({...localNode, llm_model: v})}
                  >
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gpt-4o">GPT-4 Omni</SelectItem>
                      <SelectItem value="gpt-4o-mini">GPT-4 Omni Mini</SelectItem>
                      <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                      <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            {/* Function Node Settings */}
            {localNode.type === 'FUNCTION' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-900">Function Settings</span>
                </div>

                {/* Webhook Selection */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Select Webhook</Label>
                  <p className="text-xs text-slate-500">Choose which webhook command this node should execute.</p>
                  {webhooks && webhooks.length > 0 ? (
                    <Select
                      value={localNode.action_payload?.webhook_name || ''}
                      onValueChange={(value) => {
                        const selectedWebhook = webhooks.find(w => w.name === value);
                        setLocalNode({
                          ...localNode,
                          action_payload: { 
                            ...(localNode.action_payload || {}), 
                            webhook_name: value,
                            webhook_url: selectedWebhook?.url || '',
                            webhook_method: selectedWebhook?.method || 'POST'
                          }
                        });
                      }}
                    >
                      <SelectTrigger className="h-9 text-sm">
                        <SelectValue placeholder="Select a webhook..." />
                      </SelectTrigger>
                      <SelectContent>
                        {webhooks.map((wh) => (
                          <SelectItem key={wh.name} value={wh.name}>
                            <div className="flex flex-col">
                              <span className="font-medium">{wh.name}</span>
                              {wh.description && (
                                <span className="text-xs text-slate-500 truncate max-w-[200px]">{wh.description}</span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-sm text-amber-700">No webhooks configured.</p>
                      <p className="text-xs text-amber-600 mt-1">Add webhooks in the agent's <strong>Connect</strong> tab.</p>
                    </div>
                  )}
                </div>

                {/* Selected webhook info */}
                {localNode.action_payload?.webhook_name && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Zap className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm font-medium text-emerald-800">{localNode.action_payload.webhook_name}</span>
                    </div>
                    {localNode.action_payload.webhook_url && (
                      <p className="text-xs text-emerald-600 truncate">{localNode.action_payload.webhook_url}</p>
                    )}
                  </div>
                )}

                {/* Speak During Execution */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">Speak During Execution</p>
                    <p className="text-xs text-slate-500">Agent talks while the function runs</p>
                  </div>
                  <button
                    onClick={() => setLocalNode({
                      ...localNode, 
                      action_payload: {...(localNode.action_payload || {}), speak_during_execution: !localNode.action_payload?.speak_during_execution}
                    })}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.action_payload?.speak_during_execution ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.action_payload?.speak_during_execution ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* Global Node */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">Global Node</p>
                    <p className="text-xs text-slate-500">Allow other nodes jump to this node without edges</p>
                  </div>
                  <button
                    onClick={() => setLocalNode({...localNode, is_global: !localNode.is_global})}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.is_global ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.is_global ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>
            )}

            {/* Default Node Settings for other types */}
            {localNode.type !== 'CALL_TRANSFER' && localNode.type !== 'LOGIC_SPLIT' && localNode.type !== 'PRESS_DIGIT' && localNode.type !== 'AGENT_TRANSFER' && localNode.type !== 'SMS' && localNode.type !== 'EXTRACT_VARIABLE' && localNode.type !== 'ENDING' && localNode.type !== 'FUNCTION' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-slate-500" />
                <span className="text-sm font-medium text-slate-900">Node Settings</span>
              </div>

              {/* Skip Response */}
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">Skip Response</p>
                      <p className="text-xs text-slate-500">Jump to next node without waiting for user response</p>
                    </div>
                    <button
                      onClick={() => setLocalNode({...localNode, skip_response: !localNode.skip_response})}
                      className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.skip_response ? 'bg-emerald-500' : 'bg-slate-300'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.skip_response ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  {/* Global Node */}
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">Global Node</p>
                      <p className="text-xs text-slate-500">Allow other nodes jump to this node without edges</p>
                    </div>
                    <button
                      onClick={() => setLocalNode({...localNode, is_global: !localNode.is_global})}
                      className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.is_global ? 'bg-emerald-500' : 'bg-slate-300'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.is_global ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  {/* Block Interruptions */}
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">Block Interruptions</p>
                      <p className="text-xs text-slate-500">Users cannot interrupt while AI is speaking</p>
                    </div>
                    <button
                      onClick={() => setLocalNode({...localNode, block_interruptions: !localNode.block_interruptions})}
                      className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.block_interruptions ? 'bg-emerald-500' : 'bg-slate-300'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.block_interruptions ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  {/* LLM */}
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">LLM</p>
                      <p className="text-xs text-slate-500">Choose a different LLM for this node</p>
                    </div>
                    <button
                      onClick={() => setLocalNode({...localNode, custom_llm: !localNode.custom_llm})}
                      className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${localNode.custom_llm ? 'bg-emerald-500' : 'bg-slate-300'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${localNode.custom_llm ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

              {localNode.custom_llm && (
                <Select 
                  value={localNode.llm_model || 'gpt-4o-mini'} 
                  onValueChange={(v) => setLocalNode({...localNode, llm_model: v})}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-4o">GPT-4 Omni</SelectItem>
                    <SelectItem value="gpt-4o-mini">GPT-4 Omni Mini</SelectItem>
                    <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                    <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                  </SelectContent>
                </Select>
              )}

              {/* Node Knowledge Base */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-sm font-medium text-slate-900">Node Knowledge Base</p>
                <p className="text-xs text-slate-500">Add knowledge base to provide context to the agent.</p>
                <Button variant="outline" size="sm" className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </div>

              {/* Fine-tuning Examples */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-sm font-medium text-slate-900">Fine-tuning Examples</p>
                <p className="text-xs text-slate-500">Add example conversations to train your AI agent how to handle specific scenarios</p>
                <Button variant="outline" size="sm" className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </div>

              {/* Node Type */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <Label className="text-sm font-medium">Node Type</Label>
                <Select 
                  value={localNode.type} 
                  onValueChange={(v) => setLocalNode({...localNode, type: v})}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {NODE_TYPES.map(t => (
                      <SelectItem key={t.value} value={t.value}>
                        <div className="flex items-center gap-2">
                          <t.icon className="w-3.5 h-3.5" style={{ color: t.color }} />
                          {t.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {localNode.type === 'SMS' && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Action Type</Label>
                  <Input
                    value={localNode.action_type || ''}
                    onChange={(e) => setLocalNode({...localNode, action_type: e.target.value})}
                    placeholder="e.g. send_confirmation"
                    className="h-9 text-sm"
                  />
                </div>
              )}
            </div>
            )}
              </>
              ) : (
              <div className="flex flex-col h-full">
              <TestAgentPanel 
                agentId={agentId} 
                nodeTitle={localNode?.title} 
                nodeMessage={localNode?.message} 
              />
              </div>
              )}
              </div>

      <div className="p-3 border-t border-slate-200 space-y-2">
        <Button 
          size="sm" 
          className="w-full"
          disabled={isSaving}
          onClick={async () => {
            setIsSaving(true);
            await onUpdateNode(localNode);
            setIsSaving(false);
          }}
        >
          {isSaving ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              Saving...
            </>
          ) : 'Save Changes'}
        </Button>
        {!isStart && (
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full text-emerald-600 hover:text-emerald-700"
            onClick={() => onSetAsStart(localNode.id)}
          >
            Set as Start Node
          </Button>
        )}
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={() => onDeleteNode(localNode)}
        >
          <Trash2 className="w-3 h-3 mr-1" />
          Delete Node
        </Button>
      </div>
    </div>
  );
}

// SVG Connection Lines
function ConnectionLines({ transitions, nodes, tempConnection, startNodeId }) {
  const getNodeConnectorPosition = (nodeId, side = 'right', transitionIndex = 0) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return { x: 0, y: 0 };
    
    if (side === 'left') {
      // Input connector - fixed position on left side
      return { x: node.position_x || 0, y: (node.position_y || 0) + 32 };
    } else {
      // Output connector - position based on transition row
      const x = (node.position_x || 0) + 240;
      const y = (node.position_y || 0) + 120 + (transitionIndex * 36);
      return { x, y };
    }
  };

  const renderPath = (from, to, isTemp = false) => {
    const dx = to.x - from.x;
    const cp1x = from.x + Math.min(100, Math.abs(dx) / 2);
    const cp2x = to.x - Math.min(100, Math.abs(dx) / 2);
    
    return (
      <path
        d={`M ${from.x} ${from.y} C ${cp1x} ${from.y}, ${cp2x} ${to.y}, ${to.x} ${to.y}`}
        fill="none"
        stroke={isTemp ? '#8b5cf6' : '#d1d5db'}
        strokeWidth={isTemp ? 2 : 1.5}
        strokeDasharray={isTemp ? '5,5' : 'none'}
        markerEnd={isTemp ? '' : 'url(#arrow)'}
      />
    );
  };

  return (
    <svg className="absolute inset-0 pointer-events-none overflow-visible" style={{ width: '100%', height: '100%' }}>
      <defs>
        <marker
          id="arrow"
          markerWidth="8"
          markerHeight="8"
          refX="7"
          refY="4"
          orient="auto"
        >
          <path d="M 0 0 L 8 4 L 0 8 z" fill="#d1d5db" />
        </marker>
        <marker
          id="arrow-green"
          markerWidth="8"
          markerHeight="8"
          refX="7"
          refY="4"
          orient="auto"
        >
          <path d="M 0 0 L 8 4 L 0 8 z" fill="#10b981" />
        </marker>
      </defs>
      
      {/* Begin to Start Node connection */}
      {startNodeId && (() => {
        const startNode = nodes.find(n => n.id === startNodeId);
        if (startNode) {
          const from = { x: 270, y: 140 }; // Begin node output position
          const to = { x: startNode.position_x || 0, y: (startNode.position_y || 0) + 32 };
          return (
            <path
              d={`M ${from.x} ${from.y} C ${from.x + 80} ${from.y}, ${to.x - 80} ${to.y}, ${to.x} ${to.y}`}
              fill="none"
              stroke="#10b981"
              strokeWidth={2}
              strokeDasharray="5,5"
              markerEnd="url(#arrow-green)"
            />
          );
        }
        return null;
      })()}
      
      {transitions.filter(t => t.target_node_id).map((t) => {
        // Calculate transition index for correct Y position
        const sourceTransitions = transitions.filter(tr => tr.source_node_id === t.source_node_id);
        const transitionIndex = sourceTransitions.findIndex(tr => tr.id === t.id);
        
        const from = getNodeConnectorPosition(t.source_node_id, 'right', transitionIndex);
        const to = getNodeConnectorPosition(t.target_node_id, 'left');
        return <g key={t.id}>{renderPath(from, to)}</g>;
      })}
      
      {tempConnection && (
        <g>{renderPath(tempConnection.from, tempConnection.to, true)}</g>
      )}
    </svg>
  );
}

// Begin Node Card - displayed on canvas
function BeginNodeCard({ conversationStartMode, onModeChange, startNode, onConnectToStart }) {
  const [showModeSelect, setShowModeSelect] = useState(false);
  
  return (
    <div
      className="absolute select-none z-10 begin-node"
      style={{ left: 50, top: 100 }}
    >
      <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg min-w-[220px] text-white">
        {/* Header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/20">
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
            <Play className="w-3.5 h-3.5 text-white fill-white" />
          </div>
          <span className="text-sm font-semibold">Begin</span>
        </div>
        
        {/* Content */}
        <div className="p-3 space-y-2">
          <button
            onClick={() => setShowModeSelect(!showModeSelect)}
            className="w-full flex items-center justify-between p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
          >
            <div className="flex items-center gap-2">
              {conversationStartMode === 'AI_SPEAKS_FIRST' ? (
                <Bot className="w-4 h-4" />
              ) : (
                <MessageSquare className="w-4 h-4" />
              )}
              <span className="text-xs font-medium">
                {conversationStartMode === 'AI_SPEAKS_FIRST' ? 'AI speaks first' : 'User speaks first'}
              </span>
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${showModeSelect ? 'rotate-180' : ''}`} />
          </button>
          
          {showModeSelect && (
            <div className="space-y-1 animate-in fade-in slide-in-from-top-1 duration-150">
              <button
                onClick={() => { onModeChange('AI_SPEAKS_FIRST'); setShowModeSelect(false); }}
                className={`w-full flex items-center gap-2 p-2 rounded-lg text-xs transition-colors ${
                  conversationStartMode === 'AI_SPEAKS_FIRST' 
                    ? 'bg-white/30' 
                    : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                <span>AI speaks first</span>
              </button>
              <button
                onClick={() => { onModeChange('USER_SPEAKS_FIRST'); setShowModeSelect(false); }}
                className={`w-full flex items-center gap-2 p-2 rounded-lg text-xs transition-colors ${
                  conversationStartMode === 'USER_SPEAKS_FIRST' 
                    ? 'bg-white/30' 
                    : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>User speaks first</span>
              </button>
            </div>
          )}
          
          {startNode ? (
            <div className="flex items-center gap-2 p-2 bg-white/10 rounded-lg">
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
              <span className="text-[10px] truncate flex-1">→ {startNode.title}</span>
            </div>
          ) : (
            <div className="text-[10px] text-white/70 p-2 bg-white/10 rounded-lg">
              No start node connected
            </div>
          )}
        </div>
      </div>
      
      {/* Output Connector */}
      <div 
        className="absolute -right-1.5 top-10 w-3 h-3 bg-white rounded-full border-2 border-emerald-500 cursor-pointer hover:scale-125 transition-transform z-30"
        title="Connect to start node"
      />
    </div>
  );
}

// Main Editor Component
export default function RetellFlowEditor({ agentId, startNodeId, onStartNodeChange, conversationStartMode, onConversationStartModeChange, webhooks = [] }) {
  const [nodes, setNodes] = useState([]);
  const [transitions, setTransitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedTransition, setSelectedTransition] = useState(null);
  
  // Canvas state
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  
  // Drag state
  const [draggingNode, setDraggingNode] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // Connection state - now tracks transition ID instead of node ID
  const [connectingFromTransition, setConnectingFromTransition] = useState(null);
  const [tempConnection, setTempConnection] = useState(null);
  
  const canvasRef = useRef(null);

  // Keyboard event handler for Delete key
  useEffect(() => {
    const handleKeyDown = async (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNode) {
        // Don't delete if user is typing in an input
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        
        e.preventDefault();
        try {
          // Delete connected transitions
          const connected = transitions.filter(t => t.source_node_id === selectedNode.id || t.target_node_id === selectedNode.id);
          for (const t of connected) {
            await base44.entities.WorkflowTransition.delete(t.id);
          }
          await base44.entities.WorkflowNode.delete(selectedNode.id);
          setNodes(nodes.filter(n => n.id !== selectedNode.id));
          setTransitions(transitions.filter(t => t.source_node_id !== selectedNode.id && t.target_node_id !== selectedNode.id));
          if (startNodeId === selectedNode.id) onStartNodeChange(null);
          setSelectedNode(null);
          toast.success('Node deleted');
        } catch (err) {
          toast.error('Failed to delete node');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNode, nodes, transitions, startNodeId, onStartNodeChange]);

  useEffect(() => {
    if (agentId) loadData();
  }, [agentId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [nodesData, transitionsData] = await Promise.all([
        base44.entities.WorkflowNode.filter({ agent_id: agentId }),
        base44.entities.WorkflowTransition.filter({ agent_id: agentId })
      ]);
      
      // If no nodes exist, create a default Welcome node
      if (nodesData.length === 0) {
        console.log('No nodes found, creating default Welcome node...');
        const welcomeNode = await base44.entities.WorkflowNode.create({
          agent_id: agentId,
          type: 'CONVERSATION',
          title: 'Welcome',
          message: 'Hello! How can I help you today?',
          variables_to_collect: [],
          position_x: 350,
          position_y: 100
        });
        console.log('Welcome node created:', welcomeNode);
        setNodes([welcomeNode]);
        setTransitions([]);
        // Set this as the start node
        if (onStartNodeChange) {
          onStartNodeChange(welcomeNode.id);
        }
        toast.success('Welcome node created automatically');
      } else {
        setNodes(nodesData);
        setTransitions(transitionsData);
      }
    } catch (error) {
      console.error('Failed to load workflow:', error);
      toast.error('Failed to load workflow');
    } finally {
      setLoading(false);
    }
  };

  const getCanvasCoords = useCallback((clientX, clientY) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - offset.x) / scale,
      y: (clientY - rect.top - offset.y) / scale
    };
  }, [offset, scale]);

  // Add new node
  const handleAddNode = async (type) => {
    const typeInfo = NODE_TYPES.find(t => t.value === type);
    const newNode = {
      agent_id: agentId,
      type,
      title: typeInfo?.label || 'New Node',
      message: '',
      variables_to_collect: [],
      position_x: 200 + (nodes.length * 50) % 300,
      position_y: 150 + (nodes.length * 30) % 200
    };
    
    try {
      const created = await base44.entities.WorkflowNode.create(newNode);
      setNodes([...nodes, created]);
      if (nodes.length === 0) onStartNodeChange(created.id);
      setSelectedNode(created);
      setSelectedTransition(null);
      toast.success('Node added');
    } catch (error) {
      toast.error('Failed to add node');
    }
  };

  // Node dragging
  const handleDragStart = (node, e) => {
    const coords = getCanvasCoords(e.clientX, e.clientY);
    setDraggingNode(node);
    setDragOffset({
      x: coords.x - (node.position_x || 0),
      y: coords.y - (node.position_y || 0)
    });
  };

  // Canvas mouse events
  const handleMouseMove = (e) => {
    // Node dragging takes priority
    if (draggingNode) {
      const coords = getCanvasCoords(e.clientX, e.clientY);
      // Allow free placement without min constraints
      const newX = coords.x - dragOffset.x;
      const newY = coords.y - dragOffset.y;
      setNodes(prev => prev.map(n => 
        n.id === draggingNode.id ? { ...n, position_x: newX, position_y: newY } : n
      ));
      return; // Don't process panning while dragging
    }
    
    // Panning the canvas
    if (isPanning) {
      const dx = e.clientX - panStart.x;
      const dy = e.clientY - panStart.y;
      setOffset(prev => ({
        x: prev.x + dx,
        y: prev.y + dy
      }));
      setPanStart({ x: e.clientX, y: e.clientY });
      return;
    }

    // Drawing a connection line from transition connector
    if (connectingFromTransition) {
      const coords = getCanvasCoords(e.clientX, e.clientY);
      const fromNode = nodes.find(n => n.id === connectingFromTransition.source_node_id);
      if (fromNode) {
        // Calculate approximate Y position based on transition index
        const nodeTransitions = transitions.filter(t => t.source_node_id === fromNode.id);
        const transitionIndex = nodeTransitions.findIndex(t => t.id === connectingFromTransition.id);
        const baseY = (fromNode.position_y || 0) + 120 + (transitionIndex * 36);
        setTempConnection({
          from: { x: (fromNode.position_x || 0) + 240, y: baseY },
          to: coords
        });
      }
    }
  };

  const handleMouseUp = async (e) => {
    if (draggingNode) {
      const node = nodes.find(n => n.id === draggingNode.id);
      if (node) {
        try {
          await base44.entities.WorkflowNode.update(node.id, {
            position_x: Math.round(node.position_x),
            position_y: Math.round(node.position_y)
          });
        } catch (e) {
          console.error('Failed to save position');
        }
      }
      setDraggingNode(null);
      return;
    }
    if (isPanning) {
      setIsPanning(false);
      return;
    }
    if (connectingFromTransition) {
      // Check if we're over a node's input connector
      const coords = getCanvasCoords(e.clientX, e.clientY);
      const targetNode = nodes.find(n => {
        const nodeX = n.position_x || 0;
        const nodeY = n.position_y || 0;
        // Check if near the input connector (left side of node)
        const connectorX = nodeX;
        const connectorY = nodeY + 32;
        const distance = Math.sqrt(Math.pow(coords.x - connectorX, 2) + Math.pow(coords.y - connectorY, 2));
        return distance < 30 && n.id !== connectingFromTransition.source_node_id;
      });

      if (targetNode) {
        try {
          await base44.entities.WorkflowTransition.update(connectingFromTransition.id, {
            target_node_id: targetNode.id
          });
          setTransitions(transitions.map(t => 
            t.id === connectingFromTransition.id ? { ...t, target_node_id: targetNode.id } : t
          ));
          toast.success('Transition connected');
        } catch (err) {
          toast.error('Failed to connect transition');
        }
      }

      setConnectingFromTransition(null);
      setTempConnection(null);
    }
  };

  const handleCanvasClick = (e) => {
    // Only deselect if clicking on canvas background
    if (e.target === canvasRef.current || e.target.closest('.canvas-bg')) {
      setSelectedNode(null);
      setSelectedTransition(null);
    }
  };

  const handleCanvasMouseDown = (e) => {
    // Allow panning unless clicking on a node or interactive element
    const isNode = e.target.closest('.workflow-node');
    const isBeginNode = e.target.closest('.begin-node');
    const isInteractive = e.target.closest('button') || e.target.closest('input') || e.target.closest('select');
    
    if (!isNode && !isBeginNode && !isInteractive && (e.button === 0 || e.button === 1)) {
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
      e.preventDefault();
    }
  };

  // Connector click handler
  const handleConnectorClick = async (item, type) => {
    if (type === 'input' && connectingFromTransition) {
      // Connect the transition to target node
      const sourceNode = nodes.find(n => n.id === connectingFromTransition.source_node_id);
      if (sourceNode && item.id !== sourceNode.id) {
        try {
          await base44.entities.WorkflowTransition.update(connectingFromTransition.id, {
            target_node_id: item.id
          });
          setTransitions(transitions.map(t => 
            t.id === connectingFromTransition.id ? { ...t, target_node_id: item.id } : t
          ));
          toast.success('Transition connected');
        } catch (e) {
          toast.error('Failed to connect transition');
        }
      }
      setConnectingFromTransition(null);
      setTempConnection(null);
    } else if (type === 'transition') {
      setSelectedTransition(item);
      setSelectedNode(null);
    }
  };

  // Add transition from button - creates an unconnected transition first
  const handleAddTransition = async (node) => {
    try {
      const newTransition = await base44.entities.WorkflowTransition.create({
        agent_id: agentId,
        source_node_id: node.id,
        condition_type: 'DEFAULT',
        condition_label: '',
        priority: 0
      });
      setTransitions([...transitions, newTransition]);
      toast.success('Transition added');
    } catch (e) {
      console.error('Failed to add transition', e);
      toast.error('Failed to add transition');
    }
  };

  // Start dragging from a transition's connector dot
  const handleTransitionConnectorDrag = (transition, sourceNode, e) => {
    e.stopPropagation();
    e.preventDefault();
    console.log('Starting connection from transition:', transition.id);
    setConnectingFromTransition(transition);
    
    // Calculate initial line position
    const nodeTransitions = transitions.filter(t => t.source_node_id === sourceNode.id);
    const transitionIndex = nodeTransitions.findIndex(t => t.id === transition.id);
    const baseY = (sourceNode.position_y || 0) + 120 + (transitionIndex * 36);
    const coords = getCanvasCoords(e.clientX, e.clientY);
    
    setTempConnection({
      from: { x: (sourceNode.position_x || 0) + 240, y: baseY },
      to: coords
    });
  };

  // Update handlers
  const handleUpdateNode = async (nodeData) => {
    try {
      await base44.entities.WorkflowNode.update(nodeData.id, nodeData);
      setNodes(nodes.map(n => n.id === nodeData.id ? { ...n, ...nodeData } : n));
      toast.success('Node updated');
    } catch (e) {
      toast.error('Failed to update node');
    }
  };

  const handleUpdateTransition = async (transitionData) => {
    try {
      await base44.entities.WorkflowTransition.update(transitionData.id, transitionData);
      setTransitions(transitions.map(t => t.id === transitionData.id ? { ...t, ...transitionData } : t));
      toast.success('Transition updated');
    } catch (e) {
      toast.error('Failed to update transition');
    }
  };

  const handleDeleteNode = async (node) => {
    if (!confirm(`Delete "${node.title}"?`)) return;
    try {
      // Delete connected transitions
      const connected = transitions.filter(t => t.source_node_id === node.id || t.target_node_id === node.id);
      for (const t of connected) {
        await base44.entities.WorkflowTransition.delete(t.id);
      }
      await base44.entities.WorkflowNode.delete(node.id);
      setNodes(nodes.filter(n => n.id !== node.id));
      setTransitions(transitions.filter(t => t.source_node_id !== node.id && t.target_node_id !== node.id));
      if (startNodeId === node.id) onStartNodeChange(null);
      setSelectedNode(null);
      toast.success('Node deleted');
    } catch (e) {
      toast.error('Failed to delete node');
    }
  };

  const handleDeleteTransition = async (transition) => {
    try {
      await base44.entities.WorkflowTransition.delete(transition.id);
      setTransitions(transitions.filter(t => t.id !== transition.id));
      setSelectedTransition(null);
      toast.success('Transition deleted');
    } catch (e) {
      toast.error('Failed to delete transition');
    }
  };

  const handleZoom = (delta) => {
    setScale(Math.min(2, Math.max(0.25, scale + delta)));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[650px] bg-slate-50 rounded-xl">
        <div className="animate-spin w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const startNode = nodes.find(n => n.id === startNodeId);

  return (
    <div className="flex h-[650px] bg-slate-50 rounded-xl overflow-hidden border border-slate-200 w-full">
        {/* Node Palette */}
        <NodePalette onAddNode={handleAddNode} />
      
      {/* Canvas Area */}
      <div className="flex-1 relative overflow-hidden">
        {/* Toolbar */}
        <div className="absolute top-3 right-3 z-30 flex items-center gap-1 bg-white rounded-lg shadow-sm border border-slate-200 p-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleZoom(0.1)}>
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
          <span className="text-xs text-slate-500 w-10 text-center">{Math.round(scale * 100)}%</span>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleZoom(-0.1)}>
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          <div className="w-px h-4 bg-slate-200 mx-1" />
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setScale(1); setOffset({ x: 0, y: 0 }); }}>
            <Maximize2 className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* Hint */}
        {connectingFromTransition && (
          <div className="absolute top-3 left-3 z-30 bg-violet-100 text-violet-700 text-xs px-3 py-1.5 rounded-lg">
            Drag to another node's input connector to connect
          </div>
        )}

        {/* Canvas */}
        <div
          ref={canvasRef}
          className={`w-full h-full ${draggingNode ? 'cursor-grabbing' : isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
          style={{
            backgroundImage: 'radial-gradient(circle, #e2e8f0 1px, transparent 1px)',
            backgroundSize: `${20 * scale}px ${20 * scale}px`,
            backgroundPosition: `${offset.x}px ${offset.y}px`
          }}
          onClick={handleCanvasClick}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={(e) => {
            // If ctrl/cmd is held, zoom. Otherwise pan.
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              handleZoom(e.deltaY > 0 ? -0.05 : 0.05);
            } else {
              // Pan with scroll wheel
              e.preventDefault();
              setOffset(prev => ({
                x: prev.x - e.deltaX,
                y: prev.y - e.deltaY
              }));
            }
          }}
        >
          {/* Panning overlay to ensure clicks on empty space work */}
          <div className="canvas-bg absolute inset-0" />
          
          {/* Nodes & Lines Container */}
          <div
            className="absolute"
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
              transformOrigin: '0 0',
              width: '5000px',
              height: '5000px'
            }}
          >
            {/* Connection Lines */}
            <ConnectionLines 
              transitions={transitions} 
              nodes={nodes} 
              tempConnection={tempConnection}
              startNodeId={startNodeId}
            />
            
            {/* Begin Node */}
            <BeginNodeCard
              conversationStartMode={conversationStartMode || 'AI_SPEAKS_FIRST'}
              onModeChange={onConversationStartModeChange}
              startNode={startNode}
            />
            
            {/* Nodes */}
            {nodes.map((node) => (
              <FlowNodeCard
                key={node.id}
                node={node}
                isStart={startNodeId === node.id}
                isSelected={selectedNode?.id === node.id}
                transitions={transitions}
                allNodes={nodes}
                onSelect={(n) => { setSelectedNode(n); setSelectedTransition(null); }}
                onDragStart={handleDragStart}
                onConnectorClick={handleConnectorClick}
                onAddTransition={handleAddTransition}
                onTransitionConnectorDrag={handleTransitionConnectorDrag}
                onUpdateTransitionLabel={async (transitionId, label) => {
                  try {
                    await base44.entities.WorkflowTransition.update(transitionId, { condition_label: label });
                    setTransitions(transitions.map(t => t.id === transitionId ? { ...t, condition_label: label } : t));
                  } catch (e) {
                    toast.error('Failed to update label');
                  }
                }}
                onDeleteTransition={handleDeleteTransition}
                onUpdateNode={handleUpdateNode}
                scale={scale}
                webhooks={webhooks}
                />
            ))}
          </div>
        </div>

        {/* Empty State */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <MessageSquare className="w-10 h-10 mx-auto text-slate-300 mb-3" />
              <p className="text-slate-500 text-sm mb-1">No nodes yet</p>
              <p className="text-xs text-slate-400">Select a node type from the left panel</p>
            </div>
          </div>
        )}

        {/* Bottom toolbar */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-white rounded-lg shadow-sm border border-slate-200 px-3 py-1.5">
          <button className="text-slate-400 hover:text-slate-600">
            <GitBranch className="w-4 h-4" />
          </button>
          <button className="text-slate-400 hover:text-slate-600">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {/* Properties Panel */}
      {(selectedNode || selectedTransition) && (
        <PropertiesPanel
          selectedNode={selectedNode}
          selectedTransition={selectedTransition}
          nodes={nodes}
          onUpdateNode={handleUpdateNode}
          onUpdateTransition={handleUpdateTransition}
          onDeleteNode={handleDeleteNode}
          onDeleteTransition={handleDeleteTransition}
          onClose={() => { setSelectedNode(null); setSelectedTransition(null); }}
          onSetAsStart={onStartNodeChange}
          isStart={startNodeId === selectedNode?.id}
          conversationStartMode={conversationStartMode}
          agentId={agentId}
          webhooks={webhooks}
        />
      )}
    </div>
  );
}