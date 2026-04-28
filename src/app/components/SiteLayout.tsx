import { Outlet, Link, useLocation } from 'react-router';
import { MessageCircle, Home, Briefcase, Mail } from 'lucide-react';

const nav = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/work', label: 'Work', icon: Briefcase },
  { to: '/contact', label: 'Contact', icon: Mail },
  { to: '/chat', label: 'AI Chat', icon: MessageCircle },
];

export function SiteLayout() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-white/90 backdrop-blur-sm">
        <nav className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-4 justify-between">
          <Link to="/" className="font-semibold text-gray-900 hover:text-blue-700 transition-colors">
            Alex Shchekin
          </Link>
          <div className="flex flex-wrap gap-1 sm:gap-2">
            {nav.map(({ to, label, icon: Icon }) => {
              const active =
                to === '/'
                  ? pathname === '/'
                  : pathname === to || pathname.startsWith(`${to}/`);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                    active ? 'bg-blue-100 text-blue-800' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
