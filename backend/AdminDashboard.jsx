'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { LogOut, X } from 'lucide-react';
import AdminHeader from './components/AdminHeader';
import AdminSidebar from './components/AdminSidebar';
import AdminStats from './components/AdminStats';
import InquiryTable from './components/InquiryTable';
import InquiryDetailModal from './components/InquiryDetailModal';
import AdminLoginPage from './components/AdminLoginPage';
import AdminOverviewView from './components/AdminOverviewView';
import AdminCategoriesView from './components/AdminCategoriesView';
import AdminOurWorkView from './components/AdminOurWorkView';
import AdminTagsView from './components/AdminTagsView';
import AdminTestimonialsView from './components/AdminTestimonialsView';
import AdminSettingsView from './components/AdminSettingsView';
import { adminInquiryService } from './services/AdminInquiryService';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentTab, setCurrentTab] = useState('overview'); // 'overview' | 'inquiries' | 'categories' | 'our_work' | 'tags' | 'testimonials' | 'settings'
  const [inquiries, setInquiries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isLogoutModalOpen) {
        setIsLogoutModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLogoutModalOpen]);

  // Check auth on mount
  useEffect(() => {
    const authStatus = adminInquiryService.isAuthenticated();
    setIsAuthenticated(authStatus);
    if (authStatus) {
      setCurrentUser(adminInquiryService.getCurrentUser());
    }
    setHasCheckedAuth(true);
  }, []);

  // Fetch inquiries when authenticated
  const loadInquiries = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await adminInquiryService.fetchInquiries();
      setInquiries(data);
    } catch (err) {
      console.error('Error fetching inquiries:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadInquiries();
      setCurrentUser(adminInquiryService.getCurrentUser());
    }
  }, [isAuthenticated, loadInquiries]);

  // Handle Auth Success
  const handleAuthenticated = () => {
    setIsAuthenticated(true);
    setCurrentUser(adminInquiryService.getCurrentUser());
  };

  // Open Logout Confirmation Popup
  const handleOpenLogoutModal = () => {
    setIsLogoutModalOpen(true);
  };

  // Confirmed Logout Execution
  const handleConfirmLogout = () => {
    adminInquiryService.logout();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setIsLogoutModalOpen(false);
  };

  // Handle status update
  const handleStatusChange = async (id, newStatus) => {
    try {
      await adminInquiryService.updateInquiry(id, { status: newStatus });
      setInquiries((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status: newStatus } : i))
      );
      if (selectedInquiry && selectedInquiry.id === id) {
        setSelectedInquiry((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  // Handle notes update
  const handleNotesChange = async (id, newNotes) => {
    try {
      await adminInquiryService.updateInquiry(id, { notes: newNotes });
      setInquiries((prev) =>
        prev.map((i) => (i.id === id ? { ...i, notes: newNotes } : i))
      );
      if (selectedInquiry && selectedInquiry.id === id) {
        setSelectedInquiry((prev) => ({ ...prev, notes: newNotes }));
      }
    } catch (err) {
      console.error('Failed to update notes:', err);
    }
  };

  // Handle delete inquiry
  const handleDeleteInquiry = async (id) => {
    if (window.confirm('Are you sure you want to remove/archive this inquiry?')) {
      try {
        await adminInquiryService.deleteInquiry(id);
        setInquiries((prev) => prev.filter((i) => i.id !== id));
        if (selectedInquiry && selectedInquiry.id === id) {
          setIsDetailOpen(false);
          setSelectedInquiry(null);
        }
      } catch (err) {
        console.error('Failed to delete inquiry:', err);
      }
    }
  };

  // Open detail modal
  const handleSelectInquiry = (inquiry) => {
    setSelectedInquiry(inquiry);
    setIsDetailOpen(true);
  };

  // Filtered and searched inquiries
  const filteredInquiries = useMemo(() => {
    return inquiries.filter((inq) => {
      // 1. Status Filter
      if (activeFilter === 'new' && inq.status !== 'new') return false;
      if (activeFilter === 'contacted' && inq.status !== 'contacted') return false;
      if (activeFilter === 'in_progress' && inq.status !== 'in_progress') return false;
      if (activeFilter === 'closed' && inq.status !== 'closed') return false;

      // 2. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = inq.name?.toLowerCase().includes(q);
        const matchCompany = inq.company?.toLowerCase().includes(q);
        const matchEmail = inq.email?.toLowerCase().includes(q);
        const matchPhone = inq.phone?.toLowerCase().includes(q);
        const matchMessage = inq.message?.toLowerCase().includes(q);
        return matchName || matchCompany || matchEmail || matchPhone || matchMessage;
      }

      return true;
    });
  }, [inquiries, activeFilter, searchQuery]);

  const unreadCount = inquiries.filter((i) => i.status === 'new').length;

  if (!hasCheckedAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Dedicated Enterprise Login Screen when unauthenticated
  if (!isAuthenticated) {
    return <AdminLoginPage onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex antialiased selection:bg-blue-600/20 selection:text-blue-950">

      {/* Persistent Left Sidebar */}
      <AdminSidebar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        unreadCount={unreadCount}
        user={currentUser}
        onLogout={handleOpenLogoutModal}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Administrative Console Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto min-h-screen">
        <AdminHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onRefresh={loadInquiries}
          isLoading={isLoading}
          inquiries={filteredInquiries}
          onLogout={handleOpenLogoutModal}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          currentTab={currentTab}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {currentTab === 'overview' && (
            <AdminOverviewView
              inquiries={inquiries}
              activeFilter={activeFilter}
              onFilterChange={(f) => {
                setActiveFilter(f);
                setCurrentTab('inquiries');
              }}
              onSelectInquiry={handleSelectInquiry}
              onNavigateTab={setCurrentTab}
              user={currentUser}
            />
          )}

          {currentTab === 'inquiries' && (
            <div className="space-y-6">
              {/* Header Title & Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Inquiries
                </h2>
                <div className="text-sm text-slate-700 font-semibold flex items-center gap-2 self-start sm:self-auto bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Total Inquiries: {inquiries.length}</span>
                </div>
              </div>

              {/* Stats Summary Cards */}
              <AdminStats
                inquiries={inquiries}
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
              />

              {/* Inquiries Table */}
              <InquiryTable
                inquiries={filteredInquiries}
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
                onSelectInquiry={handleSelectInquiry}
                onStatusChange={handleStatusChange}
                onDeleteInquiry={handleDeleteInquiry}
              />
            </div>
          )}

          {currentTab === 'categories' && <AdminCategoriesView />}

          {currentTab === 'our_work' && <AdminOurWorkView />}

          {currentTab === 'tags' && <AdminTagsView />}

          {currentTab === 'testimonials' && <AdminTestimonialsView />}

          {currentTab === 'settings' && <AdminSettingsView />}
        </main>
      </div>

      {/* Inquiry Detail Drawer Modal */}
      <InquiryDetailModal
        inquiry={selectedInquiry}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onStatusUpdate={handleStatusChange}
        onNotesUpdate={handleNotesChange}
      />

      {/* Logout Confirmation Modal (Chota sa confirmation popup) */}
      {isLogoutModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setIsLogoutModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 flex flex-col items-center text-center relative animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Cross */}
            <button
              onClick={() => setIsLogoutModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Logout Icon with Red Accent */}
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4 ring-8 ring-rose-50/50">
              <LogOut className="w-6 h-6 stroke-[2.25]" />
            </div>

            {/* Title & Description */}
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Sign Out Confirmation
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 mb-4 leading-relaxed">
              Are you sure you want to log out of BrandBits admin portal?
            </p>

            {/* User Badge */}
            {currentUser && (
              <div className="w-full bg-slate-50 rounded-xl px-3 py-2 border border-slate-200/60 mb-5 flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-slate-700 truncate font-mono">
                  {currentUser.email || 'admin@brandbits.in'}
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-2.5 w-full">
              <button
                type="button"
                onClick={() => setIsLogoutModalOpen(false)}
                className="flex-1 px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold text-xs transition-colors cursor-pointer border border-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Yes, Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
