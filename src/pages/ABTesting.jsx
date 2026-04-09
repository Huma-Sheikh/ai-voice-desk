import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { 
  FlaskConical, Plus, Play, Pause, Trophy, TrendingUp, 
  TrendingDown, BarChart3, Users, Phone, Calendar,
  Clock, Target, Percent, ArrowRight, X, Check, Bot
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function ABTesting() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const queryClient = useQueryClient();

  const [newTest, setNewTest] = useState({
    name: '',
    description: '',
    agent_a_id: '',
    agent_b_id: '',
    traffic_split: 50,
    min_calls: 100,
    kpis: ['conversion_rate', 'avg_duration', 'satisfaction']
  });

  const { data: tests = [], isLoading } = useQuery({
    queryKey: ['abTests'],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return [];
      return base44.entities.ABTest.filter({ sub_account_id: subAccountId }, '-created_date');
    }
  });

  const { data: agents = [] } = useQuery({
    queryKey: ['agents'],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return [];
      return base44.entities.AIAgent.filter({ sub_account_id: subAccountId });
    }
  });

  const createTestMutation = useMutation({
    mutationFn: async (data) => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      return base44.entities.ABTest.create({
        ...data,
        sub_account_id: subAccountId,
        status: 'draft',
        results_a: { total_calls: 0, conversions: 0, avg_duration: 0, satisfaction_score: 0, leads_captured: 0, appointments_booked: 0 },
        results_b: { total_calls: 0, conversions: 0, avg_duration: 0, satisfaction_score: 0, leads_captured: 0, appointments_booked: 0 }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['abTests']);
      setShowCreateModal(false);
      toast.success('A/B Test created');
      setNewTest({ name: '', description: '', agent_a_id: '', agent_b_id: '', traffic_split: 50, min_calls: 100, kpis: ['conversion_rate', 'avg_duration', 'satisfaction'] });
    }
  });

  const updateTestMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ABTest.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['abTests']);
      toast.success('Test updated');
    }
  });

  const startTest = (test) => {
    updateTestMutation.mutate({
      id: test.id,
      data: { status: 'running', start_date: new Date().toISOString() }
    });
  };

  const pauseTest = (test) => {
    updateTestMutation.mutate({
      id: test.id,
      data: { status: 'paused' }
    });
  };

  const completeTest = (test, winner) => {
    updateTestMutation.mutate({
      id: test.id,
      data: { status: 'completed', end_date: new Date().toISOString(), winner }
    });
  };

  const getAgentName = (id) => agents.find(a => a.id === id)?.name || 'Unknown Agent';

  const calculateWinProbability = (resultsA, resultsB) => {
    if (!resultsA?.total_calls || !resultsB?.total_calls) return { a: 50, b: 50 };
    const rateA = resultsA.conversions / resultsA.total_calls;
    const rateB = resultsB.conversions / resultsB.total_calls;
    const total = rateA + rateB;
    if (total === 0) return { a: 50, b: 50 };
    return {
      a: Math.round((rateA / total) * 100),
      b: Math.round((rateB / total) * 100)
    };
  };

  const statusColors = {
    draft: 'bg-slate-100 text-slate-600',
    running: 'bg-emerald-100 text-emerald-700',
    paused: 'bg-amber-100 text-amber-700',
    completed: 'bg-blue-100 text-blue-700'
  };

  return (
    <DashboardLayout currentPage="ABTesting">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <FlaskConical className="w-7 h-7 text-violet-600" />
              A/B Testing
            </h1>
            <p className="text-slate-600 mt-1">Compare agent versions and optimize performance</p>
          </div>
          <Button 
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            New A/B Test
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                  <FlaskConical className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{tests.length}</p>
                  <p className="text-sm text-slate-500">Total Tests</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <Play className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{tests.filter(t => t.status === 'running').length}</p>
                  <p className="text-sm text-slate-500">Running</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{tests.filter(t => t.status === 'completed').length}</p>
                  <p className="text-sm text-slate-500">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {tests.filter(t => t.winner === 'b').length}
                  </p>
                  <p className="text-sm text-slate-500">Improvements Found</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tests List */}
        <div className="space-y-4">
          {tests.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <FlaskConical className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No A/B Tests Yet</h3>
                <p className="text-slate-500 mb-6 max-w-md mx-auto">
                  Create your first A/B test to compare different agent configurations and find the best performing version.
                </p>
                <Button onClick={() => setShowCreateModal(true)} className="bg-violet-600 hover:bg-violet-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Test
                </Button>
              </CardContent>
            </Card>
          ) : (
            tests.map((test) => {
              const winProb = calculateWinProbability(test.results_a, test.results_b);
              const totalCalls = (test.results_a?.total_calls || 0) + (test.results_b?.total_calls || 0);
              const progress = Math.min((totalCalls / (test.min_calls * 2)) * 100, 100);

              return (
                <Card key={test.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                      {/* Test Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h3 className="font-semibold text-slate-900 text-lg">{test.name}</h3>
                          <Badge className={statusColors[test.status]}>
                            {test.status.charAt(0).toUpperCase() + test.status.slice(1)}
                          </Badge>
                          {test.winner !== 'none' && (
                            <Badge className="bg-emerald-100 text-emerald-700">
                              <Trophy className="w-3 h-3 mr-1" />
                              Winner: Version {test.winner.toUpperCase()}
                            </Badge>
                          )}
                        </div>
                        {test.description && (
                          <p className="text-sm text-slate-500 mb-3">{test.description}</p>
                        )}

                        {/* Variants */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                          <div className={`p-3 rounded-lg border-2 ${test.winner === 'a' ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-medium text-slate-500">Version A (Control)</span>
                              <span className="text-xs font-bold text-violet-600">{winProb.a}%</span>
                            </div>
                            <p className="font-medium text-slate-900 text-sm truncate">{getAgentName(test.agent_a_id)}</p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {test.results_a?.total_calls || 0}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {test.results_a?.leads_captured || 0}
                              </span>
                            </div>
                          </div>
                          <div className={`p-3 rounded-lg border-2 ${test.winner === 'b' ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-medium text-slate-500">Version B (Variant)</span>
                              <span className="text-xs font-bold text-violet-600">{winProb.b}%</span>
                            </div>
                            <p className="font-medium text-slate-900 text-sm truncate">{getAgentName(test.agent_b_id)}</p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {test.results_b?.total_calls || 0}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {test.results_b?.leads_captured || 0}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Progress */}
                        {test.status === 'running' && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs text-slate-500">
                              <span>{totalCalls} calls collected</span>
                              <span>Goal: {test.min_calls * 2}</span>
                            </div>
                            <Progress value={progress} className="h-2" />
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-row lg:flex-col gap-2">
                        {test.status === 'draft' && (
                          <Button onClick={() => startTest(test)} className="bg-emerald-600 hover:bg-emerald-700 flex-1 lg:flex-none">
                            <Play className="w-4 h-4 mr-1" />
                            Start
                          </Button>
                        )}
                        {test.status === 'running' && (
                          <>
                            <Button variant="outline" onClick={() => pauseTest(test)} className="flex-1 lg:flex-none">
                              <Pause className="w-4 h-4 mr-1" />
                              Pause
                            </Button>
                            <Button 
                              variant="outline" 
                              onClick={() => setSelectedTest(test)}
                              className="flex-1 lg:flex-none"
                            >
                              <Trophy className="w-4 h-4 mr-1" />
                              End Test
                            </Button>
                          </>
                        )}
                        {test.status === 'paused' && (
                          <Button onClick={() => startTest(test)} className="bg-emerald-600 hover:bg-emerald-700 flex-1 lg:flex-none">
                            <Play className="w-4 h-4 mr-1" />
                            Resume
                          </Button>
                        )}
                        <Button variant="outline" onClick={() => setSelectedTest(test)} className="flex-1 lg:flex-none">
                          <BarChart3 className="w-4 h-4 mr-1" />
                          Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>

      {/* Create Test Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-violet-600" />
              Create New A/B Test
            </DialogTitle>
            <DialogDescription>
              Compare two agent configurations to find the best performer
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            <div className="space-y-2">
              <Label>Test Name</Label>
              <Input
                value={newTest.name}
                onChange={(e) => setNewTest({ ...newTest, name: e.target.value })}
                placeholder="e.g., Greeting optimization test"
              />
            </div>

            <div className="space-y-2">
              <Label>Description (optional)</Label>
              <Textarea
                value={newTest.description}
                onChange={(e) => setNewTest({ ...newTest, description: e.target.value })}
                placeholder="Describe what you're testing..."
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Version A (Control)</Label>
                <Select 
                  value={newTest.agent_a_id} 
                  onValueChange={(v) => setNewTest({ ...newTest, agent_a_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select agent" />
                  </SelectTrigger>
                  <SelectContent>
                    {agents.map(agent => (
                      <SelectItem key={agent.id} value={agent.id}>
                        {agent.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Version B (Variant)</Label>
                <Select 
                  value={newTest.agent_b_id} 
                  onValueChange={(v) => setNewTest({ ...newTest, agent_b_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select agent" />
                  </SelectTrigger>
                  <SelectContent>
                    {agents.map(agent => (
                      <SelectItem key={agent.id} value={agent.id}>
                        {agent.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <Label>Traffic Split</Label>
              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-500 w-24">A: {100 - newTest.traffic_split}%</span>
                <Slider 
                  value={[newTest.traffic_split]} 
                  onValueChange={([v]) => setNewTest({ ...newTest, traffic_split: v })}
                  max={100}
                  step={5}
                  className="flex-1"
                />
                <span className="text-sm text-slate-500 w-24 text-right">B: {newTest.traffic_split}%</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Minimum Calls Before Conclusion</Label>
              <Input
                type="number"
                value={newTest.min_calls}
                onChange={(e) => setNewTest({ ...newTest, min_calls: parseInt(e.target.value) || 100 })}
                min={50}
              />
              <p className="text-xs text-slate-500">Total calls needed: {newTest.min_calls * 2}</p>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => createTestMutation.mutate(newTest)}
                disabled={!newTest.name || !newTest.agent_a_id || !newTest.agent_b_id}
                className="bg-violet-600 hover:bg-violet-700"
              >
                Create Test
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Test Details Modal */}
      <Dialog open={!!selectedTest} onOpenChange={() => setSelectedTest(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedTest && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedTest.name}</DialogTitle>
                <DialogDescription>{selectedTest.description}</DialogDescription>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Comparison */}
                <div className="grid grid-cols-2 gap-4">
                  <Card className={selectedTest.winner === 'a' ? 'ring-2 ring-emerald-500' : ''}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center justify-between">
                        Version A
                        {selectedTest.winner === 'a' && <Trophy className="w-4 h-4 text-emerald-600" />}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="font-medium">{getAgentName(selectedTest.agent_a_id)}</p>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <p className="text-slate-500">Calls</p>
                          <p className="font-semibold">{selectedTest.results_a?.total_calls || 0}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Conversions</p>
                          <p className="font-semibold">{selectedTest.results_a?.conversions || 0}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Avg Duration</p>
                          <p className="font-semibold">{Math.round(selectedTest.results_a?.avg_duration || 0)}s</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Satisfaction</p>
                          <p className="font-semibold">{selectedTest.results_a?.satisfaction_score || 0}%</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className={selectedTest.winner === 'b' ? 'ring-2 ring-emerald-500' : ''}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center justify-between">
                        Version B
                        {selectedTest.winner === 'b' && <Trophy className="w-4 h-4 text-emerald-600" />}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="font-medium">{getAgentName(selectedTest.agent_b_id)}</p>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <p className="text-slate-500">Calls</p>
                          <p className="font-semibold">{selectedTest.results_b?.total_calls || 0}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Conversions</p>
                          <p className="font-semibold">{selectedTest.results_b?.conversions || 0}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Avg Duration</p>
                          <p className="font-semibold">{Math.round(selectedTest.results_b?.avg_duration || 0)}s</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Satisfaction</p>
                          <p className="font-semibold">{selectedTest.results_b?.satisfaction_score || 0}%</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* End Test Actions */}
                {selectedTest.status === 'running' && (
                  <div className="flex gap-3 pt-4 border-t">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => {
                        completeTest(selectedTest, 'a');
                        setSelectedTest(null);
                      }}
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Declare A Winner
                    </Button>
                    <Button 
                      className="flex-1 bg-violet-600 hover:bg-violet-700"
                      onClick={() => {
                        completeTest(selectedTest, 'b');
                        setSelectedTest(null);
                      }}
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Declare B Winner
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}