
import React from 'react';
import { AppRoute } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  userEmail?: string;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeRoute, onNavigate, userEmail, onLogout }) => {
  const NavItem = ({ route, label, icon }: { route: AppRoute, label: string, icon: string }) => (
    <button
      onClick={() => onNavigate(route)}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
        activeRoute === route ? 'bg-uplus-blue text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      <span className="text-xl">{icon}</span>
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-uplus-blue rounded-lg flex items-center justify-center text-white font-bold">J</div>
            <h1 className="text-lg font-bold tracking-tight text-uplus-blue">JoyCoach <span className="text-gray-400">Ops</span></h1>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavItem route={AppRoute.DASHBOARD} label="대시보드" icon="📊" />
          <NavItem route={AppRoute.GENERATOR} label="콘텐츠 생성기" icon="✍️" />
          <NavItem route={AppRoute.LIVE_COACH} label="라이브 코칭" icon="🎙️" />
          <NavItem route={AppRoute.HISTORY} label="생성 이력" icon="📂" />
          <NavItem route={AppRoute.SETTINGS} label="설정" icon="⚙️" />
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 mb-1">Signed in as</p>
            <p className="text-sm font-semibold truncate text-gray-800 mb-3">{userEmail}</p>
            <button 
              onClick={onLogout}
              className="w-full text-left text-xs text-red-500 hover:text-red-700 font-medium"
            >
              로그아웃
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header (Mobile) */}
        <header className="md:hidden p-4 bg-white border-b flex justify-between items-center sticky top-0 z-50">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-uplus-blue rounded flex items-center justify-center text-white text-xs font-bold">J</div>
            <h1 className="text-md font-bold text-uplus-blue">JoyCoach</h1>
          </div>
          <button className="p-2 text-gray-500">☰</button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
