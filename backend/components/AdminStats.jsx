'use client';

import {
  Inbox,
  Sparkles,
  PhoneCall,
  CheckCircle2,
  ChevronRight,
  Globe,
  Users,
} from 'lucide-react';

export default function AdminStats({ inquiries = [], activeFilter, onFilterChange }) {
  const total = inquiries.length;
  const newCount = inquiries.filter((i) => i.status === 'new').length;
  const contactedCount = inquiries.filter((i) => i.status === 'contacted').length;
  const inProgressCount = inquiries.filter((i) => i.status === 'in_progress' || i.status === 'closed').length;

  const stats = [
    {
      id: 'active',
      label: 'ACTIVE EXHIBITIONS',
      value: 8,
      icon: Globe,
      iconBg: 'bg-emerald-50 text-emerald-500',
      desc: '8 stall builds on venue floor',
      pill: 'LIVE ON SITE',
      pillColor: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
    },
    {
      id: 'contacted',
      label: 'CONTACTED CLIENTS',
      value: contactedCount,
      icon: PhoneCall,
      iconBg: 'bg-sky-50 text-sky-500',
      desc: `${contactedCount} design discussions active`,
      pill: 'IN PROGRESS',
      pillColor: 'bg-sky-50 text-sky-600 border-sky-200/80',
    },
    {
      id: 'in_progress',
      label: 'CLOSED / DEALS',
      value: inProgressCount,
      icon: CheckCircle2,
      iconBg: 'bg-purple-50 text-purple-500',
      desc: 'Fabricated & successfully delivered',
      pill: 'CONVERTED',
      pillColor: 'bg-purple-50 text-purple-600 border-purple-200/80',
    },
    {
      id: 'all',
      label: 'TOTAL INQUIRIES',
      value: total,
      icon: Users,
      iconBg: 'bg-blue-50 text-blue-600',
      desc: `${newCount} new leads pending review`,
      pill: newCount > 0 ? `${newCount} NEW` : 'ALL LEADS',
      pillColor: 'bg-blue-50 text-blue-600 border-blue-200/80',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const isActive = activeFilter === stat.id;

        return (
          <button
            key={stat.id}
            onClick={() => onFilterChange(stat.id)}
            className={`text-left p-5 rounded-2xl bg-white border transition-all duration-200 cursor-pointer active:scale-[0.98] flex flex-col justify-between ${
              isActive
                ? 'border-blue-500 bg-blue-50/20 shadow-sm shadow-blue-500/10'
                : 'border-slate-200/80 hover:border-blue-300 hover:shadow-md hover:-translate-y-1'
            }`}
          >
            {/* Top Row: Uppercase Label & Soft Rounded Icon Badge */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {stat.label}
              </span>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${stat.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            {/* Middle: Big Clean Number */}
            <div className="my-3">
              <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {stat.value}
              </span>
            </div>

            {/* Bottom Row: Short Status & Pill with Arrow */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="truncate pr-2">{stat.desc}</span>
              <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-md border shrink-0 ${stat.pillColor}`}>
                <span>{stat.pill}</span>
                <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
