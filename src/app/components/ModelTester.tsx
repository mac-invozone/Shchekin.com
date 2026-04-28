import { useState } from 'react';
import { Send, CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface ModelTestResult {
  model: string;
  status: 'idle' | 'testing' | 'success' | 'error';
  response?: string;
  error?: string;
  responseTime?: number;
}

const AI_MODELS = [
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', description: 'Most capable' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI', description: 'Fast and efficient' },
  { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', description: 'Thoughtful and nuanced' },
  { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', provider: 'Anthropic', description: 'Quick responses' },
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'Google', description: 'Advanced reasoning' },
  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', provider: 'Google', description: 'Lightning fast' },
];

export function ModelTester() {
  const [testMessage, setTestMessage] = useState('Hello! Can you respond with a brief greeting?');
  const [results, setResults] = useState<Record<string, ModelTestResult>>({});
  const [isTesting, setIsTesting] = useState(false);

  const testModel = async (modelId: string) => {
    setResults(prev => ({
      ...prev,
      [modelId]: { model: modelId, status: 'testing' }
    }));

    const startTime = Date.now();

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
            conversationId: `test_${Date.now()}`,
            message: testMessage,
            sourceUrl: window.location.href,
            isAnonymous: true,
            model: modelId,
            language: 'en',
          }),
        }
      );

      const responseTime = Date.now() - startTime;

      if (response.ok) {
        const data = await response.json();
        setResults(prev => ({
          ...prev,
          [modelId]: {
            model: modelId,
            status: 'success',
            response: data.response,
            responseTime,
          }
        }));
      } else {
        const errorData = await response.json();
        setResults(prev => ({
          ...prev,
          [modelId]: {
            model: modelId,
            status: 'error',
            error: errorData.error || `HTTP ${response.status}`,
            responseTime,
          }
        }));
      }
    } catch (error: any) {
      setResults(prev => ({
        ...prev,
        [modelId]: {
          model: modelId,
          status: 'error',
          error: error.message || 'Network error',
        }
      }));
    }
  };

  const testAllModels = async () => {
    setIsTesting(true);
    setResults({});

    for (const model of AI_MODELS) {
      await testModel(model.id);
      // Add a small delay between requests to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setIsTesting(false);
  };

  const getStatusIcon = (status: ModelTestResult['status']) => {
    switch (status) {
      case 'testing':
        return <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="mb-2">AI Model Tester</h3>
        <p className="text-sm text-gray-600 mb-4">
          Test all AI models to verify API keys and connectivity
        </p>
        
        <div className="mb-4">
          <label className="block text-sm text-gray-700 mb-2">
            Test Message
          </label>
          <textarea
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={2}
            placeholder="Enter a test message..."
          />
        </div>

        <button
          onClick={testAllModels}
          disabled={isTesting || !testMessage.trim()}
          className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {isTesting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Testing All Models...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Test All Models
            </>
          )}
        </button>
      </div>

      <div className="space-y-3">
        {AI_MODELS.map((model) => {
          const result = results[model.id];
          
          return (
            <div
              key={model.id}
              className={`border rounded-lg p-4 transition-colors ${
                result?.status === 'success' ? 'border-green-200 bg-green-50' :
                result?.status === 'error' ? 'border-red-200 bg-red-50' :
                result?.status === 'testing' ? 'border-blue-200 bg-blue-50' :
                'border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {getStatusIcon(result?.status || 'idle')}
                    <span className="font-medium text-gray-900">{model.name}</span>
                    <span className="text-xs text-gray-500">({model.provider})</span>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">{model.description}</p>
                  
                  {result?.status === 'success' && (
                    <div className="mt-2">
                      <div className="text-xs text-gray-500 mb-1">
                        Response time: {result.responseTime}ms
                      </div>
                      <div className="text-sm text-gray-700 bg-white border border-gray-200 rounded p-2 max-h-20 overflow-y-auto">
                        {result.response}
                      </div>
                    </div>
                  )}
                  
                  {result?.status === 'error' && (
                    <div className="mt-2">
                      <div className="text-sm text-red-700 bg-red-100 border border-red-200 rounded p-2">
                        Error: {result.error}
                      </div>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => testModel(model.id)}
                  disabled={result?.status === 'testing'}
                  className="px-3 py-1 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded transition-colors disabled:opacity-50"
                >
                  Test
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {Object.keys(results).length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Summary</h4>
          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-gray-700">
                {Object.values(results).filter(r => r.status === 'success').length} Success
              </span>
            </div>
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-600" />
              <span className="text-gray-700">
                {Object.values(results).filter(r => r.status === 'error').length} Failed
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
