import { ReactNode } from 'react';
import { LayoutDashboard, Send, Settings, User, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface NavItemProps {
  icon: ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const NavItem = ({ icon, label, active, onClick }: NavItemProps) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
      active 
        ? 'bg-brand text-white shadow-lg shadow-indigo-500/20' 
        : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export const Layout = ({ children, activeTab, onTabChange, enquiryFilter, onFilterChange, onGoToPortal }: { 
  children: ReactNode, 
  activeTab: string, 
  onTabChange: (tab: string) => void,
  enquiryFilter: string,
  onFilterChange: (filter: string) => void,
  onGoToPortal: () => void
}) => {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen bg-bg font-sans text-slate-800">
      {/* Sidebar */}
      <aside className="w-60 bg-sidebar border-r border-sidebar-accent flex flex-col text-slate-100">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-10 cursor-pointer" onClick={onGoToPortal}>
            <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center text-white font-bold">S</div>
            <h1 className="font-bold text-lg tracking-tight">StrataFlow AI</h1>
          </div>
          
          <nav className="space-y-1">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Workspace</div>
            <NavItem 
              icon={<LayoutDashboard size={18} />} 
              label="Dashboard" 
              active={activeTab === 'enquiries'} 
              onClick={() => onTabChange('enquiries')}
            />
            <NavItem 
              icon={<Send size={18} />} 
              label="Public View" 
              active={activeTab === 'portal'} 
              onClick={() => onTabChange('portal')}
            />
            <NavItem 
              icon={<User size={18} />} 
              label="Team" 
              active={activeTab === 'team'}
              onClick={() => onTabChange('team')}
            />
          </nav>
        </div>

        <div className="mt-auto p-6">
          <button 
            onClick={onGoToPortal}
            className="w-full mb-6 py-2 border border-white/10 rounded-lg text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:bg-white/5 hover:text-white transition-all flex items-center justify-center gap-2"
          >
            Switch to Public Portal
          </button>

          <div className="bg-white/5 p-4 rounded-xl border border-white/10 mb-4">
            <div className="text-[10px] text-slate-400 mb-1 uppercase tracking-wider font-bold">AI Engine Status</div>
            <div className="text-xs flex items-center gap-2 font-medium">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span> Operational
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white text-xs font-bold">
              {user?.displayName?.charAt(0) || 'S'}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-bold truncate">{user?.displayName || 'Staff'}</p>
              <button 
                onClick={logout}
                className="text-[10px] text-slate-400 hover:text-white transition-colors flex items-center gap-1"
              >
                Sign out <LogOut size={10} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">
          <div className="flex items-center gap-8 h-full">
            {activeTab === 'enquiries' ? (
              <>
                <button 
                  onClick={() => onFilterChange('active')}
                  className={`text-sm font-bold border-b-2 h-full flex items-center transition-colors ${enquiryFilter === 'active' ? 'border-brand text-slate-900' : 'border-transparent text-slate-400'}`}
                >
                  Incoming Enquiries
                </button>
                <button 
                  onClick={() => onFilterChange('forwarded')}
                  className={`text-sm font-bold border-b-2 h-full flex items-center transition-colors ${enquiryFilter === 'forwarded' ? 'border-brand text-slate-900' : 'border-transparent text-slate-400'}`}
                >
                  Forwarded
                </button>
                <button 
                  onClick={() => onFilterChange('archived')}
                  className={`text-sm font-bold border-b-2 h-full flex items-center transition-colors ${enquiryFilter === 'archived' ? 'border-brand text-slate-900' : 'border-transparent text-slate-400'}`}
                >
                  Archive
                </button>
              </>
            ) : activeTab === 'team' ? (
              <div className="text-sm font-bold text-slate-900 h-full flex items-center border-b-2 border-brand">
                Team Management
              </div>
            ) : (
              <div className="text-sm font-bold text-slate-900 h-full flex items-center border-b-2 border-brand">
                Client Portal Access
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-slate-100 border border-slate-200 rounded flex items-center justify-center text-slate-400">
               <Settings size={16} />
            </div>
          </div>
        </header>

        {/* Content Section */}
        <main className="flex-1 overflow-hidden flex flex-col relative bg-white">
          {children}
        </main>

        {/* Footer Explanation Bar */}

      </div>
    </div>
  );
};
