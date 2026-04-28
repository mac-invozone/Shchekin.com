import { useState, useEffect } from 'react';
import { TrendingUp, MessageSquare, Users, AlertCircle, Activity } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface AnalyticsData {
  totalSessions: number;
  totalConversations: number;
  openConversations: number;
  priorityConversations: number;
  totalIntents: Record<string, number>;
}

interface AnalyticsProps {
  accessToken?: string;
}

export function Analytics({ accessToken }: AnalyticsProps) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('Analytics mounted with token:', !!accessToken);
    loadAnalytics();
  }, [accessToken]);

  const loadAnalytics = async () => {
    try {
      setError(null);
      setIsLoading(true);
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${accessToken || publicAnonKey}`,
        'Content-Type': 'application/json'
      };
      
      console.log('Loading analytics with auth:', !!accessToken);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/admin/analytics`,
        { headers }
      );

      const result = await response.json();
      console.log('Analytics response:', { ok: response.ok, status: response.status, result });
      
      if (response.ok) {
        // Set data with defaults for empty state
        setData({
          totalSessions: result.totalSessions || 0,
          totalConversations: result.totalConversations || 0,
          openConversations: result.openConversations || 0,
          priorityConversations: result.priorityConversations || 0,
          totalIntents: result.totalIntents || {},
        });
      } else {
        setError(result.error || `Server error: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <Activity className="w-8 h-8 animate-pulse mx-auto text-gray-400" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
        <p className="text-gray-900 font-medium mb-2">Failed to load analytics</p>
        {error && (
          <p className="text-sm text-red-600 mb-4">{error}</p>
        )}
        <button
          onClick={loadAnalytics}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Sessions',
      value: data.totalSessions,
      icon: Activity,
      color: 'blue',
    },
    {
      label: 'Total Conversations',
      value: data.totalConversations,
      icon: MessageSquare,
      color: 'green',
    },
    {
      label: 'Open Conversations',
      value: data.openConversations,
      icon: Users,
      color: 'yellow',
    },
    {
      label: 'Priority Conversations',
      value: data.priorityConversations,
      icon: AlertCircle,
      color: 'red',
    },
  ];

  const hasAnyData = data.totalSessions > 0 || data.totalConversations > 0;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="mb-6">Analytics Dashboard</h2>

        {!hasAnyData && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-900">
              No analytics data yet. Send some messages on the landing page to start collecting data.
            </p>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            const colorClasses = {
              blue: 'bg-blue-100 text-blue-600',
              green: 'bg-green-100 text-green-600',
              yellow: 'bg-yellow-100 text-yellow-600',
              red: 'bg-red-100 text-red-600',
            };

            return (
              <div key={stat.label} className="bg-gray-50 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Intents Breakdown */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="mb-4">Conversation Intents</h3>
        
        {Object.keys(data.totalIntents).length === 0 ? (
          <p className="text-gray-500 text-center py-8">No intent data available yet</p>
        ) : (
          <div className="space-y-3">
            {Object.entries(data.totalIntents)
              .sort(([, a], [, b]) => b - a)
              .map(([intent, count]) => (
                <div key={intent} className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <span className="text-gray-700 capitalize">{intent}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-48 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${(count / Math.max(...Object.values(data.totalIntents))) * 100}%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-gray-900 font-medium w-12 text-right">{count}</span>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Key Metrics */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="mb-4">Key Insights</h3>
        
        <div className="grid gap-4">
          <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
            <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900">Conversion Rate</p>
              <p className="text-sm text-gray-600 mt-1">
                {data.totalConversations > 0
                  ? `${Math.round((data.priorityConversations / data.totalConversations) * 100)}%`
                  : '0%'}{' '}
                of conversations are marked as high priority
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
            <MessageSquare className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900">Active Engagement</p>
              <p className="text-sm text-gray-600 mt-1">
                {data.openConversations} conversation{data.openConversations !== 1 ? 's' : ''} currently active
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
