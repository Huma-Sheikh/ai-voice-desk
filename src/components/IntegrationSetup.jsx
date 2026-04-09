import React, { useState } from 'react';
import { X, Save, ExternalLink, Check, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';

export default function IntegrationSetup({ integration, open, onClose, onConnected }) {
    const queryClient = useQueryClient();
    const [config, setConfig] = useState({});
    const [isConnecting, setIsConnecting] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [isDisconnected, setIsDisconnected] = useState(false);

    React.useEffect(() => {
      // GLOBAL listener pour DEBUG
      window.addEventListener('message', (e) => {
        console.log('[DEBUG] Message reçu:', e.data, 'origine:', e.origin);
      });
    }, []);

    React.useEffect(() => {
      const handleMessage = async (event) => {
      console.log('[IntegrationSetup] Message reçu:', event.data);

      if (event.data?.type === 'google_calendar_tokens') {
        try {
          const tokenData = JSON.parse(atob(event.data.data));
          const subAccountId = tokenData.subAccountId;

          console.log('[IntegrationSetup] Token data:', tokenData);

          const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
          const subAccount = subAccounts[0];

          if (!subAccount) {
            toast.error('Sub-account introuvable');
            setIsConnecting(false);
            return;
          }

          const updatedIntegrations = {
            ...(subAccount.integrations || {}),
            google_calendar: {
              connected: true,
              connected_at: new Date().toISOString(),
              email: tokenData.email,
              primary_calendar_id: tokenData.primary_calendar_id,
              access_token: tokenData.access_token,
              refresh_token: tokenData.refresh_token,
              token_expiry: new Date(Date.now() + tokenData.expires_in * 1000).toISOString()
            }
          };

          console.log('[IntegrationSetup] Sauvegarde des intégrations...');
          await base44.entities.SubAccount.update(subAccountId, {
            integrations: updatedIntegrations
          });

          console.log('[IntegrationSetup] Intégrations sauvegardées');
          toast.success('✓ Google Calendar connecté !');

          setIsConnecting(false);

          if (onConnected) {
            await onConnected('connected', tokenData.email);
          }

          onClose();
        } catch (error) {
          console.error('[IntegrationSetup] Erreur sauvegarde:', error);
          toast.error(`Erreur: ${error.message}`);
          setIsConnecting(false);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onConnected, onClose]);

  if (!integration) return null;

  const getConnectedStatus = () => {
    if (isDisconnected) return false;
    return integration.connected;
  };

  const handleSave = async () => {
    setIsConnecting(true);

    try {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) {
        toast.error('No sub-account selected');
        setIsConnecting(false);
        return;
      }

      if (integration.name === 'ElevenLabs') {
        if (!config.api_key) {
          toast.error('Please enter your ElevenLabs API key');
          setIsConnecting(false);
          return;
        }
        const result = await base44.functions.invoke('validateElevenLabsKey', { 
          api_key: config.api_key,
          subAccountId 
        });
        if (result.data.success) {
          queryClient.invalidateQueries({ queryKey: ['available-voices'] });
          toast.success('ElevenLabs connected successfully');
          onConnected && onConnected('connected', 'ElevenLabs');
          onClose();
        } else {
          toast.error(result.data.error || 'Failed to connect to ElevenLabs');
        }
      } else if (integration.name === 'Deepgram') {
        if (!config.api_key) {
          toast.error('Please enter your Deepgram API key');
          setIsConnecting(false);
          return;
        }
        const result = await base44.functions.invoke('validateDeepgramKey', { 
          api_key: config.api_key,
          subAccountId 
        });
        if (result.data.success) {
          toast.success('Deepgram connected successfully');
          onConnected && onConnected('connected', 'Deepgram');
          onClose();
        } else {
          toast.error(result.data.error || 'Failed to connect to Deepgram');
        }
      } else if (integration.name === 'Twilio') {
        if (!config.account_sid || !config.auth_token) {
          toast.error('Please enter Account SID and Auth Token');
          setIsConnecting(false);
          return;
        }
        const result = await base44.functions.invoke('validateTwilioKey', { 
          ...config,
          subAccountId 
        });
        if (result.data.success) {
          const agents = await base44.entities.AIAgent.filter({ 
            sub_account_id: subAccountId,
            phone_number: { $ne: null } 
          });
          for (const agent of agents) {
            if (agent.phone_number) {
              await base44.functions.invoke('configureTwilioWebhook', {
                phoneNumber: agent.phone_number,
                agentId: agent.id,
                subAccountId
              });
            }
          }
          
          toast.success('Twilio connected successfully');
          onConnected && onConnected('connected', config.account_sid);
          onClose();
        } else {
          toast.error(result.data.error || 'Failed to connect to Twilio');
        }
      } else if (integration.name === 'OpenAI') {
        if (!config.api_key) {
          toast.error('Please enter your OpenAI API key');
          setIsConnecting(false);
          return;
        }
        const result = await base44.functions.invoke('validateOpenAIKey', { 
          api_key: config.api_key,
          subAccountId 
        });
        if (result.data.success) {
          queryClient.invalidateQueries({ queryKey: ['available-voices'] });
          toast.success('OpenAI connected successfully');
          onConnected && onConnected('connected', 'OpenAI');
          onClose();
        } else {
          toast.error(result.data.error || 'Failed to connect to OpenAI');
        }
      } else if (integration.name === 'Calendly') {
        if (!config.api_key) {
          toast.error('Please enter your Calendly API key');
          setIsConnecting(false);
          return;
        }
        const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
        const subAccount = subAccounts[0];
        const updatedIntegrations = {
          ...(subAccount.integrations || {}),
          calendly: { api_key: config.api_key }
        };
        await base44.entities.SubAccount.update(subAccountId, { integrations: updatedIntegrations });
        toast.success('Calendly connected successfully');
        onConnected && onConnected('connected', 'Calendly');
        onClose();
      } else if (integration.name === 'Cal.com') {
        if (!config.api_key) {
          toast.error('Please enter your Cal.com API key');
          setIsConnecting(false);
          return;
        }
        const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
        const subAccount = subAccounts[0];
        const updatedIntegrations = {
          ...(subAccount.integrations || {}),
          calcom: { api_key: config.api_key }
        };
        await base44.entities.SubAccount.update(subAccountId, { integrations: updatedIntegrations });
        toast.success('Cal.com connected successfully');
        onConnected && onConnected('connected', 'Cal.com');
        onClose();
      } else {
        // Generic integration handler for all other integrations
        if (!config.api_key) {
          toast.error(`Please enter your ${integration.name} API key`);
          setIsConnecting(false);
          return;
        }
        const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
        const subAccount = subAccounts[0];
        const integrationKey = integration.name.toLowerCase().replace(/\s+/g, '_').replace(/\./g, '');
        const updatedIntegrations = {
          ...(subAccount.integrations || {}),
          [integrationKey]: { api_key: config.api_key, connected: true }
        };
        await base44.entities.SubAccount.update(subAccountId, { integrations: updatedIntegrations });
        toast.success(`${integration.name} connected successfully`);
        onConnected && onConnected('connected', integration.name);
        onClose();
      }
    } catch (error) {
      console.error('Connection error:', error);
      toast.error(error.message || 'Failed to connect');
    } finally {
      setIsConnecting(false);
    }
  };
  
  const handleDisconnect = async (integrationId, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) {
        toast.error('No sub-account selected');
        return;
      }

      const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
      const subAccount = subAccounts[0];

      if (!subAccount) {
        toast.error('Sub-account not found');
        return;
      }

      const updatedIntegrations = { ...(subAccount.integrations || {}) };
      delete updatedIntegrations[integrationId];

      await base44.entities.SubAccount.update(subAccountId, {
        integrations: updatedIntegrations
      });

      queryClient.invalidateQueries({ queryKey: ['available-voices'] });
      setConfig({});
      setIsDisconnected(true);
      
      toast.success('Disconnected successfully');
      
      if (onConnected) {
        await onConnected('disconnected', integration.name);
      }
      
      onClose();
    } catch (error) {
      console.error('Disconnect error:', error);
      toast.error(error.message || 'Failed to disconnect');
    }
  };

  const handleImportVoices = async () => {
      setIsImporting(true);

      try {
        const result = await base44.functions.invoke('importElevenLabsVoices', {});

        if (result.data.success) {
          toast.success(result.data.message || `Imported ${result.data.imported_count} voices`);
        } else {
          toast.error(result.data.error || 'Failed to import voices');
        }
      } catch (error) {
        console.error('Import error:', error);
        toast.error(error.message || 'Failed to import voices');
      } finally {
        setIsImporting(false);
      }
    };

  const getConfigFields = () => {
    switch (integration.name) {
      case 'Twilio':
        return (
          <div className="space-y-4">
            {integration.connected && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-3">
                <p className="text-sm text-emerald-900 font-medium">✓ Currently Connected</p>
                <Button 
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={(e) => handleDisconnect('twilio', e)}
                >
                  Disconnect
                </Button>
              </div>
            )}

            {!integration.connected && (
              <>
                <div className="space-y-2">
                  <Label>Account SID</Label>
                  <Input 
                    value={config.account_sid || ''} 
                    onChange={(e) => setConfig({...config, account_sid: e.target.value})}
                    placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Auth Token</Label>
                  <Input 
                    type="password"
                    value={config.auth_token || ''} 
                    onChange={(e) => setConfig({...config, auth_token: e.target.value})}
                    placeholder="Your Twilio auth token"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number (optional)</Label>
                  <Input 
                    value={config.phone_number || ''} 
                    onChange={(e) => setConfig({...config, phone_number: e.target.value})}
                    placeholder="+1234567890"
                  />
                  <p className="text-xs text-slate-500">Leave empty to select from your Twilio numbers</p>
                </div>
              </>
            )}
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900 font-medium mb-2">Webhook Configuration</p>
              <p className="text-xs text-blue-700 mb-2">Add this URL to your Twilio phone number webhook:</p>
              <code className="text-xs bg-white px-2 py-1 rounded block mb-2 break-all">
                {`${window.location.origin}/api/functions/handleIncomingTwilioCall`}
              </code>
              <a href="https://console.twilio.com" target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                Configure in Twilio Console <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        );

      case 'ElevenLabs':
        return (
          <div className="space-y-4">
            {getConnectedStatus() && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                <p className="text-sm text-emerald-900 font-medium mb-3">✓ Connected</p>
                <Button 
                    onClick={async () => {
                      setIsImporting(true);
                      try {
                        const subAccountId = localStorage.getItem('currentSubAccountId');
                        const result = await base44.functions.invoke('importElevenLabsVoices', { subAccountId });
                        if (result.data.success) {
                          toast.success(result.data.message || `Imported ${result.data.imported} voices`);
                        } else {
                          toast.error(result.data.error || 'Failed to import voices');
                        }
                      } catch (error) {
                        console.error('Import error:', error);
                        toast.error(error.message || 'Failed to import voices');
                      } finally {
                        setIsImporting(false);
                      }
                    }}
                    disabled={isImporting}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 mb-3"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {isImporting ? 'Importing...' : 'Import Voices to Library'}
                  </Button>
                 <Button 
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="w-full"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDisconnect('elevenlabs', e);
                    }}
                  >
                    Disconnect
                  </Button>
              </div>
            )}

            {!getConnectedStatus() && (
              <>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input 
                    type="password"
                    value={config.api_key || ''} 
                    onChange={(e) => setConfig({...config, api_key: e.target.value})}
                    placeholder="sk_..."
                  />
                </div>

                <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
                  <p className="text-sm text-violet-900 font-medium mb-2">Features</p>
                  <ul className="text-xs text-violet-700 space-y-1">
                    <li className="flex items-center gap-2"><Check className="w-3 h-3" /> Premium voice library access</li>
                    <li className="flex items-center gap-2"><Check className="w-3 h-3" /> Voice cloning (Pro plan required)</li>
                    <li className="flex items-center gap-2"><Check className="w-3 h-3" /> Advanced voice customization</li>
                  </ul>
                </div>
                <a href="https://elevenlabs.io/app/settings/api-keys" target="_blank" rel="noopener noreferrer" className="text-sm text-violet-600 hover:underline flex items-center gap-1">
                  Get your API key <ExternalLink className="w-4 h-4" />
                </a>
              </>
            )}
          </div>
        );

      case 'Calendly':
        return (
          <div className="space-y-4">
            {integration.connected && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-3">
                <p className="text-sm text-emerald-900 font-medium">✓ Connected</p>
                <Button 
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={(e) => handleDisconnect('calendly', e)}
                >
                  Disconnect
                </Button>
              </div>
            )}

            {!integration.connected && (
              <>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input 
                    type="password"
                    value={config.api_key || ''} 
                    onChange={(e) => setConfig({...config, api_key: e.target.value})}
                    placeholder="Your Calendly API key"
                  />
                </div>
                <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
                  <p className="text-sm text-violet-900 font-medium mb-2">Get Your API Key</p>
                  <a href="https://calendly.com/settings/integrations" target="_blank" rel="noopener noreferrer" className="text-xs text-violet-600 hover:underline flex items-center gap-1">
                    View in Calendly Settings <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </>
            )}
          </div>
        );

      case 'Cal.com':
        return (
          <div className="space-y-4">
            {integration.connected && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-3">
                <p className="text-sm text-emerald-900 font-medium">✓ Connected</p>
                <Button 
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={(e) => handleDisconnect('calcom', e)}
                >
                  Disconnect
                </Button>
              </div>
            )}

            {!integration.connected && (
              <>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input 
                    type="password"
                    value={config.api_key || ''} 
                    onChange={(e) => setConfig({...config, api_key: e.target.value})}
                    placeholder="Enter your Cal.com API key"
                  />
                </div>
                <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
                  <p className="text-sm text-violet-900 font-medium mb-2">Get Your API Key</p>
                  <a href="https://cal.com/settings/developer" target="_blank" rel="noopener noreferrer" className="text-xs text-violet-600 hover:underline flex items-center gap-1">
                    View in Cal.com Settings <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </>
            )}
          </div>
        );

      case 'OpenAI':
        return (
          <div className="space-y-4">
            {integration.connected && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-3">
                <p className="text-sm text-emerald-900 font-medium">✓ Connected</p>
                <Button 
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={() => handleDisconnect('openai')}
                >
                  Disconnect
                </Button>
              </div>
            )}

            {!integration.connected && (
              <>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input 
                    type="password"
                    value={config.api_key || ''} 
                    onChange={(e) => setConfig({...config, api_key: e.target.value})}
                    placeholder="sk-..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Model</Label>
                  <Input 
                    value={config.model || 'gpt-4'} 
                    onChange={(e) => setConfig({...config, model: e.target.value})}
                    placeholder="gpt-4"
                  />
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-900 font-medium mb-2">Voice Features</p>
                  <ul className="text-xs text-amber-700 space-y-1">
                    <li className="flex items-center gap-2"><Check className="w-3 h-3" /> Whisper STT (Speech-to-Text)</li>
                    <li className="flex items-center gap-2"><Check className="w-3 h-3" /> TTS (Text-to-Speech) with 6 voices</li>
                    <li className="flex items-center gap-2"><Check className="w-3 h-3" /> GPT-4 conversational AI</li>
                  </ul>
                </div>
              </>
            )}
          </div>
        );

      default:
        return (
          <div className="space-y-4">
            {integration.name === 'Deepgram' && (
              <>
                {integration.connected && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-3">
                    <p className="text-sm text-emerald-900 font-medium">✓ Connected</p>
                    <Button 
                      variant="destructive"
                      size="sm"
                      className="w-full"
                      onClick={(e) => handleDisconnect('deepgram', e)}
                    >
                      Disconnect
                    </Button>
                  </div>
                )}
                {!integration.connected && (
                  <>
                    <div className="space-y-2">
                      <Label>API Key</Label>
                      <Input 
                        type="password"
                        value={config.api_key || ''} 
                        onChange={(e) => setConfig({...config, api_key: e.target.value})}
                        placeholder="Enter your Deepgram API key"
                      />
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <p className="text-sm text-slate-600 mb-2">Real-time speech-to-text transcription</p>
                      <a href="https://console.deepgram.com/signup" target="_blank" rel="noopener noreferrer" className="text-sm text-violet-600 hover:underline flex items-center gap-1">
                        Get your API key <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </>
                )}
              </>
            )}

            {integration.name !== 'Deepgram' && (
              <div className="space-y-4">
                {integration.connected && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-3">
                    <p className="text-sm text-emerald-900 font-medium">✓ Connected</p>
                    <Button 
                      variant="destructive"
                      size="sm"
                      className="w-full"
                      onClick={(e) => {
                        const integrationKey = integration.name.toLowerCase().replace(/\s+/g, '_').replace(/\./g, '');
                        handleDisconnect(integrationKey, e);
                      }}
                    >
                      Disconnect
                    </Button>
                  </div>
                )}
                {!integration.connected && (
                  <>
                    <div className="space-y-2">
                      <Label>API Key / Token</Label>
                      <Input 
                        type="password"
                        value={config.api_key || ''} 
                        onChange={(e) => setConfig({...config, api_key: e.target.value})}
                        placeholder="Enter your API key"
                      />
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <p className="text-sm text-slate-600">Enter your {integration.name} credentials to connect</p>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center text-2xl font-bold">
              {integration.logo}
            </div>
            <div>
              <DialogTitle>{integration.name} Integration</DialogTitle>
              <DialogDescription className="text-sm">{integration.description}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div onClick={(e) => e.stopPropagation()}>
          <Tabs defaultValue="setup" className="mt-4">
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="setup">Setup</TabsTrigger>
              <TabsTrigger value="docs">Documentation</TabsTrigger>
            </TabsList>

            <TabsContent value="setup" className="space-y-4 mt-4">
              {getConfigFields()}

            {(
              <div className="flex gap-3 justify-end pt-4 border-t">
                <Button variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSave}
                  disabled={isConnecting}
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
                >
                  {isConnecting ? 'Connecting...' : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {integration.connected ? 'Update' : 'Connect'}
                    </>
                  )}
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="docs" className="space-y-4 mt-4">
            <div className="bg-slate-50 rounded-lg p-4 space-y-3">
              <h4 className="font-medium text-slate-900">Getting Started</h4>
              <p className="text-sm text-slate-600">
                Follow these steps to integrate {integration.name} with VoiceDesk AI:
              </p>
              <ol className="text-sm text-slate-600 space-y-2 list-decimal list-inside">
                <li>Create an account on {integration.name}</li>
                <li>Generate your API credentials</li>
                <li>Enter them in the Setup tab</li>
                <li>Test the connection</li>
              </ol>
            </div>
            <a 
              href="#" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm text-violet-600 hover:underline flex items-center gap-2"
            >
              View full documentation <ExternalLink className="w-4 h-4" />
            </a>
          </TabsContent>
          </Tabs>
          </div>
          </DialogContent>
          </Dialog>
          );
          }