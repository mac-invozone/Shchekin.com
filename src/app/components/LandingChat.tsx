import { useState, useEffect, useRef } from 'react';
import { Send, Loader2, Paperclip, Mic, Shield } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import familyShield from 'figma:asset/a0ce0b70b51fac6504315d5572c415174df00d43.png';
import coatOfArms from 'figma:asset/f76922dbe38bc71b49e8419fe678ba74fab3e08e.png';
import { VisitorAuth } from './VisitorAuth';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  attachments?: { name: string; url: string; type: string }[];
}

interface LandingChatProps {
  onAdminClick?: () => void;
}

interface VisitorSession {
  email: string;
  name: string;
  sessionId: string;
  authenticatedAt: string;
}

export function LandingChat({ onAdminClick }: LandingChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string>('');
  const [isRecording, setIsRecording] = useState(false);
  const [visitorSession, setVisitorSession] = useState<VisitorSession | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [messageCount, setMessageCount] = useState(0);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [showSaveConvPrompt, setShowSaveConvPrompt] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Check for existing session and message count
    const checkSession = () => {
      try {
        const sessionData = localStorage.getItem('visitor_session');
        if (sessionData) {
          const session: VisitorSession = JSON.parse(sessionData);
          // Check if session is less than 24 hours old
          const sessionAge = Date.now() - new Date(session.authenticatedAt).getTime();
          const maxAge = 24 * 60 * 60 * 1000; // 24 hours
          
          if (sessionAge < maxAge) {
            setVisitorSession(session);
            console.log('Restored visitor session:', session.email);
          } else {
            localStorage.removeItem('visitor_session');
            console.log('Session expired, removed');
          }
        }
        
        // Check anonymous message count
        const anonCount = localStorage.getItem('anon_message_count');
        if (anonCount) {
          const count = parseInt(anonCount, 10);
          setMessageCount(count);
          
          // Show save conversation prompt after 3 messages
          if (count >= 3 && !sessionData) {
            setShowSaveConvPrompt(true);
          }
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
    // Generate conversation ID on mount (for free messages) or when authenticated
    if (!conversationId) {
      const newConvId = `conv_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      setConversationId(newConvId);
      console.log('Chat initialized with conversation ID:', newConvId);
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

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: input.trim(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Track anonymous message count
      let currentMessageCount = messageCount;
      if (!visitorSession) {
        const newCount = messageCount + 1;
        currentMessageCount = newCount;
        setMessageCount(newCount);
        localStorage.setItem('anon_message_count', newCount.toString());
        
        // Show save conversation prompt after 3 messages
        if (newCount >= 3) {
          setShowSaveConvPrompt(true);
        }
      }

      console.log('Sending message to OpenAI via server:', {
        conversationId,
        messageLength: userMessage.content.length,
        authenticated: !!visitorSession,
        messageCount: visitorSession ? 'unlimited' : currentMessageCount,
      });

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
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('Server error:', errorData);
        throw new Error(errorData.error || 'Failed to send message');
      }

      const data = await response.json();
      console.log('Received response from OpenAI:', {
        conversationId: data.conversationId,
        responseLength: data.response?.length,
        authenticated: !!visitorSession,
      });
      
      const assistantMessage: Message = {
        id: `msg_${Date.now()}_asst`,
        role: 'assistant',
        content: data.response,
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Update conversation ID if it changed (first message)
      if (data.conversationId && data.conversationId !== conversationId) {
        setConversationId(data.conversationId);
        console.log('Updated conversation ID:', data.conversationId);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: `msg_${Date.now()}_err`,
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Please try again.'}`,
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Handle file upload here
    console.log('Files to upload:', files);
    // TODO: Implement file upload to Supabase Storage
  };

  const handleVoiceInput = async () => {
    setIsRecording(!isRecording);
    // TODO: Implement voice recording
    console.log('Voice recording toggled');
  };

  const handleAuthenticated = (session: VisitorSession) => {
    setVisitorSession(session);
    setShowAuthPrompt(false);
    // Clear anonymous message count and prompts
    localStorage.removeItem('anon_message_count');
    setMessageCount(0);
    setShowSaveConvPrompt(false);
    console.log('User authenticated, conversation saved');
  };

  // Show loading during session check
  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-stone-600 animate-spin" />
      </div>
    );
  }

  // Show full-screen auth if explicitly requested (or could be inline)
  if (showAuthPrompt && !visitorSession) {
    return (
      <VisitorAuth 
        onAuthenticated={handleAuthenticated} 
        onCancel={() => setShowAuthPrompt(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Watermark - Center */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-[0.12] pointer-events-none">
        <img 
          src={familyShield} 
          alt="" 
          className="w-full h-full object-contain"
        />
      </div>
      
      {/* Family Shield Badge - Top Right */}
      <div className="fixed top-6 right-6 z-50 flex items-center gap-3">
        {!visitorSession && (
          <button
            onClick={() => setShowAuthPrompt(true)}
            className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded-full text-xs text-stone-700 hover:text-stone-900 transition-all shadow-sm"
          >
            Sign In
          </button>
        )}
        <div className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-600/30 rounded-full shadow-sm">
          <Shield className="w-3.5 h-3.5 text-green-600" />
          <span className="text-xs text-green-800">Family Safe</span>
        </div>
      </div>

      {/* Admin Link - Top Left */}
      <button
        onClick={onAdminClick}
        className="fixed top-6 left-6 z-50 text-xs text-stone-400 hover:text-stone-600 transition-colors"
      >
        Admin
      </button>

      {/* Main Chat Container */}
      <div className="w-full max-w-4xl mx-auto relative z-10 flex flex-col h-[80vh] max-h-[900px]">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto mb-6 space-y-6 px-4 scrollbar-thin scrollbar-thumb-stone-200 scrollbar-track-transparent">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                {/* Empty state - watermark shows in background */}
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-4 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[75%] px-5 py-3.5 rounded-[20px] ${
                      message.role === 'user'
                        ? 'bg-gradient-to-br from-stone-700 to-stone-800 text-white shadow-md'
                        : 'bg-stone-50 text-stone-800 border border-stone-200 shadow-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed text-[15px]">{message.content}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-4 justify-start">
                  <div className="max-w-[75%] px-5 py-3.5 rounded-[20px] bg-stone-50 border border-stone-200 shadow-sm">
                    <div className="flex items-center gap-3">
                      <Loader2 className="w-4 h-4 animate-spin text-stone-500" />
                      <span className="text-stone-500 text-[15px]">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="relative">
          {/* Save Conversation Prompt - Show after a few messages */}
          {!visitorSession && showSaveConvPrompt && (
            <div className="mb-3 text-center">
              <button
                onClick={() => setShowAuthPrompt(true)}
                className="group inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 border border-blue-300/40 hover:border-blue-400/60 rounded-full text-xs text-stone-700 hover:text-stone-900 transition-all shadow-sm"
              >
                <Shield className="w-3.5 h-3.5 text-blue-600 group-hover:text-blue-700" />
                <span>Sign in to save this conversation or receive follow-up responses</span>
              </button>
            </div>
          )}
          
          <div className="bg-stone-50 border border-stone-300 rounded-[28px] p-1.5 shadow-md">
            <div className="flex items-center gap-1.5">
              {/* File Upload Button */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="flex-shrink-0 p-2.5 text-stone-500 hover:text-stone-700 hover:bg-stone-200/50 rounded-full transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                title="Upload files"
              >
                <Paperclip className="w-5 h-5" />
              </button>

              {/* Text Input */}
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="How can I help you today?"
                disabled={isLoading}
                rows={1}
                className="flex-1 bg-transparent text-stone-800 placeholder-stone-400 resize-none outline-none py-2.5 px-3 max-h-32 disabled:opacity-50 disabled:cursor-not-allowed text-[15px]"
              />

              {/* Voice Input Button */}
              <button
                onClick={handleVoiceInput}
                disabled={isLoading}
                className={`flex-shrink-0 p-2.5 rounded-full transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
                  isRecording
                    ? 'bg-red-500/20 text-red-600'
                    : 'text-stone-500 hover:text-stone-700 hover:bg-stone-200/50'
                }`}
                title="Voice input"
              >
                <Mic className="w-5 h-5" />
              </button>

              {/* Send Button */}
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="flex-shrink-0 p-2.5 bg-stone-700 text-white rounded-full hover:bg-stone-800 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
          
          {/* Helper Text */}
          <p className="text-center text-xs text-stone-400 mt-3">
            Press Enter to send • Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}
