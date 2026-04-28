import { useState, useEffect, useRef } from 'react';
import { Send, Loader2, ChevronDown, Sparkles, Shield, Settings, Paperclip, X, Command, Linkedin, Facebook, UserCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import familyShield from 'figma:asset/a0ce0b70b51fac6504315d5572c415174df00d43.png';
import { VisitorAuth } from './VisitorAuth';
import { VoiceInput } from './VoiceInput';
import { AvatarChat } from './AvatarChat';
import { toast } from 'sonner';
import { useNavigate } from 'react-router';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  attachments?: Array<{
    name: string;
    type: string;
    url: string;
    size: number;
  }>;
}

interface PerplexityChatProps {
  onAdminClick?: () => void;
}

interface VisitorSession {
  email: string;
  name: string;
  sessionId: string;
  authenticatedAt: string;
}

const AI_MODELS = [
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', description: 'Most capable' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI', description: 'Fast and efficient' },
  { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', description: 'Thoughtful and nuanced' },
  { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', provider: 'Anthropic', description: 'Quick responses' },
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'Google', description: 'Advanced reasoning' },
  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', provider: 'Google', description: 'Lightning fast' },
];

const FONT_SIZES = [
  { id: 'small', name: 'Small', class: 'text-sm' },
  { id: 'medium', name: 'Medium', class: 'text-base' },
  { id: 'large', name: 'Large', class: 'text-lg' },
  { id: 'xlarge', name: 'Extra Large', class: 'text-xl' },
];

const LANGUAGES = [
  { id: 'en', name: 'English' },
  { id: 'es', name: 'Español' },
  { id: 'fr', name: 'Français' },
  { id: 'de', name: 'Deutsch' },
  { id: 'ru', name: 'Русский' },
  { id: 'zh', name: '中文' },
  { id: 'ja', name: '日本語' },
  { id: 'ar', name: 'العربية' },
];

const SHORTCUTS = [
  { id: 'investment', label: 'Investment Opportunities', prompt: 'I\'m interested in discussing investment opportunities with Alex. Can you tell me more about his current projects and how we might collaborate?' },
  { id: 'consulting', label: 'Consulting Services', prompt: 'I need consulting services in healthcare IT and AI systems. What consulting services does Alex offer and how can we schedule a consultation?' },
  { id: 'guidance', label: 'Strategic Guidance', prompt: 'I\'m looking for strategic guidance on digital transformation and product architecture. How can Alex help?' },
  { id: 'collaboration', label: 'Partnership & Collaboration', prompt: 'I\'d like to explore partnership opportunities with Alex. What are the best ways to collaborate?' },
  { id: 'verita', label: 'Verita World Foundation', prompt: 'Tell me about the Verita World Foundation and how I can support or get involved in this humanitarian work.' },
  { id: 'schedule', label: 'Schedule Meeting', prompt: 'I\'d like to schedule a meeting with Alex to discuss my project. What\'s the best way to do that?' },
];

const SOCIAL_LINKS = [
  { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/in/ashchekin/', icon: Linkedin },
  { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/shchekin', icon: Facebook },
  { id: 'x', name: 'X (Twitter)', url: 'https://x.com/ashchekin', icon: Command },
];

export function PerplexityChat({ onAdminClick }: PerplexityChatProps) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string>('');
  const [visitorSession, setVisitorSession] = useState<VisitorSession | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [messageCount, setMessageCount] = useState(0);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gpt-4o-mini');
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [fontSize, setFontSize] = useState('medium');
  const [language, setLanguage] = useState('en');
  const [avatarEnabled, setAvatarEnabled] = useState(false);
  const [currentSpeakingMessageId, setCurrentSpeakingMessageId] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<Array<{
    name: string;
    type: string;
    url: string;
    size: number;
  }>>([]);
  const [jokeOfTheDay, setJokeOfTheDay] = useState<string>('Let\'s build something meaningful together');
  const [jokeSubtext, setJokeSubtext] = useState<string>('I\'m Alex\'s AI — here to discuss investment opportunities, consulting engagements, strategic guidance, or simply share insights about technology, healthcare innovation, and the systems that serve humanity.');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const modelPickerRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Check for existing session
    const checkSession = () => {
      try {
        const sessionData = localStorage.getItem('visitor_session');
        if (sessionData) {
          const session: VisitorSession = JSON.parse(sessionData);
          const sessionAge = Date.now() - new Date(session.authenticatedAt).getTime();
          const maxAge = 24 * 60 * 60 * 1000;
          
          if (sessionAge < maxAge) {
            setVisitorSession(session);
          } else {
            localStorage.removeItem('visitor_session');
          }
        }
        
        const anonCount = localStorage.getItem('anon_message_count');
        if (anonCount) {
          setMessageCount(parseInt(anonCount, 10));
        }
      } catch (error) {
        console.error('Error checking session:', error);
        localStorage.removeItem('visitor_session');
      } finally {
        setIsCheckingSession(false);
      }
    };

    checkSession();
  }, []);

  useEffect(() => {
    if (!conversationId) {
      const newConvId = `conv_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      setConversationId(newConvId);
      textareaRef.current?.focus();
    }
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modelPickerRef.current && !modelPickerRef.current.contains(event.target as Node)) {
        setShowModelPicker(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettings(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Load preferences from localStorage
    const savedFontSize = localStorage.getItem('fontSize');
    const savedLanguage = localStorage.getItem('language');
    const savedAvatarEnabled = localStorage.getItem('avatarEnabled');
    if (savedFontSize) setFontSize(savedFontSize);
    if (savedLanguage) setLanguage(savedLanguage);
    if (savedAvatarEnabled) setAvatarEnabled(savedAvatarEnabled === 'true');
  }, []);

  useEffect(() => {
    // Save preferences to localStorage
    localStorage.setItem('fontSize', fontSize);
    localStorage.setItem('language', language);
    localStorage.setItem('avatarEnabled', avatarEnabled.toString());
  }, [fontSize, language, avatarEnabled]);

  useEffect(() => {
    // Keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K for shortcuts menu
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowShortcuts(!showShortcuts);
      }
      // Cmd/Ctrl + , for settings
      if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        setShowSettings(!showSettings);
      }
      // Cmd/Ctrl + A for avatar toggle
      if ((e.metaKey || e.ctrlKey) && e.key === 'a') {
        e.preventDefault();
        const newState = !avatarEnabled;
        setAvatarEnabled(newState);
        toast.success(newState ? 'Avatar Chat Enabled' : 'Avatar Chat Disabled', {
          description: newState ? 'AI responses will be spoken aloud' : 'Text-only mode'
        });
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showShortcuts, showSettings, avatarEnabled]);

  // Fetch joke of the day on component mount
  useEffect(() => {
    const fetchJokeOfTheDay = async () => {
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/chat`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${publicAnonKey}`,
            },
            body: JSON.stringify({
              conversationId: `joke_${Date.now()}`,
              message: 'Generate a humorous, witty one-liner or joke about Alex Shchekin that reflects his work in technology, healthcare innovation, investment, consulting, or the Verita World Foundation. Keep it clever, self-aware, and welcoming. Then on a new line, add a brief tagline (1-2 sentences) describing what Alex\'s AI can help with. Format: First line is the joke/witty statement, then a blank line, then the tagline.',
              sourceUrl: window.location.href,
              isAnonymous: true,
              model: 'gpt-4o-mini',
              language: 'en',
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const content = data.response;
          
          // Split into joke and subtext
          const parts = content.split('\n\n');
          if (parts.length >= 2) {
            setJokeOfTheDay(parts[0].trim());
            setJokeSubtext(parts.slice(1).join('\n\n').trim());
          } else {
            // If no clear separation, just use the whole thing as the joke
            setJokeOfTheDay(content.trim());
          }
        }
      } catch (error) {
        console.error('Error fetching joke of the day:', error);
        // Keep default values on error
      }
    };

    fetchJokeOfTheDay();
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments = await Promise.all(
      Array.from(files).map(async (file) => {
        // Convert file to base64 for preview
        const reader = new FileReader();
        return new Promise<{name: string; type: string; url: string; size: number}>((resolve) => {
          reader.onload = () => {
            resolve({
              name: file.name,
              type: file.type,
              url: reader.result as string,
              size: file.size,
            });
          };
          reader.readAsDataURL(file);
        });
      })
    );

    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const sendMessage = async () => {
    if ((!input.trim() && attachments.length === 0) || isLoading) return;

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: input.trim(),
      attachments: attachments.length > 0 ? [...attachments] : undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setAttachments([]);
    setIsLoading(true);

    try {
      let currentMessageCount = messageCount;
      if (!visitorSession) {
        const newCount = messageCount + 1;
        currentMessageCount = newCount;
        setMessageCount(newCount);
        localStorage.setItem('anon_message_count', newCount.toString());
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
            'X-Visitor-Session': visitorSession?.sessionId || '',
            'X-Anonymous-Message-Count': (!visitorSession ? currentMessageCount.toString() : '0'),
          },
          body: JSON.stringify({
            conversationId,
            message: userMessage.content,
            sourceUrl: window.location.href,
            visitorEmail: visitorSession?.email,
            visitorName: visitorSession?.name,
            isAnonymous: !visitorSession,
            model: selectedModel,
            language: language,
            attachments: userMessage.attachments,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        
        // Handle API key errors - retry with GPT-4o-mini
        if (errorData.error?.includes('Claude models are not available') || 
            errorData.error?.includes('Gemini models are not available') ||
            errorData.error?.includes('Anthropic API key') ||
            errorData.error?.includes('Google API key')) {
          
          const modelName = errorData.error?.includes('Claude') || errorData.error?.includes('Anthropic') ? 'Claude' : 'Gemini';
          
          // Auto-switch to GPT-4o-mini and retry
          console.log(`${modelName} model unavailable, retrying with GPT-4o-mini`);
          setSelectedModel('gpt-4o-mini');
          
          // Retry the request with GPT-4o-mini
          const retryResponse = await fetch(
            `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/chat`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${publicAnonKey}`,
                'X-Visitor-Session': visitorSession?.sessionId || '',
                'X-Anonymous-Message-Count': (!visitorSession ? currentMessageCount.toString() : '0'),
              },
              body: JSON.stringify({
                conversationId,
                message: userMessage.content,
                sourceUrl: window.location.href,
                visitorEmail: visitorSession?.email,
                visitorName: visitorSession?.name,
                isAnonymous: !visitorSession,
                model: 'gpt-4o-mini', // Force GPT-4o-mini
                language: language,
                attachments: userMessage.attachments,
              }),
            }
          );
          
          if (retryResponse.ok) {
            const retryData = await retryResponse.json();
            const assistantMessage: Message = {
              id: `msg_${Date.now()}_asst`,
              role: 'assistant',
              content: `ℹ️ _(${modelName} models are unavailable, switched to GPT-4o Mini)_\n\n${retryData.response}`,
              model: 'gpt-4o-mini',
            };
            setMessages(prev => [...prev, assistantMessage]);
            setIsLoading(false);
            return;
          }
          
          // If retry also fails, show error
          throw new Error('Failed to send message even with fallback model');
        }
        
        throw new Error(errorData.error || 'Failed to send message');
      }

      const data = await response.json();
      
      const assistantMessage: Message = {
        id: `msg_${Date.now()}_asst`,
        role: 'assistant',
        content: data.response,
        model: selectedModel,
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Auto-play avatar speech for new messages
      if (avatarEnabled) {
        setCurrentSpeakingMessageId(assistantMessage.id);
      }
      
      if (data.conversationId && data.conversationId !== conversationId) {
        setConversationId(data.conversationId);
      }
    } catch (error: any) {
      console.error('Error sending message:', error);
      console.error('Error details:', error?.response);
      const errorMessage: Message = {
        id: `msg_${Date.now()}_err`,
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Please try again.'}\n\n${error?.details ? `Details: ${error.details}` : ''}`,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleAuthenticated = (session: VisitorSession) => {
    setVisitorSession(session);
    setShowAuthPrompt(false);
    localStorage.removeItem('anon_message_count');
    setMessageCount(0);
  };

  const handleVoiceTranscript = (transcript: string) => {
    setInput(transcript);
  };

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-stone-600 animate-spin" />
      </div>
    );
  }

  if (showAuthPrompt && !visitorSession) {
    return (
      <VisitorAuth 
        onAuthenticated={handleAuthenticated} 
        onCancel={() => setShowAuthPrompt(false)}
      />
    );
  }

  const selectedModelInfo = AI_MODELS.find(m => m.id === selectedModel);
  const currentFontSize = FONT_SIZES.find(f => f.id === fontSize);
  const currentLanguage = LANGUAGES.find(l => l.id === language);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Watermark - Center */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-[0.12] pointer-events-none z-0">
        <img 
          src={familyShield} 
          alt="" 
          className="w-full h-full object-contain"
        />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (onAdminClick ? onAdminClick() : navigate('/admin'))}
              className="text-xs text-stone-400 hover:text-stone-600 transition-colors opacity-20 hover:opacity-100"
            >
              Admin
            </button>
            <button
              onClick={() => setShowShortcuts(!showShortcuts)}
              className="flex items-center gap-1.5 px-2 py-1 text-xs text-stone-400 hover:text-stone-600 transition-colors opacity-20 hover:opacity-100"
              title="Shortcuts (⌘K)"
            >
              <Command className="w-3 h-3" />
              <span className="hidden sm:inline">K</span>
            </button>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Social Links */}
            <div className="flex items-center gap-2">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-stone-400 hover:text-stone-600 transition-colors"
                  title={social.name}
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors opacity-20 hover:opacity-100"
              title="Settings (⌘,)"
            >
              <Settings className="w-4 h-4" />
            </button>

            {!visitorSession && (
              <button
                onClick={() => setShowAuthPrompt(true)}
                className="px-3 py-1.5 text-xs text-stone-600 hover:text-stone-900 transition-colors"
              >
                Sign In
              </button>
            )}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full">
              <Shield className="w-3 h-3 text-green-600" />
              <span className="text-xs text-green-700">Family Safe</span>
            </div>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div ref={settingsRef} className="absolute top-full right-4 mt-2 w-80 bg-white border border-stone-200 rounded-xl shadow-lg overflow-hidden z-50">
            <div className="p-4 border-b border-stone-200">
              <h3 className="text-sm text-stone-900">Settings</h3>
            </div>
            
            <div className="p-4 space-y-4">
              {/* Font Size */}
              <div>
                <label className="text-xs text-stone-600 mb-2 block">Font Size</label>
                <div className="grid grid-cols-2 gap-2">
                  {FONT_SIZES.map((size) => (
                    <button
                      key={size.id}
                      onClick={() => setFontSize(size.id)}
                      className={`px-3 py-2 text-xs rounded-lg transition-colors ${
                        fontSize === size.id
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-50 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {size.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Language */}
              <div>
                <label className="text-xs text-stone-600 mb-2 block">Preferred Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.id} value={lang.id}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Avatar Chat */}
              <div>
                <label className="text-xs text-stone-600 mb-2 block">Avatar Chat (⌘A)</label>
                <button
                  onClick={() => setAvatarEnabled(!avatarEnabled)}
                  className={`w-full px-3 py-2 text-sm rounded-lg transition-colors flex items-center justify-between ${
                    avatarEnabled
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-50 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <UserCircle className="w-4 h-4" />
                    Voice & Avatar
                  </span>
                  <span className="text-xs opacity-75">
                    {avatarEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </button>
                <p className="text-xs text-stone-500 mt-1">
                  Enable to hear AI responses spoken aloud with an animated avatar
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Shortcuts Menu */}
        {showShortcuts && (
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-full max-w-2xl bg-white border border-stone-200 rounded-xl shadow-lg overflow-hidden z-50 mx-4">
            <div className="p-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-sm text-stone-900">Quick Actions & Shortcuts</h3>
              <button
                onClick={() => setShowShortcuts(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-2 max-h-96 overflow-y-auto">
              {/* Keyboard Shortcuts Info */}
              <div className="px-4 py-3 mb-2 bg-stone-50 rounded-lg">
                <div className="text-xs text-stone-600 mb-2">Keyboard Shortcuts:</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-700">Open Shortcuts</span>
                    <kbd className="px-2 py-0.5 bg-white border border-stone-300 rounded text-stone-600">⌘K</kbd>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-700">Settings</span>
                    <kbd className="px-2 py-0.5 bg-white border border-stone-300 rounded text-stone-600">⌘,</kbd>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-700">Toggle Avatar</span>
                    <kbd className="px-2 py-0.5 bg-white border border-stone-300 rounded text-stone-600">⌘A</kbd>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="text-xs text-stone-600 px-4 py-2">Quick Actions:</div>
              {SHORTCUTS.map((shortcut) => (
                <button
                  key={shortcut.id}
                  onClick={() => {
                    setInput(shortcut.prompt);
                    setShowShortcuts(false);
                    textareaRef.current?.focus();
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-stone-50 rounded-lg transition-colors"
                >
                  <div className="text-sm text-stone-900 mb-1">{shortcut.label}</div>
                  <div className="text-xs text-stone-500 line-clamp-2">{shortcut.prompt}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center px-4 pb-8 relative z-10">
        <div className="w-full max-w-3xl flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 py-8">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <h1 className="text-3xl text-stone-800 mb-3 text-center">
                  {jokeOfTheDay}
                </h1>
                <p className="text-stone-500 text-center mb-8 max-w-xl">
                  {jokeSubtext}
                </p>
                
                {/* Suggested Prompts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                  {[
                    'Explore breakthrough AI consciousness research',
                    'Discuss quantum computing and the future',
                    'What if we could solve climate change?',
                    'Ancient civilizations and modern science',
                    'The next frontier in space exploration',
                    'Revolutionary healthcare innovations worldwide',
                  ].map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => setInput(prompt)}
                      className="p-4 text-left text-sm text-stone-700 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-xl transition-all"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className={`space-y-8 ${currentFontSize?.class || 'text-base'}`}>
                {messages.map((message) => (
                  <div key={message.id} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className={`text-xs px-2 py-1 rounded-full ${
                        message.role === 'user' 
                          ? 'bg-stone-100 text-stone-700' 
                          : 'bg-blue-50 text-blue-700'
                      }`}>
                        {message.role === 'user' ? 'You' : 'Alex AI'}
                      </div>
                      {message.model && message.role === 'assistant' && (
                        <div className="text-xs text-stone-400">
                          · {AI_MODELS.find(m => m.id === message.model)?.name}
                        </div>
                      )}
                    </div>

                    {/* Avatar for assistant messages */}
                    {message.role === 'assistant' && avatarEnabled && (
                      <div className="mb-3">
                        <AvatarChat
                          message={message.content}
                          isActive={currentSpeakingMessageId === message.id}
                          onSpeechEnd={() => setCurrentSpeakingMessageId(null)}
                          avatarEnabled={avatarEnabled}
                        />
                      </div>
                    )}
                    
                    {/* Attachments */}
                    {message.attachments && message.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-2">
                        {message.attachments.map((file, idx) => (
                          <div key={idx} className="relative group">
                            {file.type.startsWith('image/') ? (
                              <img 
                                src={file.url} 
                                alt={file.name}
                                className="h-24 w-24 object-cover rounded-lg border border-stone-200"
                              />
                            ) : (
                              <div className="px-3 py-2 bg-stone-100 border border-stone-200 rounded-lg">
                                <div className="text-xs text-stone-600">{file.name}</div>
                                <div className="text-xs text-stone-400">{(file.size / 1024).toFixed(1)} KB</div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="prose prose-stone max-w-none">
                      <p className="text-stone-800 leading-relaxed whitespace-pre-wrap">
                        {message.content}
                      </p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="space-y-2">
                    <div className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-700 inline-block">
                      Alex AI
                    </div>
                    <div className="flex items-center gap-3">
                      <Loader2 className="w-4 h-4 animate-spin text-stone-500" />
                      <span className="text-stone-500 text-sm">Thinking...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="sticky bottom-0 pt-4 pb-8 bg-white">
            <div className="bg-white border border-stone-300 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
              {/* Model Selector */}
              <div className="px-4 pt-3 pb-2 border-b border-stone-200">
                <div className="relative" ref={modelPickerRef}>
                  <button
                    onClick={() => setShowModelPicker(!showModelPicker)}
                    className="flex items-center gap-2 px-3 py-1.5 hover:bg-stone-50 rounded-lg transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-stone-600" />
                    <span className="text-sm text-stone-700">{selectedModelInfo?.name}</span>
                    <ChevronDown className={`w-4 h-4 text-stone-400 transition-transform ${showModelPicker ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {showModelPicker && (
                    <div className="absolute bottom-full left-0 mb-2 w-80 bg-white border border-stone-200 rounded-xl shadow-lg overflow-hidden">
                      <div className="px-4 py-2 bg-amber-50 border-b border-amber-200">
                        <p className="text-xs text-amber-800">
                          ��️ OpenAI models are ready. Configure Anthropic & Google API keys to use Claude and Gemini.
                        </p>
                      </div>
                      {AI_MODELS.map((model) => (
                        <button
                          key={model.id}
                          onClick={() => {
                            setSelectedModel(model.id);
                            setShowModelPicker(false);
                          }}
                          className={`w-full px-4 py-3 text-left hover:bg-stone-50 transition-colors border-b border-stone-100 last:border-b-0 ${
                            selectedModel === model.id ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="text-sm text-stone-900">{model.name}</div>
                              <div className="text-xs text-stone-500">{model.description}</div>
                            </div>
                            <div className={`text-xs ${model.provider === 'OpenAI' ? 'text-green-600' : 'text-stone-400'}`}>
                              {model.provider}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Attachments Preview */}
              {attachments.length > 0 && (
                <div className="px-4 pt-3 flex flex-wrap gap-2">
                  {attachments.map((file, idx) => (
                    <div key={idx} className="relative group">
                      {file.type.startsWith('image/') ? (
                        <div className="relative">
                          <img 
                            src={file.url} 
                            alt={file.name}
                            className="h-16 w-16 object-cover rounded-lg border border-stone-200"
                          />
                          <button
                            onClick={() => removeAttachment(idx)}
                            className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="relative px-3 py-2 bg-stone-100 border border-stone-200 rounded-lg">
                          <div className="text-xs text-stone-600 pr-6">{file.name}</div>
                          <div className="text-xs text-stone-400">{(file.size / 1024).toFixed(1)} KB</div>
                          <button
                            onClick={() => removeAttachment(idx)}
                            className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Text Input */}
              <div className="flex items-end gap-2 p-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,.pdf,.doc,.docx,.txt"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading}
                  className="flex-shrink-0 p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-50 rounded-lg transition-colors disabled:opacity-30"
                  title="Attach files or images"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
                <VoiceInput
                  onTranscript={handleVoiceTranscript}
                  disabled={isLoading}
                />
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Ask anything..."
                  disabled={isLoading}
                  rows={1}
                  className="flex-1 bg-transparent text-stone-800 placeholder-stone-400 resize-none outline-none max-h-32 disabled:opacity-50"
                />
                <button
                  onClick={sendMessage}
                  disabled={(!input.trim() && attachments.length === 0) || isLoading}
                  className="flex-shrink-0 p-2 bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
