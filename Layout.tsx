
import React from 'react';
import { User, UserRole } from '../types';

interface LayoutProps {
  currentUser: User;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: any) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentUser, onLogout, activeTab, setActiveTab, children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-4 space-x-reverse">
            <h1 className="text-2xl font-black text-emerald-600 tracking-tight">DawaaConnect</h1>
            <span className="hidden md:inline-block h-6 w-px bg-gray-200"></span>
            <p className="hidden md:block text-sm text-gray-500 font-medium">مرحباً، {currentUser.entityName}</p>
          </div>
          
          <nav className="flex items-center gap-1 sm:gap-2">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-2 rounded-xl text-sm font-bold transition-colors ${activeTab === 'dashboard' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:text-emerald-600 hover:bg-gray-50'}`}
            >
              الرئيسية
            </button>
            <button 
              onClick={() => setActiveTab('marketplace')}
              className={`px-3 py-2 rounded-xl text-sm font-bold transition-colors ${activeTab === 'marketplace' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:text-emerald-600 hover:bg-gray-50'}`}
            >
              سوق المشتريات
            </button>
            {currentUser.role === UserRole.ADMIN && (
              <button 
                onClick={() => setActiveTab('admin')}
                className={`px-3 py-2 rounded-xl text-sm font-bold transition-colors ${activeTab === 'admin' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:text-emerald-600 hover:bg-gray-50'}`}
              >
                الإدارة
              </button>
            )}
            <button 
              onClick={onLogout}
              className="text-red-500 hover:bg-red-50 px-3 py-2 rounded-xl text-sm font-bold transition-colors"
            >
              خروج
            </button>
          </nav>
        </div>
      </header>
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {children}
      </main>

      <footer className="bg-white border-t py-6 text-center text-gray-400 text-xs font-bold">
        &copy; {new Date().getFullYear()} DawaaConnect. جميع الحقوق محفوظة.
      </footer>
    </div>
  );
};

export default Layout;
