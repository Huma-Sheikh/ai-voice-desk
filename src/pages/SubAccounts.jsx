import React, { useState, useEffect } from 'react';
import { 
  Building2, Plus, Settings, Users, Phone, BarChart3,
  ChevronRight, MoreHorizontal, Edit2, Trash2, Crown,
  CheckCircle2, Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export default function SubAccounts() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAccount, setNewAccount] = useState({
    name: '',
    description: ''
  });
  const queryClient = useQueryClient();

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ['subAccounts'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.SubAccount.filter({ owner_id: user.id });
    },
    initialData: []
  });

  const { data: agentsCount = {} } = useQuery({
    queryKey: ['agentsCount'],
    queryFn: async () => {
      const allAgents = await base44.entities.AIAgent.list();
      const counts = {};
      allAgents.forEach(agent => {
        counts[agent.sub_account_id] = (counts[agent.sub_account_id] || 0) + 1;
      });
      return counts;
    },
    initialData: {}
  });

  const createAccountMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      return base44.entities.SubAccount.create({
        name: data.name,
        description: data.description,
        owner_id: user.id,
        status: 'active',
        integrations: {}
      });
    },
    onSuccess: (newAccount) => {
      queryClient.invalidateQueries(['subAccounts']);
      toast.success('Sub-account created successfully!');
      localStorage.setItem('currentSubAccountId', newAccount.id);
      window.location.reload();
    },
    onError: (error) => {
      toast.error('Failed to create sub-account: ' + error.message);
    }
  });

  const deleteAccountMutation = useMutation({
    mutationFn: (id) => base44.entities.SubAccount.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['subAccounts']);
      toast.success('Sub-account deleted');
    }
  });

  return (
    <DashboardLayout currentPage="SubAccounts">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Sub-Accounts</h1>
            <p className="text-slate-600">Manage multiple companies under one master account</p>
          </div>
          <Button 
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Sub-Account
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{accounts.length}</p>
                  <p className="text-sm text-slate-500">Total Accounts</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{accounts.filter(a => a.status === 'active').length}</p>
                  <p className="text-sm text-slate-500">Active</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Accounts List */}
        <div className="space-y-4">
          {accounts.map((account, idx) => (
            <Card key={account.id} className={idx === 0 ? 'border-violet-200 bg-violet-50/30' : ''}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                      {account.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-slate-900">{account.name}</h3>
                        {idx === 0 && (
                          <Badge className="bg-amber-100 text-amber-700">
                            <Crown className="w-3 h-3 mr-1" />
                            Primary
                          </Badge>
                        )}
                        <Badge className="bg-emerald-100 text-emerald-700">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          {account.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-500">
                        {account.description && (
                          <span className="flex items-center gap-1">
                            <Building2 className="w-4 h-4" />
                            {account.description}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {agentsCount[account.id] || 0} agents
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          Created {new Date(account.created_date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Button 
                      variant="outline"
                      onClick={() => {
                        localStorage.setItem('currentSubAccountId', account.id);
                        window.location.reload();
                      }}
                    >
                      Switch
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Edit2 className="w-4 h-4 mr-2" />
                          Edit Settings
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Settings className="w-4 h-4 mr-2" />
                          Manage Access
                        </DropdownMenuItem>
                        {idx !== 0 && (
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => {
                              if (confirm(`Delete ${account.name}?`)) {
                                deleteAccountMutation.mutate(account.id);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete Account
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Info Card */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-200 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5 text-blue-700" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900 mb-1">Why use sub-accounts?</h3>
                <p className="text-blue-700 text-sm">
                  Sub-accounts allow you to manage multiple companies separately while maintaining centralized billing. 
                  Each account has its own phone numbers, AI agents, calls, and settings. Perfect for agencies or businesses managing multiple brands.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Create Modal */}
        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Sub-Account</DialogTitle>
              <DialogDescription>Set up a new company account</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Sub-Account Name <span className="text-red-500">*</span></Label>
                <Input
                  value={newAccount.name}
                  onChange={(e) => setNewAccount({...newAccount, name: e.target.value})}
                  placeholder="e.g., Acme Healthcare"
                />
              </div>
              <div className="space-y-2">
                <Label>Description (Optional)</Label>
                <Input
                  value={newAccount.description}
                  onChange={(e) => setNewAccount({...newAccount, description: e.target.value})}
                  placeholder="e.g., Healthcare services"
                />
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button 
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
                  onClick={() => {
                    createAccountMutation.mutate(newAccount);
                    setShowCreateModal(false);
                    setNewAccount({ name: '', description: '' });
                  }}
                  disabled={!newAccount.name}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Account
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}