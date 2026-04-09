import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Play, Plus, Upload, X, Save, Trash2, Mic, Loader2, AlertCircle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

function UploadCustomVoiceModal({ open, onOpenChange, subAccountId, onSuccess }) {
  const [voiceId, setVoiceId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [elevenlabsConnected, setElevenlabsConnected] = useState(false);
  const [checkingConnection, setCheckingConnection] = useState(true);

  useEffect(() => {
    if (open && subAccountId) {
      checkElevenLabsConnection();
    }
  }, [open, subAccountId]);

  const checkElevenLabsConnection = async () => {
    setCheckingConnection(true);
    try {
      const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
      const subAccount = subAccounts[0];
      setElevenlabsConnected(!!subAccount?.integrations?.elevenlabs?.api_key);
    } catch (error) {
      console.error('Error checking connection:', error);
      setElevenlabsConnected(false);
    } finally {
      setCheckingConnection(false);
    }
  };

  const handleImport = async () => {
    if (!voiceId.trim()) {
      toast.error('Please enter a voice ID');
      return;
    }

    setIsLoading(true);
    try {
      const response = await base44.functions.invoke('getElevenLabsVoiceDetails', { 
        voice_id: voiceId.trim(),
        subAccountId 
      });

      if (response.data.success && response.data.voice) {
        const voiceData = response.data.voice;
        
        await base44.entities.VoiceLibrary.create({
          sub_account_id: subAccountId,
          name: voiceData.name,
          provider: 'elevenlabs',
          voice_id: voiceId.trim(),
          gender: voiceData.gender || 'female',
          accent: voiceData.accent || 'US',
          language: 'English (US)',
          description: voiceData.description || '',
          is_custom: true
        });

        toast.success('Voice imported successfully!');
        setVoiceId('');
        onSuccess();
      } else {
        toast.error(response.data.error || 'Failed to fetch voice details');
      }
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Failed to import voice. Make sure the voice ID is correct.');
    } finally {
      setIsLoading(false);
    }
  };

  if (checkingConnection) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Custom Voice</DialogTitle>
          <DialogDescription>Import a custom voice from your ElevenLabs account</DialogDescription>
        </DialogHeader>
        
        {!elevenlabsConnected ? (
          <div className="space-y-4 mt-4">
            <Alert className="bg-amber-50 border-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                <strong>ElevenLabs not connected</strong>
                <p className="mt-1">You need to connect your ElevenLabs account before you can import custom voices.</p>
              </AlertDescription>
            </Alert>
            
            <Link to={createPageUrl('Integrations')}>
              <Button className="w-full bg-violet-600 hover:bg-violet-700">
                <ExternalLink className="w-4 h-4 mr-2" />
                Go to Integrations
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>ElevenLabs Voice ID</Label>
              <Input 
                value={voiceId}
                onChange={(e) => setVoiceId(e.target.value)}
                placeholder="Paste your voice ID from ElevenLabs"
              />
              <p className="text-xs text-slate-500">
                Find your voice ID in ElevenLabs → Voices → Click on voice → Copy Voice ID
              </p>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
                Cancel
              </Button>
              <Button 
                onClick={handleImport} 
                disabled={isLoading || !voiceId.trim()}
                className="flex-1 bg-violet-600 hover:bg-violet-700"
              >
                {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                Import Voice
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function VoiceLibrary() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [isManualMode, setIsManualMode] = useState(false);
  const [isFetchingVoiceDetails, setIsFetchingVoiceDetails] = useState(false);
  const queryClient = useQueryClient();

  const [newVoice, setNewVoice] = useState({
    name: '',
    provider: 'openai',
    voice_id: '',
    gender: 'female',
    accent: 'US',
    language: 'English (US)',
    description: '',
    tags: []
  });

  const subAccountId = localStorage.getItem('currentSubAccountId');

  const { data: voices, isLoading } = useQuery({
    queryKey: ['voiceLibrary', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return await base44.entities.VoiceLibrary.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId,
    initialData: []
  });

  const createVoiceMutation = useMutation({
    mutationFn: (data) => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      return base44.entities.VoiceLibrary.create({...data, sub_account_id: subAccountId, is_custom: true});
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['voiceLibrary']);
      setShowAddModal(false);
      toast.success('Voice added successfully');
      setNewVoice({ name: '', provider: 'openai', voice_id: '', gender: 'female', accent: 'US', language: 'English (US)', description: '', tags: [] });
      setIsManualMode(false);
    }
  });

  const handleVoiceIdChange = async (voiceId) => {
    setNewVoice({...newVoice, voice_id: voiceId});
    
    // Auto-fetch ElevenLabs voice details when voice ID is entered
    if (voiceId.trim() && newVoice.provider === 'elevenlabs' && !isManualMode) {
      setIsFetchingVoiceDetails(true);
      try {
        const response = await base44.functions.invoke('getElevenLabsVoiceDetails', { 
          voice_id: voiceId,
          subAccountId 
        });
        
        if (response.data.success && response.data.voice) {
          const voiceData = response.data.voice;
          setNewVoice(prev => ({
            ...prev,
            voice_id: voiceId,
            name: voiceData.name || prev.name,
            gender: voiceData.gender || prev.gender,
            accent: voiceData.accent || prev.accent,
            description: voiceData.description || prev.description
          }));
          toast.success('Voice details loaded!');
        }
      } catch (error) {
        console.error('Error fetching voice details:', error);
      } finally {
        setIsFetchingVoiceDetails(false);
      }
    }
  };

  const deleteVoiceMutation = useMutation({
    mutationFn: (id) => base44.entities.VoiceLibrary.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['voiceLibrary']);
      toast.success('Voice deleted');
    }
  });

  const filteredVoices = voices.filter(v => 
    filter === 'all' || v.provider === filter
  );

  const openAIVoices = [
    { id: 'alloy', label: 'Alloy - Neutral' },
    { id: 'echo', label: 'Echo - Male' },
    { id: 'fable', label: 'Fable - British Male' },
    { id: 'onyx', label: 'Onyx - Deep Male' },
    { id: 'nova', label: 'Nova - Female' },
    { id: 'shimmer', label: 'Shimmer - Soft Female' }
  ];

  return (
    <DashboardLayout currentPage="VoiceLibrary">
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Voice Library</h1>
            <p className="text-sm text-slate-600">Manage your AI voice collection</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowUploadModal(true)}>
              <Upload className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Upload Custom Voice</span>
              <span className="sm:hidden">Upload</span>
            </Button>
            <Button size="sm" onClick={() => setShowAddModal(true)} className="bg-gradient-to-r from-violet-600 to-indigo-600">
              <Plus className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Add Voice</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('all')} className="whitespace-nowrap">
            All Voices
          </Button>
          <Button variant={filter === 'openai' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('openai')} className="whitespace-nowrap">
            OpenAI
          </Button>
          <Button variant={filter === 'elevenlabs' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('elevenlabs')} className="whitespace-nowrap">
            ElevenLabs
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVoices.map((voice) => (
            <Card key={voice.id} className="hover:shadow-lg transition-all">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center">
                      <Mic className="w-6 h-6 text-violet-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{voice.name}</h3>
                      <p className="text-xs text-slate-500">{voice.language}</p>
                    </div>
                  </div>
                  <Badge className={voice.provider === 'openai' ? 'bg-emerald-100 text-emerald-700' : 'bg-violet-100 text-violet-700'}>
                    {voice.provider}
                  </Badge>
                </div>

                <p className="text-sm text-slate-600 mb-4">{voice.description || 'No description'}</p>

                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant="outline" className="text-xs">{voice.gender}</Badge>
                  <Badge variant="outline" className="text-xs">{voice.accent}</Badge>
                  {voice.is_custom && voice.provider !== 'elevenlabs' && <Badge className="bg-amber-100 text-amber-700 text-xs">Custom</Badge>}
                </div>

                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={async () => {
                      if (voice.provider === 'elevenlabs') {
                        try {
                          toast.info('Generating preview...');
                          console.log('Preview voice_id:', voice.voice_id);
                          
                          const { data: result } = await base44.functions.invoke('previewElevenLabsVoice', { 
                            voice_id: voice.voice_id,
                            subAccountId 
                          });
                          console.log('Preview result:', result);
                          
                          const audioBlob = new Blob(
                            [Uint8Array.from(atob(result.audio_base64), c => c.charCodeAt(0))],
                            { type: result.content_type }
                          );
                          const audioUrl = URL.createObjectURL(audioBlob);
                          const audio = new Audio(audioUrl);
                          
                          audio.onended = () => URL.revokeObjectURL(audioUrl);
                          await audio.play();
                          toast.success('Playing preview');
                        } catch (error) {
                          console.error('Preview error:', error);
                          toast.error(error.message || 'Failed to preview. Connect ElevenLabs in Integrations first.');
                        }
                      } else {
                        toast.info('OpenAI preview coming soon');
                      }
                    }}
                  >
                    <Play className="w-4 h-4 mr-1" />
                    Preview
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => {
                    if (confirm('Delete this voice?')) deleteVoiceMutation.mutate(voice.id);
                  }}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredVoices.length === 0 && (
          <div className="text-center py-12 bg-slate-50 rounded-lg">
            <p className="text-slate-500">No voices found. Add your first voice!</p>
          </div>
        )}

        {/* Add Voice Modal */}
        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Voice to Library</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Provider</Label>
                <Select value={newVoice.provider} onValueChange={(v) => setNewVoice({...newVoice, provider: v, voice_id: ''})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="openai">OpenAI</SelectItem>
                    <SelectItem value="elevenlabs">ElevenLabs</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {newVoice.provider === 'openai' ? (
                <div className="space-y-2">
                  <Label>OpenAI Voice</Label>
                  <Select value={newVoice.voice_id} onValueChange={(v) => {
                    const selected = openAIVoices.find(voice => voice.id === v);
                    setNewVoice({...newVoice, voice_id: v, name: selected.label});
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select voice" />
                    </SelectTrigger>
                    <SelectContent>
                      {openAIVoices.map(voice => (
                        <SelectItem key={voice.id} value={voice.id}>{voice.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>ElevenLabs Voice ID</Label>
                      <button
                        onClick={() => {
                          setIsManualMode(!isManualMode);
                          setNewVoice({ ...newVoice, name: '', gender: 'female', accent: 'US', description: '' });
                        }}
                        className="text-xs text-violet-600 hover:text-violet-700 underline"
                      >
                        {isManualMode ? 'Auto-detect' : 'Manual entry'}
                      </button>
                    </div>
                    <div className="relative">
                      <Input 
                        value={newVoice.voice_id} 
                        onChange={(e) => handleVoiceIdChange(e.target.value)}
                        placeholder="Paste voice ID from ElevenLabs" 
                      />
                      {isFetchingVoiceDetails && (
                        <Loader2 className="absolute right-3 top-2.5 w-5 h-5 animate-spin text-violet-600" />
                      )}
                    </div>
                    {!isManualMode && (
                      <p className="text-xs text-slate-500">Paste a voice ID and we'll auto-fetch the details</p>
                    )}
                  </div>

                  {isManualMode && (
                    <div className="space-y-2">
                      <Label>Voice Name</Label>
                      <Input value={newVoice.name} onChange={(e) => setNewVoice({...newVoice, name: e.target.value})} placeholder="e.g., Rachel - Professional Female" />
                    </div>
                  )}
                </>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={newVoice.gender} onValueChange={(v) => setNewVoice({...newVoice, gender: v})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="neutral">Neutral</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Accent</Label>
                  <Input value={newVoice.accent} onChange={(e) => setNewVoice({...newVoice, accent: e.target.value})} placeholder="e.g., US, UK, AU" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Language</Label>
                <Input value={newVoice.language} onChange={(e) => setNewVoice({...newVoice, language: e.target.value})} />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={newVoice.description} onChange={(e) => setNewVoice({...newVoice, description: e.target.value})} placeholder="Describe the voice characteristics" rows={3} />
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
                <Button onClick={() => createVoiceMutation.mutate(newVoice)} disabled={!newVoice.name || !newVoice.voice_id}>
                  <Save className="w-4 h-4 mr-2" />
                  Add Voice
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Upload Custom Voice Modal */}
        <UploadCustomVoiceModal 
          open={showUploadModal} 
          onOpenChange={setShowUploadModal}
          subAccountId={subAccountId}
          onSuccess={() => {
            queryClient.invalidateQueries(['voiceLibrary']);
            setShowUploadModal(false);
          }}
        />
      </div>
    </DashboardLayout>
  );
}