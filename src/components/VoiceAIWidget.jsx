import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Phone, Mic, Volume2, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function VoiceAIWidget({ config = {}, agentName = 'AI Agent', agentId = '', onCallStart, onCallEnd, previewMode = false, isSpeaking = false, embeddedMode = false }) {
  console.log('🎯 VoiceAIWidget MOUNTED with props:', { agentId, agentName, previewMode, config });
  console.log('🎯 AgentId type:', typeof agentId, '| Value:', agentId, '| Length:', agentId?.length);
  
  if (!agentId) {
    console.error('⚠️ WARNING: VoiceAIWidget mounted WITHOUT agentId!');
    console.error('⚠️ Props:', { config, agentName, agentId, previewMode });
  } else {
    console.log('✅ AgentId present:', agentId);
  }
  
  const [isOpen, setIsOpen] = useState(previewMode || embeddedMode ? true : false);
  const [isListening, setIsListening] = useState(false);
  const callStateRef = useRef('idle');
  const [callDuration, setCallDuration] = useState(0);
  const [isAvailable, setIsAvailable] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(100);
  const [audioDevices, setAudioDevices] = useState([]);
  const [selectedMic, setSelectedMic] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState([]);
  const [debugStatus, setDebugStatus] = useState('Idle');
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const silenceThresholdRef = useRef(1000);
  const silenceTimeoutRef = useRef(null);

  const appearance = config.appearance || {};
  const general = config.general || {};
  const branding = config.branding || {};
  const layout = config.layout || {};
  const popup = config.popup || {};
  const animation = config.animation || {};
  const widgetColor = appearance.widgetColor || appearance.accentColor || '#10b981';
  const callButtonColor = appearance.callButtonColor || '#6366f1';
  const sphereColor = appearance.sphereColor || appearance.accentColor || '#10b981';
  const availableDotColor = appearance.availableDotColor || appearance.accentColor || '#10b981';
  const backgroundColor = appearance.backgroundColor || '#1e293b';
  const textColor = appearance.textColor || '#ffffff';
  const buttonShape = appearance.buttonShape || 'circle';
  const buttonIcon = appearance.buttonIcon || 'phone';
  const buttonIconUrl = appearance.buttonIconUrl || '';
  const companyLogo = branding.showBranding ? (branding.companyLogo || '') : '';
  const companyName = branding.companyName || agentName;
  const position = layout.position || 'bottom-right';
  
  const animationStyle = animation.style || 'bounce';
  const animationSpeed = animation.speed || 'normal';
  const enableEntrance = animation.enableEntrance !== false;

  const getAnimationDuration = () => {
    switch (animationSpeed) {
      case 'slow': return 1.5;
      case 'fast': return 0.5;
      default: return 1;
    }
  };

  const getAnimationVariants = () => {
    const duration = getAnimationDuration();
    switch (animationStyle) {
      case 'bounce':
        return {
          initial: enableEntrance ? { scale: 0, y: 50 } : { scale: 1 },
          animate: { scale: 1, y: 0 },
          transition: { type: 'spring', bounce: 0.5, duration }
        };
      case 'slide':
        return {
          initial: enableEntrance ? { x: 100, opacity: 0 } : { x: 0, opacity: 1 },
          animate: { x: 0, opacity: 1 },
          transition: { duration }
        };
      case 'fade':
        return {
          initial: enableEntrance ? { opacity: 0 } : { opacity: 1 },
          animate: { opacity: 1 },
          transition: { duration }
        };
      case 'scale':
        return {
          initial: enableEntrance ? { scale: 0 } : { scale: 1 },
          animate: { scale: 1 },
          transition: { duration }
        };
      case 'none':
        return {
          initial: { scale: 1 },
          animate: { scale: 1 }
        };
      default:
        return {
          initial: { scale: 0 },
          animate: { scale: 1 }
        };
    }
  };

  // Get available microphones
  useEffect(() => {
    async function getDevices() {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const mics = devices.filter(device => device.kind === 'audioinput');
        setAudioDevices(mics);
        if (mics.length > 0) setSelectedMic(mics[0].deviceId);
      } catch (err) {
        console.error('Error getting audio devices:', err);
      }
    }
    getDevices();
  }, []);

  // Popup message timer
  useEffect(() => {
    if (popup.enabled && !isOpen && !showPopup) {
      const timer = setTimeout(() => {
        setShowPopup(true);
      }, (popup.delay || 5) * 1000);
      return () => clearTimeout(timer);
    }
  }, [popup.enabled, popup.delay, isOpen, showPopup]);

  // Animated sphere
  useEffect(() => {
    if (!canvasRef.current || !isOpen) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width = 300;
    const height = canvas.height = 300;
    
    let animationId;
    let rotation = 0;
    let moveOffset = 0;

    const drawSphere = () => {
      ctx.clearRect(0, 0, width, height);
      
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = 100;
      const points = 800;
      
      rotation += isListening ? 0.02 : 0.005;
      moveOffset += isListening ? 0.05 : 0;

      for (let i = 0; i < points; i++) {
        const phi = Math.acos(-1 + (2 * i) / points);
        const theta = Math.sqrt(points * Math.PI) * phi + rotation;
        
        const x = radius * Math.cos(theta) * Math.sin(phi);
        const y = radius * Math.sin(theta) * Math.sin(phi);
        const z = radius * Math.cos(phi);
        
        // Apply wave effect when listening and movement when speaking
        const wave = isListening ? Math.sin(rotation * 3 + i * 0.1) * 5 : 0;
        const speakingMove = isSpeaking ? Math.sin(moveOffset * 2 + i * 0.05) * 8 : 0;
        
        const scale = (z + radius) / (2 * radius);
        const size = 2 * scale + (isSpeaking ? Math.abs(speakingMove) * 0.2 : 0);
        const opacity = 0.3 + scale * 0.7;
        
        ctx.fillStyle = `${sphereColor}${Math.floor(opacity * 255).toString(16).padStart(2, '0')}`;
        ctx.beginPath();
        ctx.arc(centerX + x + wave + speakingMove, centerY + y + wave, size, 0, Math.PI * 2);
        ctx.fill();
      }
      
      animationId = requestAnimationFrame(drawSphere);
    };

    drawSphere();
    return () => cancelAnimationFrame(animationId);
  }, [isOpen, isListening, sphereColor, isSpeaking]);

  // Call duration timer
  useEffect(() => {
    if (!isListening) return;
    
    const interval = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isListening]);

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const playGreeting = async () => {
    console.log('🎤 playGreeting called, agentId:', agentId);
    if (!agentId) {
      console.error('❌ No agentId, skipping greeting');
      return;
    }
    try {
      const greetingText = general.greeting || 'Hello! How can I help you today?';
      console.log('📝 Greeting text:', greetingText);
      
      console.log('🔄 Calling generateVoiceGreeting function...');
      const response = await base44.functions.invoke('generateVoiceGreeting', {
        agentId,
        text: greetingText
      });
      
      console.log('✅ Greeting response:', response.data);
      
      if (response.data.audioUrl) {
        setMessages([{ role: 'agent', text: greetingText, time: new Date() }]);
        const audio = new Audio(response.data.audioUrl);
        console.log('▶️ Playing greeting audio...');
        await audio.play();
        console.log('✅ Greeting audio finished');
      } else {
        console.warn('⚠️ No audioUrl in response');
      }
    } catch (error) {
      console.error('❌ Error generating greeting:', error);
      toast.error('Failed to play greeting: ' + error.message);
    }
  };

  const startContinuousRecording = async () => {
    console.log('📞 startContinuousRecording called');
    console.log('isListening state:', isListening);
    setDebugStatus('🎙️ Starting recording...');
    
    console.log('🎙️ Starting continuous recording...');
    try {
      console.log('🔐 Requesting microphone access...');
      setDebugStatus('🔐 Requesting mic access...');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false
        }
      });
      streamRef.current = stream;
      console.log('✅ Microphone access granted!');
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          console.log('🎵 Audio chunk received:', event.data.size, 'bytes, total chunks:', audioChunksRef.current.length);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        console.log('⏹️ Recording stopped! Blob size:', audioBlob.size, 'bytes');
        setDebugStatus(`⏹️ Stopped. Size: ${audioBlob.size} bytes`);
        
        if (audioBlob.size > 5000) {
          console.log('✅ Audio large enough, processing...');
          setDebugStatus('✅ Processing audio...');
          await processVoiceInput(audioBlob);
        } else {
          console.log('⚠️ Audio too small, skipping. Size:', audioBlob.size);
          setDebugStatus(`⚠️ Audio too small (${audioBlob.size})`);
          if (callStateRef.current === 'active' && !isProcessing) {
            console.log('🔄 Restarting recording...');
            setDebugStatus('🔄 Restarting...');
            setTimeout(() => startContinuousRecording(), 500);
          }
        }
      };

      mediaRecorder.start(100);
      console.log('🎙️ MediaRecorder started, state:', mediaRecorder.state);
      setDebugStatus('🎙️ Recording... speak now!');

      // Silence detection with verbose logging
      let lastChunkCount = 0;
      let silenceCounter = 0;
      let recordingStartTime = Date.now();
      let checkCount = 0;

      const silenceCheckInterval = setInterval(() => {
        checkCount++;
        const now = Date.now();
        const timeSinceRecordingStart = now - recordingStartTime;
        const currentChunkCount = audioChunksRef.current.length;

        if (checkCount % 10 === 0) {
          console.log(`📊 Recording status - Time: ${(timeSinceRecordingStart/1000).toFixed(1)}s, Chunks: ${currentChunkCount}, Silence: ${silenceCounter}`);
        }

        // Check if new audio data arrived
        if (currentChunkCount > lastChunkCount) {
          silenceCounter = 0;
          lastChunkCount = currentChunkCount;
          console.log('🔊 AUDIO DETECTED! Chunks:', currentChunkCount, '- resetting silence counter');
        } else {
          silenceCounter++;
          if (silenceCounter % 5 === 0) {
            console.log('🤫 Silence count:', silenceCounter);
          }
        }

        // Stop after: 1 second of recording + 20 silence checks (2 seconds) + audio received
        if (timeSinceRecordingStart > 1000 && silenceCounter >= 20 && lastChunkCount > 0) {
          console.log('✅ Silence detected after audio! Stopping recording.');
          console.log('Final stats - Time:', (timeSinceRecordingStart/1000).toFixed(1), 's, Chunks:', currentChunkCount);
          clearInterval(silenceCheckInterval);
          if (mediaRecorder.state === 'recording') {
            mediaRecorder.stop();
          }
        } else if (timeSinceRecordingStart > 10000) {
          console.log('⏰ Max recording time (10s) reached, stopping.');
          clearInterval(silenceCheckInterval);
          if (mediaRecorder.state === 'recording') {
            mediaRecorder.stop();
          }
        }
      }, 100);

      silenceTimeoutRef.current = silenceCheckInterval;
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('Microphone access denied: ' + error.message);
    }
  };

  const processVoiceInput = async (audioBlob) => {
    console.log('🔄 processVoiceInput CALLED with blob size:', audioBlob.size);
    setDebugStatus('🔄 Processing...');
    
    if (!agentId) {
      console.log('❌ Skipping processing - no agentId:', agentId);
      setDebugStatus(`❌ Skip - no agent ID`);
      toast.error(`Cannot process: missing agent ID`);
      return;
    }
    
    if (callStateRef.current !== 'active') {
      console.log('❌ Call not active, skipping processing. State:', callStateRef.current);
      setDebugStatus(`❌ Call ended`);
      return;
    }
    
    console.log('🔄 Processing voice input, blob size:', audioBlob.size);
    setIsProcessing(true);
    setDebugStatus('📤 Sending to AI...');
    try {
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      
      reader.onloadend = async () => {
        try {
          const base64Audio = reader.result.split(',')[1];
          console.log('📤 Calling simulateCall function with audio length:', base64Audio.length);
          console.log('📤 AgentId:', agentId);
          console.log('📤 Context messages:', messages.length);
          setDebugStatus('📤 Calling simulateCall API...');
          
          const response = await base44.functions.invoke('simulateCall', {
            agentId,
            audioData: base64Audio,
            conversationContext: messages.map(msg => ({ role: msg.role, content: msg.text }))
          });

          console.log('📥 Response received:', response.data);
          setDebugStatus('📥 Response received!');

          if (response.data.error) {
            console.error('❌ Error from backend:', response.data.error);
            setDebugStatus('❌ Error: ' + response.data.error);
            toast.error('Error: ' + response.data.error, { duration: 5000 });
            setIsProcessing(false);
            if (isListening) setTimeout(() => startContinuousRecording(), 500);
            return;
          }

          const { transcription, agentResponse, audioUrl } = response.data;

          // Add user message
          if (transcription) {
            console.log('✅ User said:', transcription);
            setDebugStatus('✅ You: ' + transcription.substring(0, 30));
            setMessages(prev => [...prev, { role: 'user', text: transcription, time: new Date() }]);
            toast.success('You: ' + transcription.substring(0, 50));
          } else {
            console.warn('⚠️ No transcription received!');
            setDebugStatus('⚠️ No transcription');
            toast.warning('No speech detected');
          }

          // Add agent response
          if (agentResponse) {
            console.log('✅ Agent replied:', agentResponse);
            setDebugStatus('✅ Agent: ' + agentResponse.substring(0, 30));
            setMessages(prev => [...prev, { role: 'agent', text: agentResponse, time: new Date() }]);
          } else {
            console.warn('⚠️ No agent response!');
          }

          // Play agent audio response
          if (audioUrl) {
            console.log('▶️ Playing agent audio response...');
            setDebugStatus('▶️ Playing audio...');
            const audio = new Audio(audioUrl);
            await audio.play().catch(err => console.error('Error playing audio:', err));
            console.log('✅ Agent audio played');
            setDebugStatus('✅ Audio played');
          } else {
            console.warn('⚠️ No audio URL received!');
            setDebugStatus('⚠️ No audio');
          }
          
          setIsProcessing(false);
          if (callStateRef.current === 'active') {
            console.log('🔄 Restarting recording for next input...');
            setDebugStatus('🔄 Ready for next input');
            setTimeout(() => startContinuousRecording(), 500);
          }
        } catch (error) {
          console.error('❌ CALL FAILED:', error);
          console.error('Error details:', error.response?.data || error.message);
          console.error('Full error:', error);
          setDebugStatus('❌ Failed: ' + error.message);
          toast.error('Call failed: ' + (error.response?.data?.error || error.message), { duration: 10000 });
          alert('CRITICAL ERROR:\n\n' + JSON.stringify(error.response?.data || error.message, null, 2));
          setIsProcessing(false);
          if (callStateRef.current === 'active') setTimeout(() => startContinuousRecording(), 500);
        }
      };
    } catch (error) {
      console.error('❌ Error in processVoiceInput outer catch:', error);
      toast.error('Failed to process: ' + error.message);
      setIsProcessing(false);
      if (isListening) setTimeout(() => startContinuousRecording(), 500);
    }
  };

  const handleStartCall = async () => {
    console.log('=== START CALL CLICKED ===');
    console.log('Agent ID:', agentId);
    console.log('Agent Name:', agentName);
    console.log('Preview Mode:', previewMode);
    
    if (!agentId) {
      const errorMsg = '❌ CRITICAL ERROR: No agent ID provided!';
      console.error(errorMsg);
      console.error('Props received:', { agentId, agentName, config, previewMode });
      toast.error('Agent not configured - missing ID', { duration: 5000 });
      alert('CRITICAL: Agent ID is missing. Cannot start call.\n\nAgent ID: ' + agentId);
      return;
    }
    
    try {
      console.log('✅ Setting call state to active...');
      callStateRef.current = 'active';
      setIsListening(true);
      setCallDuration(0);
      setMessages([]);
      if (onCallStart) onCallStart();
      
      toast.success('Starting call...', { duration: 2000 });
      console.log('✅ Playing greeting...');
      await playGreeting();
      
      console.log('✅ Greeting complete, starting recording now...');
      toast.success('Listening...', { duration: 2000 });
      startContinuousRecording();
    } catch (err) {
      console.error('❌ CRITICAL ERROR starting call:', err);
      toast.error('Failed to start call: ' + err.message, { duration: 5000 });
      alert('CALL START FAILED:\n\n' + err.message + '\n\nCheck console for details.');
      setIsListening(false);
      callStateRef.current = 'idle';
    }
  };

  const handleEndCall = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    callStateRef.current = 'ended';
    setIsListening(false);
    setCallDuration(0);
    setMessages([]);
    if (onCallEnd) onCallEnd();
  };

  const toggleMute = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  return (
    <>
      {/* Popup Message */}
      <AnimatePresence>
        {showPopup && !isOpen && popup.enabled && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className={`${
              previewMode 
                ? `absolute ${position === 'top-left' ? 'top-20 left-4' : position === 'top-right' ? 'top-20 right-4' : position === 'bottom-left' ? 'bottom-20 left-4' : 'bottom-20 right-4'}`
                : `fixed ${position === 'top-left' ? 'top-20 left-6' : position === 'top-right' ? 'top-20 right-6' : position === 'bottom-left' ? 'bottom-20 left-6' : 'bottom-20 right-6'}`
            } max-w-xs p-4 rounded-xl shadow-2xl z-40 flex items-center justify-between gap-3`}
            style={{ 
              backgroundColor: popup.backgroundColor || '#1e293b',
              color: popup.textColor || '#ffffff'
            }}
          >
            <p className="text-sm flex-1">{popup.message || 'Hi there! Need any help?'}</p>
            <button
              onClick={() => setShowPopup(false)}
              className="hover:opacity-70 transition-opacity flex-shrink-0"
              style={{ color: popup.textColor || '#ffffff' }}
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger Button */}
      {!isOpen && (
        <motion.button
          onClick={() => {
            setIsOpen(true);
            setShowPopup(false);
          }}
          className={`${
            previewMode 
              ? `absolute ${position === 'top-left' ? 'top-4 left-4' : position === 'top-right' ? 'top-4 right-4' : position === 'bottom-left' ? 'bottom-4 left-4' : position === 'center' ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2' : 'bottom-4 right-4'}`
              : `fixed ${position === 'top-left' ? 'top-6 left-6' : position === 'top-right' ? 'top-6 right-6' : position === 'bottom-left' ? 'bottom-6 left-6' : position === 'center' ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2' : 'bottom-6 right-6'}`
          } w-16 h-16 shadow-2xl flex items-center justify-center z-50 ${
            buttonShape === 'circle' ? 'rounded-full' : 'rounded-2xl'
          }`}
          style={{ backgroundColor: widgetColor }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          {...getAnimationVariants()}
        >
          {buttonIcon === 'phone' && <Phone className="w-6 h-6 text-white" />}
          {buttonIcon === 'agent' && (
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          )}
          {buttonIcon === 'custom' && buttonIconUrl && (
            <img src={buttonIconUrl} alt="Widget" className="w-8 h-8 rounded-full object-cover" />
          )}
        </motion.button>
      )}

      {/* Widget Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={(previewMode || embeddedMode) ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`${
              embeddedMode
                ? 'w-full h-full'
                : previewMode 
                  ? 'absolute inset-0' 
                  : `fixed w-[400px] max-h-[600px] ${
                      position === 'top-left' ? 'top-6 left-6' : 
                      position === 'top-right' ? 'top-6 right-6' : 
                      position === 'bottom-left' ? 'bottom-24 left-6' : 
                      position === 'center' ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2' : 
                      'bottom-24 right-6'
                    }`
            } ${embeddedMode ? '' : 'rounded-2xl shadow-2xl'} overflow-hidden ${embeddedMode ? '' : 'z-50'} flex flex-col`}
            style={{ backgroundColor }}
          >
            {/* Header - hide in embedded mode */}
            {!embeddedMode && (
              <div className="p-4 flex items-center justify-between border-b flex-shrink-0" style={{ borderColor: `${textColor}20` }}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {companyLogo && (
                    <img src={companyLogo} alt="Logo" className="h-6 w-auto object-contain flex-shrink-0" />
                  )}
                  <span className="text-sm font-medium truncate" style={{ color: textColor }}>
                    {general.title || 'Test Your Agent'}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    if (isListening) handleEndCall();
                  }}
                  className="hover:opacity-70 transition-opacity flex-shrink-0"
                  style={{ color: `${textColor}99` }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Content */}
            <div className={`flex-1 ${embeddedMode ? 'p-2' : 'p-4'} flex flex-col items-center justify-center overflow-hidden`}>
              {/* Animated Sphere */}
              <div className={`relative ${embeddedMode ? 'mb-2' : 'mb-4'} flex-shrink-0`}>
                <canvas ref={canvasRef} width="300" height="300" className={`${embeddedMode ? 'max-w-[80px] max-h-[80px]' : 'max-w-[150px] max-h-[150px]'} w-full h-auto`} />
              </div>

              {/* Status */}
              <h3 className={`${embeddedMode ? 'text-sm' : 'text-lg'} font-semibold ${embeddedMode ? 'mb-1' : 'mb-2'} text-center`} style={{ color: textColor }}>
                {isListening ? `On call with ${companyName}` : companyName}
              </h3>
              
              {/* Debug Status */}
              {isListening && (
                <div className={`${embeddedMode ? 'text-[10px]' : 'text-xs'} text-center ${embeddedMode ? 'mb-1' : 'mb-2'} px-2 py-0.5 rounded bg-black/20`} style={{ color: textColor }}>
                  {debugStatus}
                </div>
              )}
              
              {isListening ? (
                <div className={`${embeddedMode ? 'text-lg mb-2' : 'text-2xl mb-4'} font-mono font-bold`} style={{ color: textColor }}>
                  {formatDuration(callDuration)}
                </div>
              ) : (
                <div className={`flex items-center gap-2 ${embeddedMode ? 'mb-2' : 'mb-4'}`}>
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: availableDotColor }} />
                  <span className={`${embeddedMode ? 'text-xs' : 'text-sm'}`} style={{ color: textColor }}>
                    {isAvailable ? 'Available' : 'Offline'}
                  </span>
                </div>
              )}

              {/* Controls */}
              {isListening && (
                <>
                  <div className={`flex items-center ${embeddedMode ? 'gap-2' : 'gap-3'} flex-shrink-0`}>
                    <div className="relative">
                      <button 
                        onClick={toggleMute}
                        className={`${embeddedMode ? 'w-8 h-8' : 'w-10 h-10'} rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors`}
                      >
                        <Mic className={`${embeddedMode ? 'w-4 h-4' : 'w-5 h-5'} ${isMuted ? 'text-red-400' : ''}`} style={{ color: isMuted ? undefined : textColor }} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <Volume2 className={`${embeddedMode ? 'w-3 h-3' : 'w-4 h-4'}`} style={{ color: textColor }} />
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={volume}
                        onChange={(e) => setVolume(parseInt(e.target.value))}
                        className={`${embeddedMode ? 'w-12' : 'w-16'} h-1 rounded-lg appearance-none cursor-pointer`}
                        style={{ 
                          background: `linear-gradient(to right, ${widgetColor} 0%, ${widgetColor} ${volume}%, rgba(255,255,255,0.2) ${volume}%, rgba(255,255,255,0.2) 100%)`
                        }}
                      />
                    </div>
                    <button
                      onClick={handleEndCall}
                      className={`${embeddedMode ? 'w-8 h-8' : 'w-12 h-12'} rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center transition-colors`}
                    >
                      <PhoneOff className={`${embeddedMode ? 'w-4 h-4' : 'w-5 h-5'} text-white`} />
                    </button>
                  </div>
                  
                  {/* Microphone selector */}
                  {audioDevices.length > 0 && (
                    <div className={`${embeddedMode ? 'mt-2' : 'mt-3'} flex-shrink-0`}>
                      <select 
                        value={selectedMic}
                        onChange={(e) => setSelectedMic(e.target.value)}
                        className={`${embeddedMode ? 'text-[10px] px-2 py-1' : 'text-xs px-3 py-1.5'} bg-white/10 rounded-lg border border-white/20`}
                        style={{ color: textColor, maxWidth: embeddedMode ? '180px' : '250px' }}
                      >
                        {audioDevices.map(device => (
                          <option key={device.deviceId} value={device.deviceId} className="text-slate-900 bg-white">
                            {device.label || `Microphone ${device.deviceId.slice(0, 5)}`}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              )}
              
              {!isListening && (
                <button
                  onClick={(e) => {
                    console.log('🔴 BUTTON CLICKED!', e);
                    console.log('🔴 AgentId at click:', agentId);
                    console.log('🔴 isAvailable:', isAvailable);
                    toast.info('Button clicked - starting call...', { duration: 2000 });
                    handleStartCall();
                  }}
                  disabled={!isAvailable}
                  className={`font-semibold ${embeddedMode ? 'px-4 h-8 text-xs' : 'px-6 h-10 text-sm'} flex-shrink-0 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
                  style={{ backgroundColor: callButtonColor, color: '#ffffff' }}
                >
                  Start a call
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}