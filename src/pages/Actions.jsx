import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
  ArrowLeft, Plus, Calendar, Phone, Mail, MessageSquare, 
  Database, Code, Zap, Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

export default function Actions() {
  const [selectedAction, setSelectedAction] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const actionTypes = [
    { id: 'booking', name: 'Real-Time Booking', icon: Calendar, count: 3, color: 'violet' },
    { id: 'transfer', name: 'Call Transfer', icon: Phone, count: 2, color: 'blue' },
    { id: 'extractor', name: 'Information Extractor', icon: Database, count: 1, color: 'emerald' },
    { id: 'evaluation', name: 'Custom Evaluations', icon: Code, count: 0, color: 'amber' },
    { id: 'sms', name: 'Send SMS', icon: MessageSquare, count: 1, color: 'pink' },
    { id: 'custom', name: 'Custom Action', icon: Zap, count: 0, color: 'indigo' },
  ];

  const actions = [
    {
      id: 1,
      type: 'booking',
      name: 'Appointment Booking',
      description: 'Books appointments directly in Google Calendar',
      status: 'active',
      uses: 145,
    },
    {
      id: 2,
      type: 'transfer',
      name: 'Transfer to Support',
      description: 'Transfers calls to support team for complex issues',
      status: 'active',
      uses: 23,
    },
    {
      id: 3,
      type: 'sms',
      name: 'Confirmation SMS',
      description: 'Sends SMS confirmation after booking',
      status: 'active',
      uses: 89,
    },
  ];

  const filteredActions = selectedAction 
    ? actions.filter(a => a.type === selectedAction)
    : actions;

  const searchedActions = filteredActions.filter(a => 
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout currentPage="Actions">
      <div className="flex gap-6">
        {/* Left Sidebar - Action Types */}
        <div className="w-64 space-y-2">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Actions</h2>
            <p className="text-sm text-slate-600">Manage your AI actions</p>
          </div>

          <div className="space-y-1">
            <button
              onClick={() => setSelectedAction(null)}
              className={`w-full flex items-center justify-between p-3 rounded-lg transition-all ${
                selectedAction === null
                  ? 'bg-violet-50 text-violet-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span className="font-medium">All Actions</span>
              <Badge className="bg-slate-100 text-slate-700">
                {actions.length}
              </Badge>
            </button>

            {actionTypes.map(type => (
              <button
                key={type.id}
                onClick={() => setSelectedAction(type.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                  selectedAction === type.id
                    ? `bg-${type.color}-50 text-${type.color}-700`
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <type.icon className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm font-medium flex-1 text-left truncate">
                  {type.name}
                </span>
                <Badge className={`bg-${type.color}-100 text-${type.color}-700`}>
                  {type.count}
                </Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search actions..."
                className="pl-10"
              />
            </div>
            <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add Action
            </Button>
          </div>

          {/* Actions List */}
          {searchedActions.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {selectedAction ? "No actions in this category" : "No actions yet"}
                </h3>
                <p className="text-slate-600 mb-6">
                  {selectedAction 
                    ? `Create your first ${actionTypes.find(t => t.id === selectedAction)?.name} action`
                    : "Add a new action using the button above"}
                </p>
                <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Action
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {searchedActions.map(action => {
                const actionType = actionTypes.find(t => t.id === action.type);
                const Icon = actionType?.icon || Zap;
                
                return (
                  <Card key={action.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4 flex-1">
                          <div className={`w-12 h-12 rounded-xl bg-${actionType?.color}-100 flex items-center justify-center flex-shrink-0`}>
                            <Icon className={`w-6 h-6 text-${actionType?.color}-600`} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-1">
                              <h3 className="font-semibold text-slate-900">{action.name}</h3>
                              <Badge className="bg-emerald-100 text-emerald-700">
                                {action.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-600 mb-3">{action.description}</p>
                            <div className="flex items-center gap-4 text-sm text-slate-500">
                              <span className="flex items-center gap-1">
                                <Zap className="w-4 h-4" />
                                {action.uses} uses
                              </span>
                              <span className="flex items-center gap-1">
                                <Badge variant="outline" className="text-xs">
                                  {actionType?.name}
                                </Badge>
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            Configure
                          </Button>
                          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-600">
                            •••
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}