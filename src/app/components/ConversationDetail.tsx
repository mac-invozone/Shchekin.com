import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send, User, Bot, X as XIcon, CheckCircle, Loader2 } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'admin';
  content: string;
  createdAt: string;
}

interface Conversation {
  id: string;
  startedAt: string;
  closedAt: string | null;
  sourceUrl: string;
  status: 'open' | 'closed';
  priority: boolean;
  intent: string;
  visitorEmail?: string;
  visitorName?: string;
  visitorIp?: string;
}

interface ConversationDetailProps {
  conversationId: string;
  accessToken?: string;
  onBack: () => void;
}

export function ConversationDetail({ conversationId, accessToken, onBack }: ConversationDetailProps) {
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isTakeoverMode, setIsTakeoverMode] = useState(false);
  const [takeoverInput, setTakeoverInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversation();
    const interval = setInterval(loadConversation, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversation = async () => {
    try {
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${accessToken || publicAnonKey}`,
        'Content-Type': 'application/json'
      };
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/conversations/${conversationId}`,
        { headers }
      );

      const data = await response.json();
      if (response.ok) {
        setConversation(data.conversation);
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error('Failed to load conversation:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseConversation = async () => {
    if (!confirm('Close this conversation? This will trigger the archive webhook.')) return;

    try {
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${accessToken || publicAnonKey}`,
        'Content-Type': 'application/json'
      };
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/conversations/${conversationId}/close`,
        {
          method: 'POST',
          headers,
        }
      );

      if (response.ok) {
        await loadConversation();
      }
    } catch (error) {
      console.error('Failed to close conversation:', error);
    }
  };

  const handleSendTakeoverMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!takeoverInput.trim() || isSending) return;

    const message = takeoverInput.trim();
    setTakeoverInput('');
    setIsSending(true);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken || publicAnonKey}`
      };
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/conversations/${conversationId}/takeover`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({ content: message }),
        }
      );

      if (response.ok) {
        await loadConversation();
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" />
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center text-gray-500">
        Conversation not found
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            {conversation.status === 'open' && (
              <>
                <button
                  onClick={() => setIsTakeoverMode(!isTakeoverMode)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    isTakeoverMode
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isTakeoverMode ? 'Exit Takeover' : 'Take Over Chat'}
                </button>
                <button
                  onClick={handleCloseConversation}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Close Conversation
                </button>
              </>
            )}
          </div>
        </div>

        {/* Conversation Info */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-4">
            <span className="text-gray-600">Status:</span>
            <span className={`px-2 py-1 rounded-full text-xs ${
              conversation.status === 'open'
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-700'
            }`}>
              {conversation.status}
            </span>
            {conversation.priority && (
              <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs">
                Priority
              </span>
            )}
          </div>
          <div>
            <span className="text-gray-600">Intent:</span>{' '}
            <span className="text-gray-900">{conversation.intent}</span>
          </div>
          <div>
            <span className="text-gray-600">Source:</span>{' '}
            <span className="text-gray-900">{conversation.sourceUrl}</span>
          </div>
          {conversation.visitorEmail && (
            <div>
              <span className="text-gray-600">Visitor:</span>{' '}
              <span className="text-gray-900">{conversation.visitorName}</span>
              <span className="text-gray-500"> ({conversation.visitorEmail})</span>
            </div>
          )}
          {conversation.visitorIp && (
            <div>
              <span className="text-gray-600">IP Address:</span>{' '}
              <span className="text-gray-900 font-mono text-xs">{conversation.visitorIp}</span>
            </div>
          )}
          <div>
            <span className="text-gray-600">Started:</span>{' '}
            <span className="text-gray-900">
              {new Date(conversation.startedAt).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="h-[500px] overflow-y-auto p-6 space-y-4 bg-gray-50">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
              message.role === 'user' 
                ? 'bg-blue-600' 
                : message.role === 'admin'
                ? 'bg-green-600'
                : 'bg-gray-800'
            }`}>
              {message.role === 'user' ? (
                <User className="w-5 h-5 text-white" />
              ) : (
                <Bot className="w-5 h-5 text-white" />
              )}
            </div>
            <div className={`flex-1 ${message.role === 'user' ? 'text-right' : ''}`}>
              <div
                className={`inline-block p-3 rounded-lg max-w-2xl ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : message.role === 'admin'
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-900 shadow-sm border border-gray-200'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {formatTime(message.createdAt)}
                {message.role === 'admin' && (
                  <span className="ml-2 text-green-600">(You)</span>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Takeover Input */}
      {isTakeoverMode && conversation.status === 'open' && (
        <form onSubmit={handleSendTakeoverMessage} className="p-4 bg-green-50 border-t border-green-200">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-sm text-green-700">You are now chatting as Alex</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={takeoverInput}
              onChange={(e) => setTakeoverInput(e.target.value)}
              placeholder="Type your message as Alex..."
              className="flex-1 px-4 py-2 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={isSending}
            />
            <button
              type="submit"
              disabled={!takeoverInput.trim() || isSending}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
