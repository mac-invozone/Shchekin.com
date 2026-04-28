import { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, User } from 'lucide-react';

interface AvatarChatProps {
  message: string;
  isActive: boolean;
  onSpeechEnd?: () => void;
  avatarEnabled: boolean;
}

export function AvatarChat({ message, isActive, onSpeechEnd, avatarEnabled }: AvatarChatProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!avatarEnabled || !isActive || !message || isMuted) {
      return;
    }

    // Check if speech synthesis is supported
    if (!('speechSynthesis' in window)) {
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    // Create new utterance
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Select a voice (prefer English voices)
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(voice => 
      voice.lang.startsWith('en') && voice.name.includes('Google')
    ) || voices.find(voice => voice.lang.startsWith('en'));
    
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      onSpeechEnd?.();
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      setIsSpeaking(false);
    };

    utteranceRef.current = utterance;

    // Start speaking
    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [message, isActive, avatarEnabled, isMuted, onSpeechEnd]);

  const toggleMute = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    setIsMuted(!isMuted);
  };

  if (!avatarEnabled) {
    return null;
  }

  return (
    <div className="flex items-center gap-3">
      {/* Avatar */}
      <div className={`relative w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white transition-all ${
        isSpeaking ? 'scale-110 animate-pulse' : ''
      }`}>
        <User className="w-6 h-6" />
        {isSpeaking && (
          <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping" />
        )}
      </div>

      {/* Speaking indicator */}
      <div className="flex-1">
        {isSpeaking && (
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <div className="w-1 h-4 bg-blue-500 rounded-full animate-[bounce_0.6s_infinite_0.1s]" />
              <div className="w-1 h-4 bg-blue-500 rounded-full animate-[bounce_0.6s_infinite_0.2s]" />
              <div className="w-1 h-4 bg-blue-500 rounded-full animate-[bounce_0.6s_infinite_0.3s]" />
            </div>
            <span className="text-xs text-blue-600">Speaking...</span>
          </div>
        )}
      </div>

      {/* Mute control */}
      <button
        onClick={toggleMute}
        className="p-2 text-stone-400 hover:text-stone-600 rounded-lg hover:bg-stone-50 transition-colors"
        title={isMuted ? 'Unmute avatar' : 'Mute avatar'}
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4" />
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}
