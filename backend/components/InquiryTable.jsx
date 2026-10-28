'use client';

import { useState } from 'react';
import {
  Phone,
  Mail,
  Building,
  Calendar,
  Eye,
  MessageSquare,
  ArrowUpDown,
  Filter,
  CheckCircle2,
  Trash2,
} from 'lucide-react';

const STATUS_CONFIG = {
  new: {
    label: 'New Inquiry',
    badge: 'bg-blue-50 text-blue-800 border-blue-200',
    dot: 'bg-blue-600',
  },
  contacted: {
    label: 'Contacted',
    badge: 'bg-sky-50 text-sky-800 border-sky-200',
    dot: 'bg-sky-500',
  },
  in_progress: {
    label: 'In Progress',
    badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dot: 'bg-indigo-500',
  },
  closed: {
    label: 'Closed / Won',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
  },
};

export default function InquiryTable({
  inquiries = [],
  activeFilter,
  onFilterChange,
  onSelectInquiry,
  onStatusChange,
  onDeleteInquiry,
}) {
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'oldest'

  // Sort inquiries
  const sorted = [...inquiries].sort((a, b) => {
    const timeA = new Date(a.timestamp).getTime();
    const timeB = new Date(b.timestamp).getTime();
    return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
  });

  const filterTabs = [
    { id: 'all', label: 'All Inquiries' },
    { id: 'new', label: 'New' },
    { id: 'contacted', label: 'Contacted' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'closed', label: 'Closed' },
  ];

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs">
      {/* Table Toolbar */}
      <div className="px-5 sm:px-7 py-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <span className="text-slate-500 text-sm font-semibold mr-1 hidden sm:inline-flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-blue-600" /> Filter:
          </span>
          {filterTabs.map((tab) => {
            const count =
              tab.id === 'all'
                ? inquiries.length
                : inquiries.filter((i) => i.status === tab.id).length;
            const isActive = activeFilter === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => onFilterChange(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? 'bg-blue-600 text-white font-bold shadow-xs'
                    : 'bg-white text-slate-700 hover:text-slate-950 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-mono font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <button
            onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold bg-white text-slate-700 hover:text-slate-950 border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer shadow-xs"
          >
            <ArrowUpDown className="w-4 h-4 text-blue-600" />
            <span>Sort: {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {sorted.length === 0 ? (
        <div className="py-16 px-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mx-auto mb-3">
            <MessageSquare className="w-8 h-8" />
          </div>
          <h4 className="text-base font-bold text-slate-800">No Inquiries Found</h4>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            {activeFilter !== 'all'
              ? `There are currently no inquiries in '${activeFilter}' status.`
              : 'No customer inquiries match your current search.'}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50/70 text-slate-500 uppercase text-xs font-bold tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-4 px-6">Client &amp; Company</th>
                  <th className="py-4 px-5">Contact Info</th>
                  <th className="py-4 px-5">Requirement / Message</th>
                  <th className="py-4 px-5">Date Received</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sorted.map((inq) => {
                  const statusConf = STATUS_CONFIG[inq.status] || STATUS_CONFIG.new;
                  const dateObj = new Date(inq.timestamp);
                  const isNew = inq.status === 'new';

                  // clean phone for WhatsApp
                  const cleanPhone = (inq.phone || '').replace(/[^\d]/g, '');

                  return (
                    <tr
                      key={inq.id}
                      onClick={() => onSelectInquiry(inq)}
                      className={`hover:bg-blue-50/30 transition-colors cursor-pointer group ${
                        isNew ? 'bg-blue-50/10' : ''
                      }`}
                    >
                      {/* 1. Client & Company */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl font-bold text-sm flex items-center justify-center shrink-0 border ${
                              isNew
                                ? 'bg-blue-50 text-blue-800 border-blue-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {(inq.name || 'C').charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors flex items-center gap-2">
                              <span>{inq.name}</span>
                              {isNew && (
                                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                              )}
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                              <Building className="w-3 h-3 text-slate-400" />
                              <span className="truncate">{inq.company || 'Direct Client'}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. Contact Details */}
                      <td className="py-4 px-5">
                        <div className="space-y-1">
                          {inq.phone && (
                            <a
                              href={`tel:${inq.phone}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-xs text-slate-800 font-semibold hover:text-blue-600 flex items-center gap-1.5"
                            >
                              <Phone className="w-3.5 h-3.5 text-slate-400" />
                              <span>{inq.phone}</span>
                            </a>
                          )}
                          {inq.email && (
                            <a
                              href={`mailto:${inq.email}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1.5 truncate max-w-[180px]"
                            >
                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                              <span className="truncate">{inq.email}</span>
                            </a>
                          )}
                        </div>
                      </td>

                      {/* 3. Message / Brief */}
                      <td className="py-4 px-5 max-w-xs">
                        <p className="text-sm text-slate-800 line-clamp-2 leading-relaxed">
                          {inq.message || 'No specific requirements mentioned.'}
                        </p>
                      </td>

                      {/* 4. Received Date */}
                      <td className="py-4 px-5 whitespace-nowrap text-xs text-slate-600">
                        <div className="font-semibold text-slate-900">
                          {dateObj.toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                        <div className="text-slate-400">
                          {dateObj.toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          })}
                        </div>
                      </td>

                      {/* 5. Status dropdown */}
                      <td className="py-4 px-5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={inq.status}
                          onChange={(e) => onStatusChange(inq.id, e.target.value)}
                          className={`text-xs font-bold px-3 py-1.5 rounded-xl border outline-none cursor-pointer transition-colors ${statusConf.badge}`}
                        >
                          <option value="new">New Inquiry</option>
                          <option value="contacted">Contacted</option>
                          <option value="in_progress">In Progress</option>
                          <option value="closed">Closed / Won</option>
                        </select>
                      </td>

                      {/* 6. Actions */}
                      <td className="py-4 px-6 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onSelectInquiry(inq)}
                            title="View Full Details"
                            className="p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-200 transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onDeleteInquiry(inq.id)}
                            title="Delete Inquiry"
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="md:hidden divide-y divide-slate-100">
            {sorted.map((inq) => {
              const statusConf = STATUS_CONFIG[inq.status] || STATUS_CONFIG.new;
              const dateObj = new Date(inq.timestamp);

              return (
                <div
                  key={inq.id}
                  onClick={() => onSelectInquiry(inq)}
                  className="p-4 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{inq.name}</h4>
                      <p className="text-xs text-slate-500">{inq.company || 'Direct Client'}</p>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${statusConf.badge}`}>
                      {statusConf.label}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 line-clamp-2 mb-3">
                    {inq.message || 'No message provided.'}
                  </p>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <span>
                      {dateObj.toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                    <span className="text-blue-600 font-bold flex items-center gap-1">
                      View Details &rarr;
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
