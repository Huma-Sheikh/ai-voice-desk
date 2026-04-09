import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Search, ExternalLink, Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import IntegrationSetup from '@/components/IntegrationSetup';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function Integrations() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [connectedIntegrations, setConnectedIntegrations] = useState({});
  const [loading, setLoading] = useState(true);
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiKeys, setApiKeys] = useState({ elevenlabs: '', openai: '', deepgram: '' });
  const [showPasswords, setShowPasswords] = useState({ elevenlabs: false, openai: false, deepgram: false });

  useEffect(() => {
    loadIntegrationStatus();
  }, []);

  useEffect(() => {
    if (!selectedIntegration) {
      loadIntegrationStatus();
    }
  }, [selectedIntegration]);

  const loadIntegrationStatus = async () => {
    try {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) {
        setLoading(false);
        return null;
      }

      const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
      const subAccount = subAccounts[0];

      if (subAccount) {
        const integrations = subAccount.integrations || {};
        
        const newStatus = {
          'ElevenLabs': !!integrations.elevenlabs?.api_key,
          'OpenAI': !!integrations.openai?.api_key,
          'Twilio': !!integrations.twilio?.account_sid,
          'Deepgram': !!integrations.deepgram?.api_key,
          'Calendly': !!integrations.calendly?.api_key,
          'Cal.com': !!integrations.calcom?.api_key,
          'Zapier': !!integrations.zapier?.api_key,
          'GoHighLevel': !!integrations.gohighlevel?.api_key,
          'Salesforce': !!integrations.salesforce?.api_key,
          'Stripe': !!integrations.stripe?.api_key,
          'HubSpot': !!integrations.hubspot?.api_key,
          'Azure': !!integrations.azure?.api_key,
          'bubble': !!integrations.bubble?.api_key,
          'make': !!integrations.make?.api_key,
          'Freshworks': !!integrations.freshworks?.api_key
        };
        
        setConnectedIntegrations(newStatus);
        
        setApiKeys({
          elevenlabs: integrations.elevenlabs?.api_key || '',
          openai: integrations.openai?.api_key || '',
          deepgram: integrations.deepgram?.api_key || ''
        });

        return newStatus;
      }
    } catch (error) {
      console.error('Failed to load integration status:', error);
    } finally {
      setLoading(false);
    }
    return null;
  };

  const saveApiKeys = async () => {
    try {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) {
        toast.error('No sub-account selected');
        return;
      }

      const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
      const subAccount = subAccounts[0];

      const updatedIntegrations = {
        ...(subAccount.integrations || {}),
        elevenlabs: apiKeys.elevenlabs ? { api_key: apiKeys.elevenlabs } : undefined,
        openai: apiKeys.openai ? { api_key: apiKeys.openai } : undefined,
        deepgram: apiKeys.deepgram ? { api_key: apiKeys.deepgram } : undefined
      };

      await base44.entities.SubAccount.update(subAccountId, {
        integrations: updatedIntegrations
      });
      
      setConnectedIntegrations(prev => ({
        ...prev,
        'ElevenLabs': !!apiKeys.elevenlabs,
        'OpenAI': !!apiKeys.openai,
        'Deepgram': !!apiKeys.deepgram
      }));
      
      toast.success('API keys saved successfully');
      setShowApiModal(false);
    } catch (error) {
      console.error('Failed to save API keys:', error);
      toast.error('Failed to save API keys');
    }
  };

  const integrations = [
    {
      name: 'Twilio',
      description: 'Connect your Twilio account and use directly your phone numbers with your assistants',
      logo: '🔴',
      category: 'Communication',
      connected: connectedIntegrations['Twilio'] || false
    },
    {
      name: 'ElevenLabs',
      description: 'Research lab exploring new frontiers of Voice AI.',
      logo: '11',
      category: 'Voice AI',
      connected: connectedIntegrations['ElevenLabs'] || false
    },
    {
      name: 'Zapier',
      description: 'Automate tasks and workflows across multiple apps with Zapier',
      logo: '⚡',
      category: 'Automation',
      connected: false
    },
    {
      name: 'GoHighLevel',
      description: 'Import your subaccounts from GHL',
      logo: '📊',
      category: 'CRM',
      connected: false
    },
    {
      name: 'Salesforce',
      description: 'CRM software solutions and enterprise cloud computing',
      logo: '☁️',
      category: 'CRM',
      connected: false
    },
    {
      name: 'Stripe',
      description: 'Connect your Stripe account to create new pricing plans for your subaccounts',
      logo: 'S',
      category: 'Payments',
      connected: false
    },
    {
      name: 'OpenAI',
      description: 'Connect your own OpenAI key to power your assistants',
      logo: '🤖',
      category: 'AI',
      connected: connectedIntegrations['OpenAI'] || false
    },
    {
      name: 'Deepgram',
      description: 'Real-time speech-to-text transcription for voice calls',
      logo: '🎙️',
      category: 'Voice AI',
      connected: connectedIntegrations['Deepgram'] || false
    },
    {
      name: 'Cal.com',
      description: 'Primary calendar - Book appointments directly with Cal.com',
      logo: '📅',
      category: 'Scheduling',
      connected: connectedIntegrations['Cal.com'] || false,
      primary: true
    },
    {
      name: 'Calendly',
      description: 'Integrate Calendly for availability-based appointment booking',
      logo: '📆',
      category: 'Scheduling',
      connected: connectedIntegrations['Calendly'] || false
    },
    {
      name: 'HubSpot',
      description: 'Import and manage your contacts directly by integrating HubSpot',
      logo: '🔶',
      category: 'CRM',
      connected: false
    },
    {
      name: 'Cal.com',
      description: 'Book appointments directly bringing your Cal.com calendar',
      logo: '📅',
      category: 'Scheduling',
      connected: false
    },
    {
      name: 'Azure',
      description: 'Allow the use of LLMs from Azure OpenAI Service with custom deployment.',
      logo: '☁️',
      category: 'Cloud',
      connected: false
    },
    {
      name: 'bubble',
      description: "The world's only full-stack, no-code platform",
      logo: 'b',
      category: 'Development',
      connected: false
    },
    {
      name: 'make',
      description: 'Powerful visual platform for building and automating workflows',
      logo: 'M',
      category: 'Automation',
      connected: false
    },
    {
      name: 'Freshworks',
      description: 'Voice AI Agents in Freshcaller to automate phone calls, create and update contacts',
      logo: '🌿',
      category: 'Customer Support',
      connected: false
    }
  ];

  const filteredIntegrations = integrations.filter(integration =>
    integration.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    integration.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    integration.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout currentPage="Integrations">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Integrations</h1>
          <p className="text-slate-600">Connect VoiceDesk AI with your favorite tools and services</p>
        </div>

        {/* Search & API Keys Button */}
        <div className="flex gap-4 items-end">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search integrations..."
              className="pl-10"
            />
          </div>
          <Button 
            onClick={() => setShowApiModal(true)}
            variant="outline"
            className="bg-violet-50 border-violet-200 text-violet-700 hover:bg-violet-100"
          >
            API Keys
          </Button>
        </div>

        {/* Integrations Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIntegrations.map((integration, idx) => (
            <Card 
              key={idx} 
              className="group hover:shadow-lg transition-all duration-300 cursor-pointer" 
              onClick={() => setSelectedIntegration(integration)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center text-2xl font-bold">
                    {integration.logo}
                  </div>
                  <div className="flex gap-2">
                    {integration.primary && (
                      <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100">
                        Primary
                      </Badge>
                    )}
                    {integration.connected && (
                      <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                        Connected
                      </Badge>
                    )}
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-slate-900 mb-2 group-hover:text-violet-600 transition-colors">
                  {integration.name}
                </h3>

                <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                  {integration.description}
                </p>

                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    {integration.category}
                  </Badge>
                  <button 
                    className={`text-sm font-medium flex items-center gap-1 ${
                      integration.connected 
                        ? 'text-slate-600 hover:text-slate-900' 
                        : 'text-violet-600 hover:text-violet-700'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIntegration(integration);
                    }}
                  >
                    {integration.connected ? 'Configure' : 'Connect'}
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredIntegrations.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500">No integrations found matching your search.</p>
          </div>
        )}

        {selectedIntegration && (
          <IntegrationSetup 
            key={selectedIntegration.name}
            integration={{
              ...selectedIntegration,
              connected: connectedIntegrations[selectedIntegration.name] || false,
              accounts: selectedIntegration.connected ? [selectedIntegration.name] : []
            }}
            open={true}
            onClose={() => {
              setSelectedIntegration(null);
            }}
            onConnected={async (action, email) => {
              const newStatus = await loadIntegrationStatus();
              if (newStatus && selectedIntegration) {
                setSelectedIntegration(prev => ({
                  ...prev,
                  connected: newStatus[prev.name] || false
                }));
              }
            }}
          />
        )}

        {/* API Keys Modal */}
        <Dialog open={showApiModal} onOpenChange={setShowApiModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>API Keys</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {/* ElevenLabs */}
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">ElevenLabs API Key</label>
                <div className="relative">
                  <input
                    type={showPasswords.elevenlabs ? 'text' : 'password'}
                    value={apiKeys.elevenlabs}
                    onChange={(e) => setApiKeys(prev => ({ ...prev, elevenlabs: e.target.value }))}
                    placeholder="sk_..."
                    className="w-full px-3 py-2 pr-10 border border-slate-200 rounded-md text-sm"
                  />
                  <button
                    onClick={() => setShowPasswords(prev => ({ ...prev, elevenlabs: !prev.elevenlabs }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPasswords.elevenlabs ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-1">Get your key at https://elevenlabs.io</p>
              </div>

              {/* OpenAI */}
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">OpenAI API Key</label>
                <div className="relative">
                  <input
                    type={showPasswords.openai ? 'text' : 'password'}
                    value={apiKeys.openai}
                    onChange={(e) => setApiKeys(prev => ({ ...prev, openai: e.target.value }))}
                    placeholder="sk-..."
                    className="w-full px-3 py-2 pr-10 border border-slate-200 rounded-md text-sm"
                  />
                  <button
                    onClick={() => setShowPasswords(prev => ({ ...prev, openai: !prev.openai }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPasswords.openai ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-1">Get your key at https://platform.openai.com</p>
              </div>

              {/* Deepgram */}
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">Deepgram API Key</label>
                <div className="relative">
                  <input
                    type={showPasswords.deepgram ? 'text' : 'password'}
                    value={apiKeys.deepgram}
                    onChange={(e) => setApiKeys(prev => ({ ...prev, deepgram: e.target.value }))}
                    placeholder="..."
                    className="w-full px-3 py-2 pr-10 border border-slate-200 rounded-md text-sm"
                  />
                  <button
                    onClick={() => setShowPasswords(prev => ({ ...prev, deepgram: !prev.deepgram }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPasswords.deepgram ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-1">Get your key at https://console.deepgram.com</p>
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowApiModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={saveApiKeys}
                  className="flex-1 bg-violet-600 hover:bg-violet-700"
                >
                  Save Keys
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        </div>
        </DashboardLayout>
        );
        }