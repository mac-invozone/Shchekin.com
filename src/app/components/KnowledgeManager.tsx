import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, Book } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface KnowledgeSnippet {
  id: string;
  title: string;
  bodyMd: string;
  tags: string[];
  isActive: boolean;
  updatedAt: string;
}

interface KnowledgeManagerProps {
  accessToken?: string;
}

export function KnowledgeManager({ accessToken }: KnowledgeManagerProps) {
  const [snippets, setSnippets] = useState<KnowledgeSnippet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingSnippet, setEditingSnippet] = useState<KnowledgeSnippet | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    console.log('KnowledgeManager mounted with token:', !!accessToken);
    loadSnippets();
  }, [accessToken]);

  const loadSnippets = async () => {
    try {
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${accessToken || publicAnonKey}`,
        'Content-Type': 'application/json'
      };
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/knowledge`,
        { headers }
      );

      const data = await response.json();
      if (response.ok) {
        setSnippets(data.snippets || []);
      }
    } catch (error) {
      console.error('Failed to load knowledge:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (snippet: Partial<KnowledgeSnippet>) => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken || publicAnonKey}`
      };
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/knowledge`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify(snippet),
        }
      );

      if (response.ok) {
        await loadSnippets();
        setEditingSnippet(null);
        setIsCreating(false);
      }
    } catch (error) {
      console.error('Failed to save knowledge:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this knowledge snippet?')) return;

    try {
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${accessToken || publicAnonKey}`,
        'Content-Type': 'application/json'
      };
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/knowledge/${id}`,
        {
          method: 'DELETE',
          headers,
        }
      );

      if (response.ok) {
        await loadSnippets();
      }
    } catch (error) {
      console.error('Failed to delete knowledge:', error);
    }
  };

  const EditorForm = ({ snippet, onSave, onCancel }: {
    snippet: Partial<KnowledgeSnippet>;
    onSave: (snippet: Partial<KnowledgeSnippet>) => void;
    onCancel: () => void;
  }) => {
    const [formData, setFormData] = useState(snippet);

    return (
      <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-700 mb-2">Title</label>
            <input
              type="text"
              value={formData.title || ''}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Services Overview"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Content (Markdown)</label>
            <textarea
              value={formData.bodyMd || ''}
              onChange={(e) => setFormData({ ...formData, bodyMd: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              rows={8}
              placeholder="Write your knowledge content in markdown..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Tags (comma-separated)</label>
            <input
              type="text"
              value={formData.tags?.join(', ') || ''}
              onChange={(e) => setFormData({ 
                ...formData, 
                tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., services, pricing, process"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive !== false}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="isActive" className="text-sm text-gray-700">
              Active (visible to AI)
            </label>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onSave(formData)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save
            </button>
            <button
              onClick={onCancel}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2>Knowledge Base</h2>
            <p className="text-sm text-gray-600 mt-1">
              Manage information snippets that help the AI answer questions
            </p>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Snippet
          </button>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {isCreating && (
          <EditorForm
            snippet={{ title: '', bodyMd: '', tags: [], isActive: true }}
            onSave={handleSave}
            onCancel={() => setIsCreating(false)}
          />
        )}

        {isLoading ? (
          <div className="text-center py-12 text-gray-500">Loading knowledge base...</div>
        ) : snippets.length === 0 && !isCreating ? (
          <div className="text-center py-12">
            <Book className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500 mb-4">No knowledge snippets yet</p>
            <button
              onClick={() => setIsCreating(true)}
              className="text-blue-600 hover:underline"
            >
              Create your first snippet
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {snippets.map((snippet) => (
              <div key={snippet.id}>
                {editingSnippet?.id === snippet.id ? (
                  <EditorForm
                    snippet={snippet}
                    onSave={handleSave}
                    onCancel={() => setEditingSnippet(null)}
                  />
                ) : (
                  <div className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4>{snippet.title}</h4>
                          {!snippet.isActive && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                              Inactive
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{snippet.bodyMd}</p>
                        {snippet.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {snippet.tags.map((tag, i) => (
                              <span key={i} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditingSnippet(snippet)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(snippet.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
