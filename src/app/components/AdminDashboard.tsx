import { useState, useEffect } from 'react';
import { MessageSquare, BarChart3, Book, Settings, LogOut, Menu, X, TestTube } from 'lucide-react';
import { ConversationsList } from './ConversationsList';
import { Analytics } from './Analytics';
import { KnowledgeManager } from './KnowledgeManager';
import { SettingsPanel } from './SettingsPanel';
import { ModelTester } from './ModelTester';

interface AdminDashboardProps {
  accessToken: string;
  onSignOut: () => void;
  onBackToHome?: () => void;
}

type Tab = 'conversations' | 'analytics' | 'knowledge' | 'settings' | 'model-test';

export function AdminDashboard({ accessToken, onSignOut, onBackToHome }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('conversations');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Debug: Log token on mount and when it changes
  useEffect(() => {
    console.log('AdminDashboard mounted with token:', !!accessToken, 'Length:', accessToken?.length);
  }, [accessToken]);

  const tabs = [
    { id: 'conversations' as Tab, label: 'Conversations', icon: MessageSquare },
    { id: 'analytics' as Tab, label: 'Analytics', icon: BarChart3 },
    { id: 'knowledge' as Tab, label: 'Knowledge', icon: Book },
    { id: 'model-test' as Tab, label: 'Model Test', icon: TestTube },
    { id: 'settings' as Tab, label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {onBackToHome && (
              <button
                onClick={onBackToHome}
                className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span>← Back to Home</span>
              </button>
            )}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <h1>Admin Dashboard</h1>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <aside className={`lg:w-64 ${isMobileMenuOpen ? 'block' : 'hidden lg:block'}`}>
            <nav className="bg-white rounded-lg shadow-sm p-2 space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {activeTab === 'conversations' && <ConversationsList accessToken={accessToken} />}
            {activeTab === 'analytics' && <Analytics accessToken={accessToken} />}
            {activeTab === 'knowledge' && <KnowledgeManager accessToken={accessToken} />}
            {activeTab === 'model-test' && <ModelTester />}
            {activeTab === 'settings' && <SettingsPanel accessToken={accessToken} />}
          </main>
        </div>
      </div>
    </div>
  );
}
