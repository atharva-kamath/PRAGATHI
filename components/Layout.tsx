import React, { ReactNode, useState } from 'react';
import { Shield, Home, Bell, Settings, Menu, LogOut, WifiOff, RefreshCw, Award, X } from 'lucide-react';
import { ViewState, User as UserType } from '../types';
import { getTranslation } from '../utils/translations';

interface LayoutProps {
  children: ReactNode;
  onNavigate: (view: ViewState) => void;
  currentView: ViewState;
  user: UserType | null;
  onLogout: () => void;
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
}

const Layout: React.FC<LayoutProps> = ({ 
    children, onNavigate, currentView, user, onLogout, 
    isOnline, isSyncing, pendingCount 
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const t = (key: string) => getTranslation(user?.language, key);

  const handleNavClick = (view: ViewState) => {
    onNavigate(view);
    setIsMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-surface-950 text-slate-200 flex flex-col md:flex-row font-sans selection:bg-neon-blue selection:text-surface-950">
      
      {/* Offline / Sync Banner for Mobile */}
      {!isOnline && (
        <div className="md:hidden bg-orange-500 text-white text-xs p-2 text-center font-bold flex items-center justify-center gap-2">
            <WifiOff className="w-3 h-3" /> {t('offlineMode')} ({pendingCount} {t('pending')})
        </div>
      )}
      
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-surface-900 border-b border-surface-800 sticky top-0 z-50">
        <div className="flex items-center gap-2 text-neon-blue font-bold text-xl">
          <Shield className="w-6 h-6" />
          <span>Pragathi</span>
        </div>
        <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 hover:bg-surface-800 rounded-full text-slate-200"
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-surface-950/95 backdrop-blur-sm pt-20 px-6 animate-fade-in">
            <nav className="space-y-4">
                <NavItem 
                    icon={<Home />} 
                    label={t('dashboard')} 
                    active={currentView === 'DASHBOARD'} 
                    onClick={() => handleNavClick('DASHBOARD')}
                />
                <NavItem 
                    icon={<Bell />} 
                    label={t('liveReports')} 
                    active={currentView === 'LIVE_REPORTS'} 
                    onClick={() => handleNavClick('LIVE_REPORTS')}
                />
                <NavItem 
                    icon={<Settings />} 
                    label={t('settings')} 
                    active={currentView === 'SETTINGS'} 
                    onClick={() => handleNavClick('SETTINGS')}
                />
                
                <div className="pt-6 border-t border-surface-800 mt-6">
                    {user && (
                        <div className="space-y-4">
                             <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-900 border border-surface-800">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-blue to-blue-600 flex items-center justify-center text-white font-bold">
                                    {user.name.charAt(0)}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-semibold text-white">{user.name}</span>
                                    <div className="flex items-center gap-1 text-yellow-500">
                                        <Award className="w-3 h-3" />
                                        <span className="text-xs font-bold">{user.rewards || 0} {t('pts')}</span>
                                    </div>
                                </div>
                            </div>
                            <button 
                                onClick={onLogout}
                                className="w-full flex items-center justify-center gap-2 text-red-400 hover:text-red-300 px-4 py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 transition-colors font-bold"
                            >
                                <LogOut className="w-4 h-4" /> {t('signOut')}
                            </button>
                        </div>
                    )}
                </div>
            </nav>
        </div>
      )}

      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-surface-900 border-r border-surface-800 p-6 sticky top-0 h-screen z-40">
        <div className="flex items-center gap-3 text-neon-blue font-bold text-2xl mb-12">
          <Shield className="w-8 h-8" />
          <span>Pragathi</span>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem 
            icon={<Home />} 
            label={t('dashboard')} 
            active={currentView === 'DASHBOARD'} 
            onClick={() => onNavigate('DASHBOARD')}
          />
          <NavItem 
            icon={<Bell />} 
            label={t('liveReports')} 
            active={currentView === 'LIVE_REPORTS'} 
            onClick={() => onNavigate('LIVE_REPORTS')}
          />
          <NavItem 
            icon={<Settings />} 
            label={t('settings')} 
            active={currentView === 'SETTINGS'} 
            onClick={() => onNavigate('SETTINGS')}
          />
        </nav>

        {/* Offline Status Indicator in Sidebar */}
        <div className="mb-6 space-y-2">
            {!isOnline ? (
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 flex items-center gap-3 animate-pulse">
                    <WifiOff className="w-5 h-5 text-orange-500" />
                    <div>
                        <p className="text-xs font-bold text-orange-500">{t('offlineMode')}</p>
                        <p className="text-[10px] text-slate-400">{pendingCount} {t('queued')}</p>
                    </div>
                </div>
            ) : isSyncing ? (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 flex items-center gap-3">
                    <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
                    <div>
                        <p className="text-xs font-bold text-blue-500">{t('syncing')}...</p>
                        <p className="text-[10px] text-slate-400">{t('uploading')}</p>
                    </div>
                </div>
            ) : (
                <div className="bg-surface-800/30 border border-surface-800 rounded-xl p-3 flex items-center gap-3 opacity-50">
                     <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_#22c55e]"></div>
                     <p className="text-xs text-slate-500">{t('systemOnline')}</p>
                </div>
            )}
        </div>

        <div className="pt-6 border-t border-surface-800">
           {user ? (
             <div className="space-y-3">
               <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50 hover:bg-surface-800 transition-colors cursor-pointer group">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-blue to-blue-600 flex items-center justify-center text-white font-bold">
                    {user.name.charAt(0)}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-sm font-semibold text-white truncate">{user.name}</span>
                    <div className="flex items-center gap-1 text-yellow-500">
                        <Award className="w-3 h-3" />
                        <span className="text-xs font-bold">{user.rewards || 0} {t('pts')}</span>
                    </div>
                  </div>
               </div>
               <button 
                onClick={onLogout}
                className="w-full flex items-center gap-2 text-xs text-red-400 hover:text-red-300 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-colors"
               >
                 <LogOut className="w-3 h-3" /> {t('signOut')}
               </button>
             </div>
           ) : (
             <div className="text-center text-sm text-slate-500">Not Logged In</div>
           )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto relative">
        <div className="max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick?: () => void }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-200 group ${
      active 
        ? 'bg-neon-blue/10 text-neon-blue border border-neon-blue/20' 
        : 'text-slate-400 hover:text-white hover:bg-surface-800'
    }`}
  >
    <span className={`${active ? 'text-neon-blue' : 'text-slate-500 group-hover:text-white'}`}>
      {icon}
    </span>
    <span className="font-medium">{label}</span>
  </button>
);

export default Layout;