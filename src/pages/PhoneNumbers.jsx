import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Plus, Phone, MapPin, PhoneOff, Copy, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

export default function PhoneNumbers() {
  const [twilioConnected, setTwilioConnected] = useState(false);
  const [twilioNumbers, setTwilioNumbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [showAddNumberModal, setShowAddNumberModal] = useState(false);
  const [twilioAccountSid, setTwilioAccountSid] = useState('');
  const [twilioAuthToken, setTwilioAuthToken] = useState('');
  const [connecting, setConnecting] = useState(false);

  const subAccountId = localStorage.getItem('currentSubAccountId');

  // Fetch assigned agents for each number
  const { data: agents = [] } = useQuery({
    queryKey: ['agents', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return await base44.entities.AIAgent.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId
  });

  // Check Twilio connection and fetch numbers
  useEffect(() => {
    checkTwilioConnection();
  }, []);

  const checkTwilioConnection = async () => {
    setLoading(true);
    try {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) {
        setTwilioConnected(false);
        setLoading(false);
        return;
      }

      const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
      const subAccount = subAccounts[0];

      if (subAccount?.integrations?.twilio?.account_sid && subAccount?.integrations?.twilio?.auth_token) {
        setTwilioConnected(true);
        fetchTwilioNumbers();
      } else {
        setTwilioConnected(false);
      }
    } catch (error) {
      console.error('Failed to check Twilio connection:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTwilioNumbers = async () => {
    try {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) {
        toast.error('No sub-account selected');
        return;
      }
      
      const response = await base44.functions.invoke('getTwilioNumbers', { subAccountId });
      setTwilioNumbers(response.data.numbers || []);
    } catch (error) {
      console.error('Failed to fetch Twilio numbers:', error);
      toast.error('Failed to load phone numbers');
    }
  };

  const handleConnectTwilio = async () => {
    if (!twilioAccountSid || !twilioAuthToken) {
      toast.error('Please enter both Account SID and Auth Token');
      return;
    }

    const subAccountId = localStorage.getItem('currentSubAccountId');
    if (!subAccountId) {
      toast.error('No sub-account selected');
      return;
    }

    setConnecting(true);
    try {
      // Validate and save Twilio credentials
      const result = await base44.functions.invoke('validateTwilioKey', {
        account_sid: twilioAccountSid,
        auth_token: twilioAuthToken,
        subAccountId
      });

      if (!result.data.success) {
        toast.error(result.data.error || 'Invalid Twilio credentials');
        return;
      }

      // Auto-configure webhooks for all assigned phone numbers in this sub-account
      try {
        const agents = await base44.entities.AIAgent.filter({ 
          sub_account_id: subAccountId,
          phone_number: { $ne: null } 
        });
        for (const agent of agents) {
          if (agent.phone_number) {
            await base44.functions.invoke('configureTwilioWebhook', {
              phoneNumber: agent.phone_number,
              agentId: agent.id
            });
          }
        }
      } catch (webhookError) {
        console.log('Webhook auto-config skipped:', webhookError);
      }

      setTwilioConnected(true);
      setShowConnectModal(false);
      setTwilioAccountSid('');
      setTwilioAuthToken('');
      toast.success('Twilio account connected!');
      await fetchTwilioNumbers();
    } catch (error) {
      console.error('Failed to connect Twilio:', error);
      toast.error('Failed to connect Twilio account');
    } finally {
      setConnecting(false);
    }
  };

  const getAssignedAgent = (phoneNumber) => {
    return agents.find(agent => agent.phone_number === phoneNumber);
  };

  const stats = {
    total: twilioNumbers.length,
    active: twilioNumbers.filter(n => n.status === 'Active').length,
    locations: new Set(twilioNumbers.map(n => n.location || 'Unknown')).size
  };

  if (loading) {
    return (
      <DashboardLayout currentPage="PhoneNumbers">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout currentPage="PhoneNumbers">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Phone Numbers</h1>
            <p className="text-slate-600 mt-1">Manage your connected phone numbers</p>
          </div>
          {twilioConnected && (
            <Button 
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
              onClick={() => setShowAddNumberModal(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Number
            </Button>
          )}
        </div>

        {!twilioConnected ? (
          /* No Twilio Connection State */
          <Card className="border-2 border-dashed border-slate-300">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-amber-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Connect Your Twilio Account</h2>
              <p className="text-slate-600 mb-6 max-w-md mx-auto">
                To manage phone numbers, you need to connect your Twilio account. Get your credentials from the Twilio Console.
              </p>
              <Dialog open={showConnectModal} onOpenChange={setShowConnectModal}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 h-12 px-8">
                    <Phone className="w-4 h-4 mr-2" />
                    Connect Twilio
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Connect Your Twilio Account</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Account SID</Label>
                      <Input
                        placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                        value={twilioAccountSid}
                        onChange={(e) => setTwilioAccountSid(e.target.value)}
                      />
                      <p className="text-xs text-slate-500">Find this in your Twilio Dashboard</p>
                    </div>
                    <div className="space-y-2">
                      <Label>Auth Token</Label>
                      <Input
                        type="password"
                        placeholder="Your auth token"
                        value={twilioAuthToken}
                        onChange={(e) => setTwilioAuthToken(e.target.value)}
                      />
                      <p className="text-xs text-slate-500">Keep this secure and never share it</p>
                    </div>
                    <Button
                      className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
                      onClick={handleConnectTwilio}
                      disabled={connecting}
                    >
                      {connecting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        'Connect Account'
                      )}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        ) : (
          /* Connected State */
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-600">Total Numbers</p>
                      <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
                    </div>
                    <Phone className="w-8 h-8 text-violet-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-600">Active</p>
                      <p className="text-3xl font-bold text-emerald-600">{stats.active}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-emerald-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-600">Locations</p>
                      <p className="text-3xl font-bold text-slate-900">{stats.locations}</p>
                    </div>
                    <MapPin className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Phone Numbers List */}
            <div className="space-y-4">
              {twilioNumbers.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Phone className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600">No phone numbers found in your Twilio account</p>
                  </CardContent>
                </Card>
              ) : (
                twilioNumbers.map((number) => {
                  const assignedAgent = getAssignedAgent(number.phone_number);
                  return (
                    <Card key={number.sid}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-4">
                              <Phone className="w-6 h-6 text-emerald-600" />
                              <h3 className="text-lg font-semibold text-slate-900">{number.phone_number}</h3>
                              <Badge className={number.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}>
                                {number.status}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                              <div>
                                <p className="text-xs text-slate-600 mb-1">Location</p>
                                <p className="flex items-center gap-1 text-sm font-medium text-slate-900">
                                  <MapPin className="w-4 h-4" />
                                  {number.location || 'Unknown'}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-600 mb-1">Type</p>
                                <p className="text-sm font-medium text-slate-900">{number.type || 'Mobile'}</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-600 mb-1">Total Calls</p>
                                <p className="text-sm font-medium text-slate-900">{number.call_count || 0}</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-600 mb-1">SMS Capable</p>
                                <p className="text-sm font-medium text-slate-900">{number.sms_capable ? 'Yes' : 'No'}</p>
                              </div>
                            </div>

                            <div className="pt-4 border-t border-slate-200">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                  <Label className="text-sm">Assigned AI Agent</Label>
                                  <div className="mt-2">
                                    {assignedAgent ? (
                                      <Badge className="bg-violet-100 text-violet-700">
                                        {assignedAgent.name}
                                      </Badge>
                                    ) : (
                                      <p className="text-sm text-slate-500">Not assigned</p>
                                    )}
                                  </div>
                                </div>

                                <div>
                                  <Label className="text-sm">Inbound</Label>
                                  <div className="mt-2">
                                    <Badge className={assignedAgent?.inbound_enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}>
                                      {assignedAgent?.inbound_enabled ? 'Enabled' : 'Disabled'}
                                    </Badge>
                                  </div>
                                </div>

                                <div>
                                  <Label className="text-sm">Outbound</Label>
                                  <div className="mt-2">
                                    <Badge className={assignedAgent?.outbound_enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}>
                                      {assignedAgent?.outbound_enabled ? 'Enabled' : 'Disabled'}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2 ml-4">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              title="Copy number"
                              onClick={() => {
                                navigator.clipboard.writeText(number.phone_number);
                                toast.success('Number copied to clipboard');
                              }}
                            >
                              <Copy className="w-4 h-4" />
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
        )}

        {/* Add Number Modal */}
        <Dialog open={showAddNumberModal} onOpenChange={setShowAddNumberModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Acheter un nouveau numéro</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900 font-medium mb-2">📞 Achat de numéro</p>
                <p className="text-xs text-blue-700 mb-3">
                  Pour acheter un nouveau numéro, rendez-vous sur votre console Twilio
                </p>
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={() => {
                    window.open('https://console.twilio.com/us1/develop/phone-numbers/manage/search', '_blank');
                  }}
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Ouvrir Twilio Console
                </Button>
              </div>

              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-xs text-slate-600 mb-3">
                  Après avoir acheté un numéro sur Twilio, revenez ici et cliquez sur "Refresh" pour le voir apparaître dans votre liste.
                </p>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={async () => {
                    await fetchTwilioNumbers();
                    toast.success('Liste des numéros rafraîchie');
                    setShowAddNumberModal(false);
                  }}
                >
                  Rafraîchir la liste
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}