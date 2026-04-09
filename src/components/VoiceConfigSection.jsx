import React, { useState, useEffect } from 'react';
import { Volume2, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import VoiceSelector from './VoiceSelector';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

const LANGUAGES = [
  { code: 'en-US', label: 'English', flag: '🇺🇸' },
  { code: 'en-GB', label: 'English (UK)', flag: '🇬🇧' },
  { code: 'es', label: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', label: 'French', flag: '🇫🇷' },
  { code: 'de', label: 'German', flag: '🇩🇪' },
  { code: 'it', label: 'Italian', flag: '🇮🇹' },
  { code: 'pt', label: 'Portuguese', flag: '🇵🇹' },
  { code: 'nl', label: 'Dutch', flag: '🇳🇱' },
  { code: 'pl', label: 'Polish', flag: '🇵🇱' },
  { code: 'ja', label: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', label: 'Korean', flag: '🇰🇷' },
  { code: 'zh', label: 'Chinese', flag: '🇨🇳' },
];

export default function VoiceConfigSection({ agent, onChange }) {
  const [language, setLanguage] = useState(agent?.language || 'en-US');
  const [voiceProvider, setVoiceProvider] = useState(agent?.voice_provider || 'elevenlabs');
  const [showVoiceSelector, setShowVoiceSelector] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState({
    provider: agent?.voice_provider || 'elevenlabs',
    voice_id: agent?.voice_id || 'EXAVITQu4vr4xnSDxMaL',
    voice_name: agent?.voice_name || 'Jessica',
    accent: agent?.accent || 'american',
    gender: agent?.gender || 'female'
  });

  // Update when agent prop changes
  useEffect(() => {
    if (agent) {
      setLanguage(agent.language || 'en-US');
      setVoiceProvider(agent.voiceProvider || 'elevenlabs');
      setSelectedVoice({
        provider: agent.voiceProvider || 'elevenlabs',
        voice_id: agent.selectedVoice || 'EXAVITQu4vr4xnSDxMaL',
        voice_name: agent.voiceName || 'Jessica',
        accent: agent.accent || 'american',
        gender: agent.gender || 'female'
      });
    }
  }, [agent]);

  useEffect(() => {
    // Update voice when provider changes
    if (voiceProvider !== selectedVoice.provider) {
      // Reset to default voice for the new provider
      if (voiceProvider === 'elevenlabs') {
        setSelectedVoice({
          provider: 'elevenlabs',
          voice_id: 'EXAVITQu4vr4xnSDxMaL',
          voice_name: 'Sarah',
          accent: 'American',
          gender: 'Female'
        });
      } else {
        setSelectedVoice({
          provider: 'openai',
          voice_id: 'alloy',
          voice_name: 'Alloy',
          accent: 'American',
          gender: 'Neutral'
        });
      }
    }
  }, [voiceProvider]);

  const handleVoiceSelect = (voice) => {
    setSelectedVoice(voice);
    setVoiceProvider(voice.provider);
    onChange && onChange({ 
      voice_provider: voice.provider,
      voice_id: voice.voice_id,
      voice_name: voice.name || voice.voice_name,
      accent: voice.accent || 'american',
      gender: voice.gender || 'female'
    });
  };

  const handleListenVoice = async () => {
    if (selectedVoice.provider === 'elevenlabs') {
      try {
        toast.info('Generating preview...');
        console.log('Calling preview with voice_id:', selectedVoice.voice_id);
        
        const subAccountId = localStorage.getItem('currentSubAccountId');
        const response = await base44.functions.invoke('previewElevenLabsVoice', { 
          voice_id: selectedVoice.voice_id,
          subAccountId 
        });
        console.log('Preview response:', response);
        
        if (response.data.error) {
          toast.error(response.data.error);
          return;
        }
        
        const audioBlob = new Blob(
          [Uint8Array.from(atob(response.data.audio_base64), c => c.charCodeAt(0))],
          { type: response.data.content_type }
        );
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        
        audio.onended = () => URL.revokeObjectURL(audioUrl);
        await audio.play();
        toast.success('Playing voice');
      } catch (error) {
        console.error('Listen error:', error);
        console.error('Error response:', error.response);
        const errorMsg = error.response?.data?.error || error.message || 'Failed to preview voice';
        toast.error(errorMsg);
        console.log('Showing error:', errorMsg);
      }
    } else {
      toast.info('OpenAI preview coming soon');
    }
  };

  const selectedLanguage = LANGUAGES.find(l => l.code === language);

  return (
    <div className="space-y-6">
      {/* Language Selection */}
      <div className="space-y-2">
        <Label>Language</Label>
        <p className="text-xs text-slate-600">The language your agent understands. Should be the same language as the agent speaks.</p>
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger>
            <SelectValue>
              <div className="flex items-center gap-2">
                <span>{selectedLanguage?.flag}</span>
                <span>{selectedLanguage?.label}</span>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map(lang => (
              <SelectItem key={lang.code} value={lang.code}>
                <div className="flex items-center gap-2">
                  <span>{lang.flag}</span>
                  <span>{lang.label}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Voice Provider & STT Provider */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-xs">Voice Provider</Label>
          <Select value={voiceProvider} onValueChange={setVoiceProvider}>
            <SelectTrigger>
              <SelectValue>
                <div className="flex items-center gap-2">
                  {voiceProvider === 'elevenlabs' ? (
                    <>
                      <span className="font-bold text-sm">11</span>
                      <span>ElevenLabs</span>
                    </>
                  ) : (
                    <>
                      <span>🤖</span>
                      <span>OpenAI</span>
                    </>
                  )}
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="elevenlabs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">11</span>
                  <span>ElevenLabs</span>
                </div>
              </SelectItem>
              <SelectItem value="openai">
                <div className="flex items-center gap-2">
                  <span>🤖</span>
                  <span>OpenAI</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-xs">STT Provider</Label>
          <Select defaultValue="deepgram">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="deepgram">
                <div className="flex items-center gap-2">
                  <span>🎙️</span>
                  <span>Deepgram</span>
                </div>
              </SelectItem>
              <SelectItem value="openai">
                <div className="flex items-center gap-2">
                  <span>🤖</span>
                  <span>OpenAI Whisper</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Voice Display */}
      <div className="space-y-2">
        <Label>Voice</Label>
        <p className="text-xs text-slate-600">Choose the language and voice of the agent or clone your own.</p>
        
        <div className="border rounded-lg p-4 bg-slate-50">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-medium text-slate-900">{selectedVoice.voice_name}</h4>
                <Badge variant="outline" className="text-xs">{selectedLanguage?.label}</Badge>
                <Badge variant="outline" className="text-xs capitalize">{voiceProvider}</Badge>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span>ID: {selectedVoice.voice_id}</span>
                <span>•</span>
                <span className="capitalize">{selectedVoice.accent}</span>
                <span>•</span>
                <span className="capitalize">{selectedVoice.gender}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleListenVoice}>
                <Volume2 className="w-4 h-4 mr-2" />
                Listen
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowVoiceSelector(true)}>
                <Edit2 className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </div>
          </div>
        </div>
      </div>

      <VoiceSelector
        open={showVoiceSelector}
        onClose={() => setShowVoiceSelector(false)}
        currentVoice={selectedVoice}
        onSelect={handleVoiceSelect}
      />
    </div>
  );
}