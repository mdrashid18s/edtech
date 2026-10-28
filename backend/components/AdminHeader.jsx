'use client';

import {
  Search,
  LogOut,
  Menu,
} from 'lucide-react';

export default function AdminHeader({
  searchQuery,
  onSearchChange,
  onLogout,
  onOpenMobileSidebar,
  currentTab,
}) {
  const getTabTitle = () => {
    switch (currentTab) {
      case 'overview':
        return 'Dashboard';
      case 'inquiries':
        return 'Inquiries';
      case 'categories':
        return 'Categories';
      case 'our_work':
        return 'Our Work Showcase';
      case 'tags':
        return 'Tags & Capability Mappings';
      case 'testimonials':
        return 'Testimonials';
      case 'settings':
        return 'Settings & FAQs';
      default:
        return 'Dashboard';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3.5 transition-colors">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        {/* Left: Mobile Toggle & Tab Breadcrumb */}
        <div className="flex items-center gap-3">
          {onOpenMobileSidebar && (
            <button
              onClick={onOpenMobileSidebar}
              className="md:hidden p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
              {getTabTitle()}
            </h1>
          </div>
        </div>

        {/* Center: Search Bar */}
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search inquiries by name, company, email..."
            className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-xl pl-10 pr-8 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-sm px-1"
            >
              &times;
            </button>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto">
          {/* Logout button */}
          <button
            onClick={onLogout}
            title="Sign Out"
            className="p-2.5 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
