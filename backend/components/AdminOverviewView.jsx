'use client';

import {
  Award,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  Users,
} from 'lucide-react';
import AdminStats from './AdminStats';

export default function AdminOverviewView({
  inquiries = [],
  activeFilter,
  onFilterChange,
  onSelectInquiry,
  onNavigateTab,
  user,
}) {
  const recentLeads = inquiries.slice(0, 5);

  // Extract full name from email or user profile
  const displayName = (() => {
    if (user?.name && user.name !== 'Admin' && user.name !== 'super_admin') {
      return user.name;
    }
    if (user?.email) {
      const prefix = user.email.split('@')[0];
      if (prefix.toLowerCase().includes('rashid') || prefix.toLowerCase().includes('saikh')) {
        return 'Mohammad Rashid Shaikh';
      }
      const cleaned = prefix.replace(/[0-9]/g, '');
      const parts = cleaned.split(/[._-]/).filter(Boolean);
      if (parts.length > 0) {
        return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
      }
    }
    return 'Mohammad Rashid Shaikh';
  })();

  const categories = [
    { name: 'Custom Exhibition Stands', count: 18, share: '42%', color: 'bg-blue-600' },
    { name: 'Mezzanine & Double Decker Booths', count: 9, share: '21%', color: 'bg-sky-500' },
    { name: 'Brand Activations & Mall Kiosks', count: 10, share: '24%', color: 'bg-emerald-500' },
    { name: 'Corporate Event Setups', count: 6, share: '13%', color: 'bg-indigo-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome Message Card - exactly matching the reference layout */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden">
        {/* Subtle soft ambient light glow in top right */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-100/40 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center flex-wrap gap-2">
            <span>Welcome back,</span>
            <span className="text-blue-900 font-extrabold">{displayName}</span>
            <span className="inline-block select-none">👋</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1.5 max-w-xl">
            Your live operational overview for exhibition stall inquiries, client briefs &amp; ongoing builds.
          </p>
        </div>

        {/* Action Buttons on the Right */}
        <div className="flex flex-wrap items-center gap-2.5 relative z-10 self-start md:self-auto">
          <button
            onClick={() => onNavigateTab('inquiries')}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span>View All Inquiries</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 Stat Cards in clean reference styling */}
      <AdminStats
        inquiries={inquiries}
        activeFilter={activeFilter}
        onFilterChange={onFilterChange}
      />

      {/* Inquiries Breakdown & Recent Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Inquiries by Category */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Inquiries by Stall Category
              </h3>
              <button
                onClick={() => onNavigateTab('categories')}
                className="text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg border border-blue-200 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Manage Categories</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4 pt-1">
              {categories.map((cat) => (
                <div key={cat.name}>
                  <div className="flex justify-between text-sm font-semibold text-slate-700 mb-1.5">
                    <span>{cat.name}</span>
                    <span className="text-slate-500 font-mono text-xs sm:text-sm">
                      {cat.count} requests ({cat.share})
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${cat.color} rounded-full transition-all duration-500`}
                      style={{ width: cat.share }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Metrics Footer */}
            <div className="mt-7 pt-5 border-t border-slate-100 grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  Avg. Response Time
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">
                  38 Mins
                </div>
              </div>
              <div className="border-x border-slate-100">
                <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  Confirmed Deals
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-blue-700 mt-1">
                  74%
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  Total Area Built
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">
                  18,400+ Sq.Ft.
                </div>
              </div>
            </div>
          </div>

          {/* Workshop & Safety Info Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  15,000+ Sq. Ft. Fabrication Workshop
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Delhi NCR facility with CNC routing, metal trusses, and in-house stall building.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Safety &amp; Fire Certified
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Engineered load calculations, fire-retardant paint, and venue approvals.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Recent Inquiries Stream */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Recent Inquiries
              </h3>
              <button
                onClick={() => onNavigateTab('inquiries')}
                className="text-sm font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                View All &rarr;
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {recentLeads.map((inq) => {
                return (
                  <div
                    key={inq.id}
                    onClick={() => onSelectInquiry(inq)}
                    className="py-3.5 hover:bg-slate-50 rounded-xl px-2.5 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {(inq.name || 'C').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-sm font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                            {inq.name}
                          </h5>
                          <p className="text-xs text-slate-500 truncate">{inq.company || 'Direct Client'}</p>
                        </div>
                      </div>

                      <span
                        className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${
                          inq.status === 'new'
                            ? 'bg-blue-100 text-blue-800'
                            : inq.status === 'contacted'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {inq.status === 'new' ? 'New' : inq.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-1.5 pl-10">
                      {inq.message || 'No description provided.'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <button
              onClick={() => onNavigateTab('inquiries')}
              className="w-full py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors text-center block cursor-pointer"
            >
              Open Inquiries Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
