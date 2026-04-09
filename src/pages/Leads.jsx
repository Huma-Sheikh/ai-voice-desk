import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Users, Search, Download, Plus, Mail,
  Star, Flame, Thermometer, MoreHorizontal,
  Edit2, Trash2, PhoneCall, Send, Tag, Clock, Loader2, X
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { toast } from 'sonner';

export default function Leads() {
  const [scoreFilter, setScoreFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const subAccountId = localStorage.getItem('currentSubAccountId');
  const queryClient = useQueryClient();

  const { data: leadsData = [], isLoading } = useQuery({
    queryKey: ['leads', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return await base44.entities.Lead.filter({ sub_account_id: subAccountId }, '-created_date');
    },
    enabled: !!subAccountId
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Lead.create({ ...data, sub_account_id: subAccountId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      toast.success('Lead created successfully');
      setShowAddModal(false);
    },
    onError: (err) => toast.error('Failed to create lead: ' + err.message)
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Lead.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      toast.success('Lead updated successfully');
      setEditingLead(null);
    },
    onError: (err) => toast.error('Failed to update lead: ' + err.message)
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Lead.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      toast.success('Lead deleted successfully');
    },
    onError: (err) => toast.error('Failed to delete lead: ' + err.message)
  });

  // Map interest_level to score display
  const mapInterestToScore = (interest) => {
    if (interest === 'high') return 'hot';
    if (interest === 'medium') return 'warm';
    if (interest === 'low') return 'cold';
    return interest || 'warm';
  };

  const leads = leadsData.map(l => ({
    id: l.id,
    name: l.name,
    email: l.email || '',
    phone: l.phone || '',
    company: l.company || '',
    score: mapInterestToScore(l.interest_level),
    interest_level: l.interest_level,
    status: l.status || 'new',
    source: l.source || 'other',
    capturedAt: l.created_date ? new Date(l.created_date).toLocaleString() : 'N/A',
    notes: l.notes || '',
    tags: l.tags || [],
    agent_id: l.agent_id,
    conversation_id: l.conversation_id
  }));

  const filteredLeads = leads.filter(lead => {
    const matchesScore = scoreFilter === 'all' || lead.score === scoreFilter;
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesSearch = searchQuery === '' || 
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.phone.includes(searchQuery);
    return matchesScore && matchesStatus && matchesSearch;
  });

  const getScoreBadge = (score) => {
    switch (score) {
      case 'hot':
        return (
          <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
            <Flame className="w-3 h-3 mr-1" />
            Hot
          </Badge>
        );
      case 'warm':
        return (
          <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">
            <Thermometer className="w-3 h-3 mr-1" />
            Warm
          </Badge>
        );
      case 'cold':
        return (
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
            <Star className="w-3 h-3 mr-1" />
            Cold
          </Badge>
        );
      default:
        return <Badge variant="outline">{score}</Badge>;
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      new: { color: 'bg-emerald-100 text-emerald-700', label: 'New' },
      contacted: { color: 'bg-blue-100 text-blue-700', label: 'Contacted' },
      qualified: { color: 'bg-violet-100 text-violet-700', label: 'Qualified' },
      converted: { color: 'bg-green-100 text-green-700', label: 'Converted' },
      lost: { color: 'bg-slate-100 text-slate-700', label: 'Lost' }
    };
    const config = statusConfig[status] || statusConfig.new;
    return <Badge className={`${config.color} hover:${config.color}`}>{config.label}</Badge>;
  };

  const scoreStats = {
    hot: leadsData.filter(l => l.interest_level === 'high').length,
    warm: leadsData.filter(l => l.interest_level === 'medium').length,
    cold: leadsData.filter(l => l.interest_level === 'low').length,
  };

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Email', 'Phone', 'Company', 'Status', 'Interest', 'Source', 'Notes', 'Created'].join(','),
      ...leads.map(l => [
        l.name, l.email, l.phone, l.company, l.status, l.interest_level, l.source, l.notes, l.capturedAt
      ].map(v => `"${v || ''}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Leads exported successfully');
  };

  return (
    <DashboardLayout currentPage="Leads">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
            <p className="text-slate-600">Manage leads captured by your AI agents</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleExport} disabled={leads.length === 0}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button 
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
              onClick={() => setShowAddModal(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Lead
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                  <Users className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{leadsData.length}</p>
                  <p className="text-sm text-slate-500">Total Leads</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{scoreStats.hot}</p>
                  <p className="text-sm text-slate-500">Hot Leads</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Thermometer className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{scoreStats.warm}</p>
                  <p className="text-sm text-slate-500">Warm Leads</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Star className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{scoreStats.cold}</p>
                  <p className="text-sm text-slate-500">Cold Leads</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Search leads by name, email, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={scoreFilter} onValueChange={setScoreFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Interest" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Interest</SelectItem>
              <SelectItem value="hot">Hot</SelectItem>
              <SelectItem value="warm">Warm</SelectItem>
              <SelectItem value="cold">Cold</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
              <SelectItem value="lost">Lost</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Leads Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contact</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Interest</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead>Captured</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading leads...
                  </TableCell></TableRow>
                ) : filteredLeads.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-slate-500">
                    {leads.length === 0 ? 'No leads yet. Add your first lead!' : 'No leads match your filters'}
                  </TableCell></TableRow>
                ) : filteredLeads.map((lead) => (
                  <TableRow key={lead.id} className="hover:bg-slate-50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-medium">
                          {lead.name ? lead.name.split(' ').map(n => n[0]).join('').slice(0, 2) : '?'}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{lead.name || 'Unknown'}</p>
                          {lead.email && (
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                              <Mail className="w-3 h-3" />
                              {lead.email}
                            </div>
                          )}
                          {lead.phone && (
                            <p className="text-sm text-slate-500">{lead.phone}</p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-slate-900">{lead.company || '-'}</p>
                      <p className="text-xs text-slate-500 capitalize">{lead.source?.replace('_', ' ')}</p>
                    </TableCell>
                    <TableCell>
                      {getScoreBadge(lead.score)}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(lead.status)}
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-600 max-w-[200px] truncate">{lead.notes || '-'}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-slate-500">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">{lead.capturedAt}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {lead.phone && (
                          <Button variant="ghost" size="icon" onClick={() => window.open(`tel:${lead.phone}`)}>
                            <PhoneCall className="w-4 h-4" />
                          </Button>
                        )}
                        {lead.email && (
                          <Button variant="ghost" size="icon" onClick={() => window.open(`mailto:${lead.email}`)}>
                            <Send className="w-4 h-4" />
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditingLead(lead)}>
                              <Edit2 className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => {
                                if (confirm('Are you sure you want to delete this lead?')) {
                                  deleteMutation.mutate(lead.id);
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Add/Edit Lead Modal */}
        <Dialog open={showAddModal || !!editingLead} onOpenChange={(open) => {
          if (!open) {
            setShowAddModal(false);
            setEditingLead(null);
          }
        }}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingLead ? 'Edit Lead' : 'Add New Lead'}</DialogTitle>
            </DialogHeader>
            <LeadForm 
              initialData={editingLead}
              onSave={(data) => {
                if (editingLead) {
                  updateMutation.mutate({ id: editingLead.id, data });
                } else {
                  createMutation.mutate(data);
                }
              }}
              onCancel={() => {
                setShowAddModal(false);
                setEditingLead(null);
              }}
              isLoading={createMutation.isPending || updateMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

function LeadForm({ initialData, onSave, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    company: initialData?.company || '',
    interest_level: initialData?.interest_level || 'medium',
    status: initialData?.status || 'new',
    source: initialData?.source || 'other',
    notes: initialData?.notes || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Name is required');
      return;
    }
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Name <span className="text-red-500">*</span></Label>
          <Input 
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            placeholder="John Doe"
          />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input 
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            placeholder="john@example.com"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Phone</Label>
          <Input 
            value={formData.phone}
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
            placeholder="+1 555 123 4567"
          />
        </div>
        <div className="space-y-2">
          <Label>Company</Label>
          <Input 
            value={formData.company}
            onChange={(e) => setFormData({...formData, company: e.target.value})}
            placeholder="Acme Corp"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Interest Level</Label>
          <Select value={formData.interest_level} onValueChange={(v) => setFormData({...formData, interest_level: v})}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">🔥 Hot</SelectItem>
              <SelectItem value="medium">🌡️ Warm</SelectItem>
              <SelectItem value="low">❄️ Cold</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={formData.status} onValueChange={(v) => setFormData({...formData, status: v})}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
              <SelectItem value="lost">Lost</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Source</Label>
        <Select value={formData.source} onValueChange={(v) => setFormData({...formData, source: v})}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="phone_call">Phone Call</SelectItem>
            <SelectItem value="website_widget">Website Widget</SelectItem>
            <SelectItem value="demo">Demo</SelectItem>
            <SelectItem value="referral">Referral</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Notes</Label>
        <Textarea 
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          rows={3}
          placeholder="Additional information about this lead..."
        />
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button 
          type="submit"
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
          disabled={isLoading || !formData.name}
        >
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {initialData ? 'Update Lead' : 'Create Lead'}
        </Button>
      </div>
    </form>
  );
}