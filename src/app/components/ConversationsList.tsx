import { useState, useEffect } from 'react';
import { Search, Filter, MessageSquare, Clock, AlertCircle, Eye, X, Trash2 } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { ConversationDetail } from './ConversationDetail';

interface Conversation {
  id: string;
  startedAt: string;
  closedAt: string | null;
  sourceUrl: string;
  status: 'open' | 'closed';
  priority: boolean;
  intent: string;
  score: number;
  visitorEmail?: string;
  visitorName?: string;
  visitorIp?: string;
  messageCount?: number;
  lastMessageAt?: string | null;
  lastActivityAt?: string;
  updatedAt?: string;
}

interface ConversationsListProps {
  accessToken?: string;
}

export function ConversationsList({ accessToken }: ConversationsListProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [filteredConversations, setFilteredConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [priorityFilter, setPriorityFilter] = useState(false);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    console.log('ConversationsList mounted with token:', !!accessToken);
    loadConversations();
    const interval = setInterval(loadConversations, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, [accessToken]);

  useEffect(() => {
    filterConversations();
  }, [conversations, searchQuery, statusFilter, priorityFilter]);

  const loadConversations = async () => {
    try {
      setError(null);
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${accessToken || publicAnonKey}`,
        'Content-Type': 'application/json'
      };
      
      console.log('Loading conversations with auth:', !!accessToken);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/conversations`,
        { headers }
      );

      const data = await response.json();
      console.log('Conversations response:', { ok: response.ok, status: response.status, data });
      
      if (response.ok) {
        setConversations(data.conversations || []);
      } else {
        setError(data.error || 'Failed to load conversations');
        console.error('Failed to load conversations:', data);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  const filterConversations = () => {
    let filtered = [...conversations];

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter) {
      filtered = filtered.filter(c => c.priority);
    }

    // Search query
    if (searchQuery) {
      filtered = filtered.filter(c => 
        c.sourceUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.intent.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.visitorEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.visitorName?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort by most recent activity (lastActivityAt or updatedAt or startedAt)
    filtered.sort((a, b) => {
      const aTime = new Date(a.lastActivityAt || a.updatedAt || a.startedAt).getTime();
      const bTime = new Date(b.lastActivityAt || b.updatedAt || b.startedAt).getTime();
      return bTime - aTime; // Most recent first
    });

    setFilteredConversations(filtered);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredConversations.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredConversations.map(c => c.id)));
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.size === 0) return;
    
    setIsDeleting(true);
    try {
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${accessToken || publicAnonKey}`,
        'Content-Type': 'application/json'
      };

      // Delete each conversation
      const deletePromises = Array.from(selectedIds).map(id =>
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/conversations/${id}`,
          { method: 'DELETE', headers }
        )
      );

      await Promise.all(deletePromises);

      // Reload conversations
      await loadConversations();
      setSelectedIds(new Set());
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error('Failed to delete conversations:', error);
      setError('Failed to delete conversations');
    } finally {
      setIsDeleting(false);
    }
  };

  if (selectedConversationId) {
    return (
      <ConversationDetail
        conversationId={selectedConversationId}
        accessToken={accessToken}
        onBack={() => setSelectedConversationId(null)}
      />
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h2 className="mb-4">Conversations</h2>

        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>

              <button
                onClick={() => setPriorityFilter(!priorityFilter)}
                className={`px-3 py-2 rounded-lg border transition-colors ${
                  priorityFilter
                    ? 'bg-red-50 border-red-300 text-red-700'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Filter className="w-4 h-4 inline mr-2" />
                Priority Only
              </button>
            </div>

            {selectedIds.size > 0 && (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete {selectedIds.size} {selectedIds.size === 1 ? 'conversation' : 'conversations'}
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          Showing {filteredConversations.length} of {conversations.length} conversations
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border-b border-red-200">
          <p className="text-sm text-red-600">Error: {error}</p>
          <button
            onClick={loadConversations}
            className="mt-2 text-sm text-red-700 underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* List */}
      <div className="divide-y divide-gray-200">
        {/* Select All Header */}
        {!isLoading && filteredConversations.length > 0 && (
          <div className="p-4 bg-gray-50 border-b border-gray-200">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedIds.size === filteredConversations.length && filteredConversations.length > 0}
                onChange={toggleSelectAll}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">
                Select All ({filteredConversations.length})
              </span>
            </label>
          </div>
        )}

        {isLoading ? (
          <div className="p-12 text-center text-gray-500">Loading conversations...</div>
        ) : filteredConversations.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No conversations found</p>
            {conversations.length === 0 && !error && (
              <p className="text-sm text-gray-400 mt-2">
                Start a conversation on the landing page to see it here
              </p>
            )}
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <div
              key={conversation.id}
              className="p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(conversation.id)}
                    onChange={(e) => {
                      e.stopPropagation();
                      toggleSelection(conversation.id);
                    }}
                    className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  
                  <div 
                    className="flex-1 min-w-0 cursor-pointer"
                    onClick={() => setSelectedConversationId(conversation.id)}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <MessageSquare className={`w-4 h-4 flex-shrink-0 ${
                        conversation.status === 'open' ? 'text-green-600' : 'text-gray-400'
                      }`} />
                      <span className="text-sm text-gray-900 truncate">
                        {conversation.sourceUrl ? new URL(conversation.sourceUrl).pathname : '/'}
                      </span>
                    {conversation.priority && (
                      <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    )}
                  </div>
                  
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(conversation.lastActivityAt || conversation.updatedAt || conversation.startedAt)}
                    </span>
                    <span className="capitalize">{conversation.intent}</span>
                    {conversation.status === 'closed' && (
                      <span className="text-gray-400">Closed</span>
                    )}
                  </div>
                  
                  {conversation.visitorEmail && (
                    <div className="text-xs text-gray-400 mt-1">
                      {conversation.visitorName} • {conversation.visitorEmail}
                    </div>
                  )}
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedConversationId(conversation.id);
                  }}
                  className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Delete Conversations
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Are you sure you want to delete {selectedIds.size} {selectedIds.size === 1 ? 'conversation' : 'conversations'}? 
                  This action cannot be undone and will permanently remove all messages.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleDeleteSelected}
                    disabled={isDeleting}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isDeleting ? 'Deleting...' : 'Delete'}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={isDeleting}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
