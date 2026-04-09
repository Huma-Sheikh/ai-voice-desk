import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  History, RotateCcw, Eye, Clock, User, ChevronDown, 
  ChevronUp, Check, X, FileText, Save
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

export default function AgentVersionHistory({ agent, onRestore }) {
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [showCompare, setShowCompare] = useState(false);
  const [expandedVersion, setExpandedVersion] = useState(null);
  const queryClient = useQueryClient();

  const { data: versions = [], isLoading } = useQuery({
    queryKey: ['agentVersions', agent?.id],
    queryFn: async () => {
      if (!agent?.id) return [];
      return base44.entities.AgentVersion.filter(
        { agent_id: agent.id },
        '-version_number'
      );
    },
    enabled: !!agent?.id
  });

  const createVersionMutation = useMutation({
    mutationFn: async (versionName) => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      const nextVersion = versions.length > 0 ? Math.max(...versions.map(v => v.version_number)) + 1 : 1;
      
      // Create snapshot of current agent config
      const snapshot = { ...agent };
      delete snapshot.id;
      delete snapshot.created_date;
      delete snapshot.updated_date;
      delete snapshot.created_by;

      return base44.entities.AgentVersion.create({
        agent_id: agent.id,
        sub_account_id: subAccountId,
        version_number: nextVersion,
        version_name: versionName || `Version ${nextVersion}`,
        snapshot,
        is_active: true,
        change_summary: 'Manual save'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['agentVersions', agent?.id]);
      toast.success('Version saved');
    }
  });

  const restoreVersionMutation = useMutation({
    mutationFn: async (version) => {
      await base44.entities.AIAgent.update(agent.id, version.snapshot);
      // Mark this version as active
      await Promise.all(versions.map(v => 
        base44.entities.AgentVersion.update(v.id, { is_active: v.id === version.id })
      ));
      return version;
    },
    onSuccess: (version) => {
      queryClient.invalidateQueries(['agents']);
      queryClient.invalidateQueries(['agentVersions', agent?.id]);
      toast.success(`Restored to ${version.version_name || `Version ${version.version_number}`}`);
      if (onRestore) onRestore();
    }
  });

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getChanges = (snapshot, prevSnapshot) => {
    if (!prevSnapshot) return ['Initial version'];
    const changes = [];
    
    const checkFields = ['name', 'role', 'greeting', 'system_prompt', 'tone', 'voice_id', 'language'];
    checkFields.forEach(field => {
      if (snapshot[field] !== prevSnapshot[field]) {
        changes.push(`${field.replace('_', ' ')} changed`);
      }
    });
    
    return changes.length > 0 ? changes : ['Minor changes'];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-violet-600" />
          <h3 className="font-semibold text-slate-900">Version History</h3>
        </div>
        <Button 
          size="sm" 
          onClick={() => {
            const name = prompt('Version name (optional):');
            createVersionMutation.mutate(name);
          }}
          className="bg-violet-600 hover:bg-violet-700"
        >
          <Save className="w-4 h-4 mr-1" />
          Save Version
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-slate-500">Loading versions...</div>
      ) : versions.length === 0 ? (
        <div className="text-center py-8 bg-slate-50 rounded-lg">
          <History className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500 mb-3">No versions saved yet</p>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => createVersionMutation.mutate()}
          >
            Save First Version
          </Button>
        </div>
      ) : (
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-2">
            {versions.map((version, idx) => {
              const prevVersion = versions[idx + 1];
              const changes = getChanges(version.snapshot, prevVersion?.snapshot);
              const isExpanded = expandedVersion === version.id;

              return (
                <Collapsible
                  key={version.id}
                  open={isExpanded}
                  onOpenChange={() => setExpandedVersion(isExpanded ? null : version.id)}
                >
                  <div className={`border rounded-lg transition-all ${version.is_active ? 'border-violet-300 bg-violet-50' : 'border-slate-200 bg-white'}`}>
                    <CollapsibleTrigger className="w-full">
                      <div className="p-3 flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${version.is_active ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                          {version.version_number}
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-slate-900 text-sm truncate">
                              {version.version_name || `Version ${version.version_number}`}
                            </p>
                            {version.is_active && (
                              <Badge className="bg-violet-100 text-violet-700 text-xs">Active</Badge>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(version.created_date)}
                          </p>
                        </div>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </div>
                    </CollapsibleTrigger>
                    
                    <CollapsibleContent>
                      <div className="px-3 pb-3 pt-0 border-t border-slate-100">
                        <div className="mt-3 space-y-3">
                          {/* Changes */}
                          <div>
                            <p className="text-xs font-medium text-slate-500 mb-1">Changes:</p>
                            <div className="flex flex-wrap gap-1">
                              {changes.map((change, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {change}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          {/* Snapshot Preview */}
                          <div>
                            <p className="text-xs font-medium text-slate-500 mb-1">Configuration:</p>
                            <div className="bg-slate-50 rounded p-2 text-xs space-y-1">
                              <p><span className="text-slate-500">Name:</span> {version.snapshot.name}</p>
                              <p><span className="text-slate-500">Role:</span> {version.snapshot.role}</p>
                              <p><span className="text-slate-500">Tone:</span> {version.snapshot.tone}</p>
                              <p><span className="text-slate-500">Language:</span> {version.snapshot.language}</p>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1"
                              onClick={() => setSelectedVersion(version)}
                            >
                              <Eye className="w-3 h-3 mr-1" />
                              View
                            </Button>
                            {!version.is_active && (
                              <Button
                                size="sm"
                                className="flex-1 bg-violet-600 hover:bg-violet-700"
                                onClick={() => restoreVersionMutation.mutate(version)}
                              >
                                <RotateCcw className="w-3 h-3 mr-1" />
                                Restore
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              );
            })}
          </div>
        </ScrollArea>
      )}

      {/* View Version Modal */}
      <Dialog open={!!selectedVersion} onOpenChange={() => setSelectedVersion(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedVersion && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {selectedVersion.version_name || `Version ${selectedVersion.version_number}`}
                </DialogTitle>
                <DialogDescription>
                  Created on {formatDate(selectedVersion.created_date)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Name</p>
                    <p className="text-slate-900">{selectedVersion.snapshot.name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Role</p>
                    <p className="text-slate-900">{selectedVersion.snapshot.role}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Tone</p>
                    <p className="text-slate-900">{selectedVersion.snapshot.tone}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Language</p>
                    <p className="text-slate-900">{selectedVersion.snapshot.language}</p>
                  </div>
                </div>

                {selectedVersion.snapshot.greeting && (
                  <div>
                    <p className="text-sm font-medium text-slate-500 mb-1">Greeting</p>
                    <p className="text-slate-900 bg-slate-50 p-3 rounded-lg text-sm">
                      {selectedVersion.snapshot.greeting}
                    </p>
                  </div>
                )}

                {selectedVersion.snapshot.system_prompt && (
                  <div>
                    <p className="text-sm font-medium text-slate-500 mb-1">System Prompt</p>
                    <p className="text-slate-900 bg-slate-50 p-3 rounded-lg text-sm whitespace-pre-wrap max-h-48 overflow-y-auto">
                      {selectedVersion.snapshot.system_prompt}
                    </p>
                  </div>
                )}

                {!selectedVersion.is_active && (
                  <div className="flex gap-3 pt-4 border-t">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setSelectedVersion(null)}
                    >
                      Close
                    </Button>
                    <Button
                      className="flex-1 bg-violet-600 hover:bg-violet-700"
                      onClick={() => {
                        restoreVersionMutation.mutate(selectedVersion);
                        setSelectedVersion(null);
                      }}
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Restore This Version
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}