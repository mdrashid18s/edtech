'use client';

import {
  LayoutDashboard,
  Inbox,
  FolderTree,
  Briefcase,
  Tag as TagIcon,
  Settings,
  LogOut,
  ExternalLink,
  ChevronRight,
  MessageSquareQuote,
  X,
} from 'lucide-react';
import { asset } from '@/lib/asset';

export default function AdminSidebar({
  currentTab,
  onTabChange,
  unreadCount = 0,
  user,
  onLogout,
  isOpen = false,
  onClose,
}) {
  const navItems = [
    {
      id: 'overview',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'inquiries',
      label: 'Inquiries',
      icon: Inbox,
      badge: unreadCount > 0 ? unreadCount : null,
    },
    {
      id: 'categories',
      label: 'Categories',
      icon: FolderTree,
    },
    {
      id: 'our_work',
      label: 'Our Work',
      icon: Briefcase,
    },
    {
      id: 'tags',
      label: 'Tags & Mappings',
      icon: TagIcon,
    },
    {
      id: 'testimonials',
      label: 'Testimonials',
      icon: MessageSquareQuote,
    },
    {
      id: 'settings',
      label: 'Settings & FAQs',
      icon: Settings,
    },
  ];

  const content = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80 w-64 select-none">
      {/* Top Brand Identity */}
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
        <a href="/admin" className="flex items-center">
          <img
            src={asset('/assets/theme/Brandbits_logo.png')}
            alt="BrandBits"
            className="h-9 w-auto object-contain"
          />
        </a>
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-2 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                if (onClose) onClose();
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-between group cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white font-bold shadow-sm shadow-blue-600/20'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100/80'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-5 h-5 shrink-0 transition-colors ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge ? (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold shrink-0 ${
                    isActive
                      ? 'bg-white text-blue-700'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {item.badge}
                </span>
              ) : (
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    isActive
                      ? 'text-white translate-x-0.5'
                      : 'text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5'
                  }`}
                />
              )}
            </button>
          );
        })}

        {/* Quick Link to Main Website */}
        <div className="pt-4 px-1">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-slate-400" />
              <span>Public Website</span>
            </div>
            <span className="text-xs text-slate-400 font-medium">Live</span>
          </a>
        </div>
      </div>

      {/* Admin User Profile Bottom Bar */}
      <div className="p-4 border-t border-slate-200/80 bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-xs">
            {user?.avatar || 'RS'}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 truncate">
              {user?.name || 'Mohammad Rashid'}
            </div>
          </div>
        </div>

        <button
          onClick={onLogout}
          title="Sign Out"
          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block shrink-0 sticky top-0 h-screen">{content}</aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={onClose} />
          <div className="relative z-10">{content}</div>
        </div>
      )}
    </>
  );
}
