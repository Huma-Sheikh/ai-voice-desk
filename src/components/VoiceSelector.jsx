import React, { useState, useEffect } from 'react';
import { Play, Volume2, X, ExternalLink, Copy, Check, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';

const ACCENTS = [
  'All', 'African', 'American', 'Argentine', 'Australian', 'Bavarian', 'Brazilian', 
  'British', 'German', 'Indian', 'Irish', 'Italian', 'Spanish', 'French'
];

const ELEVENLABS_VOICES = [
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Sarah - Professional & Clear', description: 'The ultimate professional voice', accent: 'American', gender: 'Female' },
  { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam - Deep & Authoritative', description: 'Standard male voice', accent: 'American', gender: 'Male' },
  { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni - Calm & Soothing', description: 'Well-rounded voice', accent: 'American', gender: 'Male' },
  { id: 'VR6AewLTigWG4xSOukaG', name: 'Arnold - Energetic & Upbeat', description: 'Crisp and clear', accent: 'American', gender: 'Male' },
  { id: 'pFZP5JQG7iQjIQuC4Bku', name: 'Bella - Warm & Friendly', description: 'Soft American female', accent: 'American', gender: 'Female' },
  { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel - Conversational', description: 'Calm narration voice', accent: 'American', gender: 'Female' },
  { id: 'AZnzlk1XvdvUeBnXmlld', name: 'Domi - Strong & Confident', description: 'Professional delivery', accent: 'American', gender: 'Female' },
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Elli - Young & Energetic', description: 'Youthful and bright', accent: 'American', gender: 'Female' },
  { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Josh - Professional Male', description: 'Clear and articulate', accent: 'American', gender: 'Male' },
  { id: 'CYw3kZ02Hs0563khs1Fj', name: 'Dave - Radio Voice', description: 'Deep broadcast quality', accent: 'British', gender: 'Male' },
  { id: 'ODq5zmih8GrVes37Dizd', name: 'Patrick - News Anchor', description: 'Authoritative news voice', accent: 'American', gender: 'Male' },
  { id: 'IKne3meq5aSn9XLyUdCD', name: 'Charlie - Casual & Friendly', description: 'Conversational Australian', accent: 'Australian', gender: 'Male' },
  { id: 'onwK4e9ZLuTAKqWW03F9', name: 'Daniel - British Professional', description: 'Deep British narrator', accent: 'British', gender: 'Male' },
  { id: 'SOYHLrjzK2X1ezoPC6cr', name: 'Harry - Youthful British', description: 'Anxious young British male', accent: 'British', gender: 'Male' },
];



export default function VoiceSelector({ open, onClose, currentVoice, onSelect }) {
  const queryClient = useQueryClient();
  const [provider, setProvider] = useState(currentVoice?.provider || 'elevenlabs');
  const [accent, setAccent] = useState('All');
  const [gender, setGender] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('library');
  const [showImportModal, setShowImportModal] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState(null);
  const [audioElement, setAudioElement] = useState(null);
  const [expandedVoices, setExpandedVoices] = useState({});
  const [importError, setImportError] = useState('');

  // Fetch available voices from API (filtered by sub-account integrations)
  const { data: availableVoices = {}, isLoading: isLoadingVoices } = useQuery({
    queryKey: ['available-voices', provider],
    queryFn: async () => {
      try {
        const subAccountId = localStorage.getItem('currentSubAccountId');
        if (!subAccountId) return { elevenlabs: [], openai: [] };
        
        const response = await base44.functions.invoke('getAvailableVoices', { subAccountId });
        
        if (!response.data.success) {
          return { elevenlabs: [], openai: [] };
        }
        
        return {
          elevenlabs: response.data.voices.elevenlabs.map(v => ({
            id: v.voice_id,
            name: v.name,
            description: v.labels?.description || v.description || '',
            accent: v.labels?.accent || 'American',
            gender: v.labels?.gender || 'neutral'
          })),
          openai: response.data.voices.openai.map(v => ({
            id: v.voice_id,
            name: v.name,
            description: v.description || '',
            accent: 'American',
            gender: v.description?.includes('Male') ? 'Male' : v.description?.includes('Female') ? 'Female' : 'Neutral'
          }))
        };
      } catch (error) {
        console.error('Failed to fetch available voices:', error);
        return { elevenlabs: [], openai: [] };
      }
    },
    enabled: open,
    staleTime: 5 * 60 * 1000
  });

  // Fetch imported voices from database (ALL providers)
  const { data: importedVoices = [], refetch: refetchImported } = useQuery({
    queryKey: ['imported-voices'],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return [];
      const voices = await base44.entities.VoiceLibrary.filter({ 
        is_custom: true,
        sub_account_id: subAccountId 
      });
      return voices.map(v => ({
        entityId: v.id, // Use the entity ID for deletion
        id: v.voice_id, // Use voice_id for playback
        name: v.name,
        description: v.description || '',
        accent: v.accent || 'American',
        gender: v.gender || 'neutral',
        provider: v.provider
      }));
    },
    enabled: open,
    refetchOnMount: true,
    refetchOnWindowFocus: false
  });

  const voices = provider === 'elevenlabs' ? (availableVoices.elevenlabs || []) : (availableVoices.openai || []);

  const filteredVoices = voices.filter(voice => {
    const matchesAccent = accent === 'All' || voice.accent === accent;
    const matchesGender = gender === 'All' || voice.gender === gender;
    const matchesSearch = searchQuery === '' || 
      voice.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      voice.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      voice.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesAccent && matchesGender && matchesSearch;
  });

  const handlePlayVoice = async (voiceId) => {
    if (playingVoiceId === voiceId) {
      // Stop current playback
      if (audioElement) {
        audioElement.pause();
        audioElement.currentTime = 0;
      }
      setPlayingVoiceId(null);
      return;
    }

    setPlayingVoiceId(voiceId);

    try {
      if (provider === 'elevenlabs') {
        const subAccountId = localStorage.getItem('currentSubAccountId');
        const response = await base44.functions.invoke('previewElevenLabsVoice', { 
          voice_id: voiceId,
          subAccountId 
        });
        
        if (response.data.error) {
          toast.error(response.data.error);
          setPlayingVoiceId(null);
          return;
        }
        
        // Convert base64 to audio and play
        const audioBlob = new Blob(
          [Uint8Array.from(atob(response.data.audio_base64), c => c.charCodeAt(0))],
          { type: response.data.content_type }
        );
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        
        audio.onended = () => {
          setPlayingVoiceId(null);
          URL.revokeObjectURL(audioUrl);
        };
        
        audio.onerror = () => {
          setPlayingVoiceId(null);
          toast.error('Failed to play audio');
        };
        
        setAudioElement(audio);
        await audio.play();
      } else {
        // OpenAI preview (simulated for now)
        toast.info('OpenAI voice preview coming soon');
        setTimeout(() => setPlayingVoiceId(null), 2000);
      }
    } catch (error) {
      console.error('Preview error:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Failed to preview voice';
      toast.error(errorMsg);
      setPlayingVoiceId(null);
    }
  };

  const handleImportVoiceFromLibrary = async (voice) => {
    try {
      console.log('Importing voice from library:', voice);
      
      // Check if already imported
      const existing = importedVoices?.find(v => v.id === voice.id && v.accent === voice.accent);
      if (existing) {
        toast.info('Voice already imported');
        setActiveTab('imported');
        return;
      }
      
      const subAccountId = localStorage.getItem('currentSubAccountId');
      await base44.entities.VoiceLibrary.create({
        name: voice.name,
        provider: provider,
        voice_id: voice.id,
        gender: voice.gender || 'neutral',
        accent: voice.accent || 'American',
        description: voice.description || '',
        is_custom: true,
        sub_account_id: subAccountId
      });
      
      toast.success(`Imported ${voice.name}!`);
      await refetchImported();
      setActiveTab('imported');
    } catch (error) {
      console.error('Import from library error:', error);
      toast.error('Failed to import voice: ' + (error.message || 'Unknown error'));
    }
  };

  const handleImportVoice = async (voice) => {
    try {
      setImportError('');
      console.log('Starting import for voice:', voice);
      
      // If it's a custom voice ID (just pasted), fetch full details from ElevenLabs
      if (!voice.name || voice.name === 'Custom Voice') {
        if (provider === 'elevenlabs') {
          toast.info('Fetching voice details...');
          
          try {
            const subAccountId = localStorage.getItem('currentSubAccountId');
            const response = await base44.functions.invoke('getElevenLabsVoiceDetails', { 
              voice_id: voice.id,
              subAccountId 
            });
            
            console.log('Voice details response:', response.data);
            
            if (response.data.error || !response.data.success) {
              const errorMsg = 'This voice is not in your ElevenLabs account. Please add it to your account first or use a different voice ID.';
              setImportError(errorMsg);
              toast.error(errorMsg);
              return;
            }
            
            // Use the fetched voice data (response.data already contains the parsed response)
            const voiceData = response.data.voice;
            voice = {
              id: voiceData.voice_id,
              name: voiceData.name,
              description: voiceData.description || '',
              accent: voiceData.accent || 'American',
              gender: voiceData.gender || 'neutral'
            };
            
            console.log('Mapped voice data:', voice);
          } catch (fetchError) {
            console.error('Fetch error:', fetchError);
            const errorMsg = 'This voice is not in your ElevenLabs account. Please add it to your account first or use a different voice ID.';
            setImportError(errorMsg);
            toast.error(errorMsg, { duration: 5000 });
            return;
          }
        }
      }
      
      const subAccountId = localStorage.getItem('currentSubAccountId');
      
      console.log('Creating voice library entry:', {
        name: voice.name,
        provider: provider,
        voice_id: voice.id,
        gender: voice.gender || 'neutral',
        accent: voice.accent || 'American',
        description: voice.description || '',
        is_custom: true,
        sub_account_id: subAccountId
      });
      
      const created = await base44.entities.VoiceLibrary.create({
        name: voice.name,
        provider: provider,
        voice_id: voice.id,
        gender: voice.gender || 'neutral',
        accent: voice.accent || 'American',
        description: voice.description || '',
        is_custom: true,
        sub_account_id: subAccountId
      });
      
      console.log('Voice created:', created);
      
      toast.success(`Imported ${voice.name}!`);
      
      // Refresh imported voices list and invalidate all related queries
      await refetchImported();
      queryClient.invalidateQueries({ queryKey: ['voiceLibrary'] }); // Invalidate VoiceLibrary page query
      
      setShowImportModal(false);
      setActiveTab('imported'); // Switch to imported tab
      setImportError(''); // Clear any errors
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Failed to import voice: ' + (error.message || 'Unknown error'));
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Select Voice</DialogTitle>
          </DialogHeader>

          <div className="flex gap-6 flex-1 overflow-hidden">
            {/* Left Sidebar - Filters */}
            <div className="w-48 flex-shrink-0 space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-700">Provider</Label>
                <Select value={provider} onValueChange={setProvider}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="elevenlabs">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">11</span>
                        ElevenLabs
                      </div>
                    </SelectItem>
                    <SelectItem value="openai">
                      <div className="flex items-center gap-2">
                        <span>🤖</span>
                        OpenAI
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-700">Accent</Label>
                <Select value={accent} onValueChange={setAccent}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACCENTS.map(acc => (
                      <SelectItem key={acc} value={acc}>{acc}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-700">Gender</Label>
                <RadioGroup value={gender} onValueChange={setGender}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="All" id="all" />
                    <Label htmlFor="all" className="text-sm font-normal cursor-pointer">All</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Male" id="male" />
                    <Label htmlFor="male" className="text-sm font-normal cursor-pointer">Male</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Female" id="female" />
                    <Label htmlFor="female" className="text-sm font-normal cursor-pointer">Female</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Neutral" id="neutral" />
                    <Label htmlFor="neutral" className="text-sm font-normal cursor-pointer">Neutral</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <TabsList>
                    <TabsTrigger value="library">Library</TabsTrigger>
                    <TabsTrigger value="imported">Imported</TabsTrigger>
                    <TabsTrigger value="cloned">Cloned</TabsTrigger>
                  </TabsList>
                  <Button onClick={() => setShowImportModal(true)} variant="outline" size="sm">
                    + Import Voice
                  </Button>
                </div>

                <Input
                  placeholder="Search by name or ID"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="mb-4"
                />

                <TabsContent value="library" className="flex-1 overflow-y-auto space-y-3 mt-0 max-h-[450px]">
                  {filteredVoices.map(voice => {
                    const isExpanded = expandedVoices[voice.id];
                    const hasLongDescription = voice.description && voice.description.length > 100;
                    
                    return (
                      <div key={voice.id} className="border rounded-lg p-4 hover:bg-slate-50 transition-colors">
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => handlePlayVoice(voice.id)}
                            className="w-10 h-10 rounded-lg bg-violet-100 hover:bg-violet-200 flex items-center justify-center flex-shrink-0 transition-colors"
                          >
                            {playingVoiceId === voice.id ? (
                              <Volume2 className="w-5 h-5 text-violet-600 animate-pulse" />
                            ) : (
                              <Play className="w-5 h-5 text-violet-600" />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-slate-900 mb-1">{voice.name}</h4>
                            {voice.description && (
                              <div className="mb-2">
                                <p className={`text-sm text-slate-600 ${!isExpanded && hasLongDescription ? 'line-clamp-2' : ''}`}>
                                  {voice.description}
                                </p>
                                {hasLongDescription && (
                                  <button
                                    onClick={() => setExpandedVoices(prev => ({ ...prev, [voice.id]: !prev[voice.id] }))}
                                    className="text-xs text-violet-600 hover:text-violet-700 flex items-center gap-1 mt-1"
                                  >
                                    {isExpanded ? (
                                      <>Less <ChevronUp className="w-3 h-3" /></>
                                    ) : (
                                      <>More <ChevronDown className="w-3 h-3" /></>
                                    )}
                                  </button>
                                )}
                              </div>
                            )}
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="outline" className="text-xs">{voice.accent}</Badge>
                              <Badge variant="outline" className="text-xs">{voice.gender}</Badge>
                              <span className="text-xs text-slate-500 flex items-center gap-1">
                                ID: {voice.id}
                                <button 
                                  onClick={() => {
                                    navigator.clipboard.writeText(voice.id);
                                    toast.success('Copied to clipboard');
                                  }}
                                  className="hover:text-slate-700"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              size="sm"
                              variant="outline"
                              onClick={() => handleImportVoiceFromLibrary(voice)}
                            >
                              Import
                            </Button>
                            <Button 
                              size="sm"
                              onClick={() => {
                                onSelect({ provider, voice_id: voice.id, voice_name: voice.name });
                                onClose();
                              }}
                            >
                              Select
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {isLoadingVoices ? (
                    <div className="text-center py-12 text-slate-500">
                      <p>Loading voices...</p>
                    </div>
                  ) : filteredVoices.length === 0 && voices.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <p>No voices available</p>
                      <p className="text-sm">Connect {provider === 'elevenlabs' ? 'ElevenLabs' : 'OpenAI'} in Settings to access voices</p>
                    </div>
                  ) : filteredVoices.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <p>Sorry — we couldn't find any voice</p>
                      <p className="text-sm">We couldn't find a voice that matches your query</p>
                    </div>
                  ) : null}
                </TabsContent>

                <TabsContent value="imported" className="flex-1 overflow-y-auto space-y-3 mt-0 max-h-[450px]">
                  {importedVoices.filter(v => v.provider === provider).length > 0 ? (
                    importedVoices.filter(v => v.provider === provider).map(voice => {
                      const isExpanded = expandedVoices[voice.id];
                      const hasLongDescription = voice.description && voice.description.length > 100;
                      
                      return (
                        <div key={voice.id} className="border rounded-lg p-4 hover:bg-slate-50 transition-colors">
                          <div className="flex items-start gap-3">
                            <button
                              onClick={() => handlePlayVoice(voice.id)}
                              className="w-10 h-10 rounded-lg bg-violet-100 hover:bg-violet-200 flex items-center justify-center flex-shrink-0 transition-colors"
                            >
                              {playingVoiceId === voice.id ? (
                                <Volume2 className="w-5 h-5 text-violet-600 animate-pulse" />
                              ) : (
                                <Play className="w-5 h-5 text-violet-600" />
                              )}
                            </button>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-slate-900 mb-1">{voice.name}</h4>
                              {voice.description && (
                                <div className="mb-2">
                                  <p className={`text-sm text-slate-600 ${!isExpanded && hasLongDescription ? 'line-clamp-2' : ''}`}>
                                    {voice.description}
                                  </p>
                                  {hasLongDescription && (
                                    <button
                                      onClick={() => setExpandedVoices(prev => ({ ...prev, [voice.id]: !prev[voice.id] }))}
                                      className="text-xs text-violet-600 hover:text-violet-700 flex items-center gap-1 mt-1"
                                    >
                                      {isExpanded ? (
                                        <>Less <ChevronUp className="w-3 h-3" /></>
                                      ) : (
                                        <>More <ChevronDown className="w-3 h-3" /></>
                                      )}
                                    </button>
                                  )}
                                </div>
                              )}
                              <div className="flex flex-wrap gap-2">
                                <Badge variant="outline" className="text-xs">{voice.accent}</Badge>
                                <Badge variant="outline" className="text-xs">{voice.gender}</Badge>
                                <span className="text-xs text-slate-500">ID: {voice.id}</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm"
                                variant="outline"
                                onClick={async () => {
                                  try {
                                    await base44.entities.VoiceLibrary.delete(voice.entityId);
                                    toast.success('Voice deleted');
                                    refetchImported();
                                  } catch (error) {
                                    toast.error('Failed to delete voice');
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="sm"
                                onClick={() => {
                                  onSelect({ provider, voice_id: voice.id, voice_name: voice.name });
                                  onClose();
                                }}
                              >
                                Select
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12 text-slate-500">
                      <p>No imported voices yet</p>
                      <Button className="mt-4" onClick={() => setShowImportModal(true)}>
                        Import Your First Voice
                      </Button>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="cloned" className="flex-1 overflow-y-auto mt-0">
                  <div className="text-center py-12 text-slate-500">
                    <p>No cloned voices yet</p>
                    <p className="text-sm">Clone voices from the {provider === 'elevenlabs' ? 'ElevenLabs' : 'OpenAI'} dashboard</p>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="text-xs text-slate-500 text-right mt-4">
                {filteredVoices.length} results
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Import Voice Modal */}
      <Dialog open={showImportModal} onOpenChange={setShowImportModal}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Import Voice from {provider === 'elevenlabs' ? 'ElevenLabs' : 'OpenAI'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 overflow-y-auto flex-1">
            <div className="p-4 border rounded-lg bg-slate-50 space-y-3">
              <div>
                <Label className="font-medium text-sm">Find a Voice on ElevenLabs</Label>
                <p className="text-xs text-slate-600 mt-1">Browse the voice library, copy the voice ID, and paste it below</p>
              </div>
              <Button 
                variant="outline"
                className="w-full"
                onClick={() => {
                  const url = provider === 'elevenlabs' 
                    ? 'https://elevenlabs.io/voice-library'
                    : 'https://platform.openai.com/docs/guides/text-to-speech';
                  window.open(url, '_blank');
                }}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Open Voice Library
              </Button>
              <div className="space-y-2">
                <Label className="text-xs">Voice ID</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Paste voice ID from ElevenLabs..."
                    id="voice-id-input"
                    onChange={() => setImportError('')}
                  />
                  <Button onClick={async () => {
                    const input = document.getElementById('voice-id-input');
                    const voiceId = input.value.trim();
                    if (!voiceId) {
                      toast.error('Please enter a voice ID');
                      return;
                    }
                    
                    try {
                      await handleImportVoice({ id: voiceId, name: 'Custom Voice', description: 'Imported voice' });
                      input.value = '';
                    } catch (error) {
                      console.error('Button import error:', error);
                    }
                  }}>
                    Add
                  </Button>
                </div>
                {importError && (
                  <p className="text-xs text-red-600 mt-1">
                    {importError}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Quick Add - Popular Voices</Label>
              <div className="space-y-2 max-h-64 overflow-y-auto border rounded-lg p-3">
                {voices.slice(0, 6).map(voice => (
                  <div key={voice.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div className="flex-1 min-w-0 mr-3">
                      <h4 className="font-medium text-sm text-slate-900">{voice.name}</h4>
                      <p className="text-xs text-slate-600 truncate">{voice.description}</p>
                      <span className="text-xs text-slate-500">ID: {voice.id}</span>
                    </div>
                    <Button size="sm" onClick={() => handleImportVoiceFromLibrary(voice)} className="flex-shrink-0">
                      Import
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}