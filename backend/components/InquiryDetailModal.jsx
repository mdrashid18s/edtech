'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Phone,
  Mail,
  Building,
  Copy,
  Check,
  Send,
  Save,
  Globe,
} from 'lucide-react';

export default function InquiryDetailModal({
  inquiry,
  isOpen,
  onClose,
  onStatusUpdate,
  onNotesUpdate,
}) {
  const [copied, setCopied] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(inquiry?.status || 'new');
  const [notes, setNotes] = useState(inquiry?.notes || '');
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  useEffect(() => {
    if (inquiry) {
      setCurrentStatus(inquiry.status || 'new');
      setNotes(inquiry.notes || '');
      setNotesSaved(false);
    }
  }, [inquiry]);

  if (!isOpen || !inquiry) return null;

  const handleCopyAll = () => {
    const text = `BrandBits Customer Inquiry:
Name: ${inquiry.name}
Company: ${inquiry.company || 'Not provided'}
Phone: ${inquiry.phone || 'Not provided'}
Email: ${inquiry.email || 'Not provided'}
Date: ${new Date(inquiry.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
Message: ${inquiry.message || 'None'}
Notes: ${notes || inquiry.notes || 'None'}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStatusChange = async (newStatus) => {
    setCurrentStatus(newStatus);
    await onStatusUpdate(inquiry.id, newStatus);
  };

  const handleSaveNotes = async () => {
    setIsSavingNotes(true);
    await onNotesUpdate(inquiry.id, notes);
    setIsSavingNotes(false);
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2500);
  };

  // Clean phone for WhatsApp link
  const cleanPhone = (inquiry.phone || '').replace(/[^\d]/g, '');
  const waUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hello ${inquiry.name}, thank you for contacting BrandBits regarding your exhibition requirement.`)}`
    : null;

  const formattedDate = new Date(inquiry.timestamp).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });

  const statuses = [
    { id: 'new', label: 'New Inquiry', active: 'bg-blue-600 text-white font-bold shadow-xs' },
    { id: 'contacted', label: 'Contacted', active: 'bg-sky-500 text-white font-bold shadow-xs' },
    { id: 'in_progress', label: 'In Progress', active: 'bg-indigo-600 text-white font-bold shadow-xs' },
    { id: 'closed', label: 'Closed / Won', active: 'bg-emerald-600 text-white font-bold shadow-xs' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/40 backdrop-blur-sm overflow-y-auto no-scrollbar">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 15 }}
        className="w-full max-w-4xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col m-auto"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 font-extrabold flex items-center justify-center text-sm">
              {(inquiry.name || 'C').charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  {inquiry.name}
                </h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  #{inquiry.id.slice(-6)}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {inquiry.company || 'Direct Client'} &bull; {formattedDate}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyAll}
              title="Copy details"
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition-colors cursor-pointer text-xs flex items-center gap-1 font-semibold"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body - 2-Column Balanced Grid */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left Column: Status, Quick Actions & Contact Details */}
          <div className="space-y-3.5">
            {/* Status Buttons */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Update Status
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {statuses.map((s) => {
                  const isActive = currentStatus === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => handleStatusChange(s.id)}
                      className={`py-1.5 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border text-center ${
                        isActive
                          ? s.active + ' border-transparent'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contact Details Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Phone
                </span>
                <div className="text-xs font-bold text-slate-900 mt-0.5 flex items-center gap-1.5 truncate">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{inquiry.phone || 'Not provided'}</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Email
                </span>
                <div className="text-xs font-medium text-slate-900 mt-0.5 flex items-center gap-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{inquiry.email || 'Not provided'}</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Company
                </span>
                <div className="text-xs font-bold text-slate-900 mt-0.5 flex items-center gap-1.5 truncate">
                  <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{inquiry.company || 'Direct Client'}</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Source
                </span>
                <div className="text-xs text-slate-700 mt-0.5 flex items-center gap-1.5 truncate">
                  <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{inquiry.ip || 'Contact Form'}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-2">
              {inquiry.phone && (
                <a
                  href={`tel:${inquiry.phone}`}
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-800 text-xs font-semibold shadow-2xs transition-all"
                >
                  <Phone className="w-3.5 h-3.5 text-blue-600" />
                  <span>Call</span>
                </a>
              )}

              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 text-xs font-bold shadow-2xs transition-all"
                >
                  <Send className="w-3.5 h-3.5 text-emerald-600" />
                  <span>WhatsApp</span>
                </a>
              )}

              {inquiry.email && (
                <a
                  href={`mailto:${inquiry.email}?subject=BrandBits%20Exhibition%20Proposal`}
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-white border border-slate-200 hover:border-sky-400 hover:bg-sky-50 text-slate-800 text-xs font-semibold shadow-2xs transition-all"
                >
                  <Mail className="w-3.5 h-3.5 text-sky-600" />
                  <span>Email</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Customer Message & Internal Notes */}
          <div className="space-y-3 flex flex-col justify-between">
            {/* Full Message / Requirement */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Customer Message
              </label>
              <div className="p-3 rounded-2xl bg-slate-50/90 border border-slate-200 text-xs text-slate-800 leading-relaxed font-sans shadow-2xs whitespace-pre-wrap max-h-28 overflow-y-auto no-scrollbar">
                {inquiry.message || 'No written message provided.'}
              </div>
            </div>

            {/* Private Internal Notes */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Internal Notes
                </label>
                {notesSaved && (
                  <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Saved!
                  </span>
                )}
              </div>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Follow-up notes (pricing, design status, floor plan)..."
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl p-2.5 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all resize-none leading-relaxed"
              />
              <div className="mt-1.5 flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={isSavingNotes}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingNotes ? 'Saving...' : 'Save Notes'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
