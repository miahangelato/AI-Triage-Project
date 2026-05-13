/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { Layout } from './components/Layout';
import { EnquiryDashboard } from './components/EnquiryDashboard';
import { ClientPortal } from './components/ClientPortal';
import { TeamManagement } from './components/TeamManagement';
import { Login } from './components/Login';
import { Shield, ArrowRight } from 'lucide-react';

function MainApp() {
  const { user, loading } = useAuth();
  const [viewMode, setViewMode] = useState<'portal' | 'staff'>('portal');
  const [activeTab, setActiveTab] = useState('enquiries');
  const [enquiryFilter, setEnquiryFilter] = useState('active');

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-sidebar">
        <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // If on portal mode, show portal regardless of auth
  if (viewMode === 'portal') {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <header className="p-4 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <Shield size={24} />
            </div>
            <span className="font-bold tracking-tight text-slate-900">StrataFlow AI</span>
          </div>
          <button 
            onClick={() => setViewMode('staff')}
            className="px-4 py-2 text-xs font-bold uppercase tracking-widest text-slate-600 hover:text-brand transition-colors flex items-center gap-2"
          >
            Staff Portal <ArrowRight size={14} />
          </button>
        </header>
        <ClientPortal />
      </div>
    );
  }

  // If not logged in and trying to access staff view, show login
  if (!user) {
    return <Login onBack={() => setViewMode('portal')} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'enquiries':
        return <EnquiryDashboard filter={enquiryFilter} onFilterChange={setEnquiryFilter} />;
      case 'portal':
        return <ClientPortal />;
      case 'team':
        return <TeamManagement />;
      default:
        return <EnquiryDashboard filter={enquiryFilter} onFilterChange={setEnquiryFilter} />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={setActiveTab}
      enquiryFilter={enquiryFilter}
      onFilterChange={setEnquiryFilter}
      onGoToPortal={() => setViewMode('portal')}
    >
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
