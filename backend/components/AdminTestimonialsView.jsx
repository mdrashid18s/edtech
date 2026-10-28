'use client';

import { useState, useEffect } from 'react';
import {
  Star,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  Search,
  MessageSquareQuote,
} from 'lucide-react';
import { adminInquiryService } from '../services/AdminInquiryService';

export default function AdminTestimonialsView() {
  const [testimonials, setTestimonials] = useState([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Form State
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [quote, setQuote] = useState('');
  const [rating, setRating] = useState(5);
  const [isActive, setIsActive] = useState(true);

  const loadTestimonials = () => {
    const list = adminInquiryService.getTestimonials();
    setTestimonials(list);
  };

  useEffect(() => {
    loadTestimonials();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setAuthor('');
    setRole('');
    setCompany('');
    setQuote('');
    setRating(5);
    setIsActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setAuthor(item.author || '');
    setRole(item.role || '');
    setCompany(item.company || '');
    setQuote(item.quote || '');
    setRating(item.rating || 5);
    setIsActive(item.isActive !== false);
    setIsModalOpen(true);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to delete the testimonial from "${name}"?`)) {
      const updated = adminInquiryService.deleteTestimonial(id);
      setTestimonials(updated);
      showToast('Testimonial deleted successfully');
    }
  };

  const handleToggleActive = (id, currentVal) => {
    const updated = adminInquiryService.updateTestimonial(id, { isActive: !currentVal });
    setTestimonials(updated);
    showToast(`Testimonial is now ${!currentVal ? 'visible' : 'hidden'}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!author.trim() || !quote.trim()) {
      alert('Please enter both client name and testimonial text.');
      return;
    }

    if (editingItem) {
      const updated = adminInquiryService.updateTestimonial(editingItem.id, {
        author: author.trim(),
        role: role.trim(),
        company: company.trim() || author.trim(),
        quote: quote.trim(),
        rating,
        isActive,
      });
      setTestimonials(updated);
      showToast('Testimonial updated successfully');
    } else {
      adminInquiryService.addTestimonial({
        author: author.trim(),
        role: role.trim(),
        company: company.trim() || author.trim(),
        quote: quote.trim(),
        rating,
        isActive,
      });
      loadTestimonials();
      showToast('New testimonial added successfully');
    }

    setIsModalOpen(false);
  };

  const filtered = testimonials.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.author?.toLowerCase().includes(q) ||
      t.company?.toLowerCase().includes(q) ||
      t.role?.toLowerCase().includes(q) ||
      t.quote?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Testimonials
        </h2>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Testimonial</span>
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {toastMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Search Bar & Summary Stats */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client name, company or text..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 outline-none"
          />
        </div>

        <div className="flex items-center gap-4 text-sm text-slate-600 font-medium">
          <span>Total: <strong className="text-slate-900 font-bold">{testimonials.length}</strong></span>
          <span>•</span>
          <span>Active: <strong className="text-blue-700 font-bold">{testimonials.filter(t => t.isActive).length}</strong></span>
        </div>
      </div>

      {/* Testimonials List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center">
          <MessageSquareQuote className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Testimonials Found</h3>
          <p className="text-sm text-slate-500 mt-1">
            {search ? 'No reviews match your search keyword.' : 'Click "Add Testimonial" to create your first client review.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`bg-white border rounded-2xl p-6 shadow-xs flex flex-col justify-between transition-all ${
                item.isActive ? 'border-slate-200/80 hover:border-blue-300 hover:shadow-md' : 'border-slate-200 opacity-60 bg-slate-50/50'
              }`}
            >
              <div>
                {/* Top Row: Client Info, Rating, Status */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h4 className="text-base font-bold text-slate-900">{item.author}</h4>
                    <p className="text-xs text-slate-500">
                      {item.role} {item.company && item.company !== item.author ? `• ${item.company}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      onClick={() => handleToggleActive(item.id, item.isActive)}
                      className={`text-xs px-2.5 py-1 rounded-full font-bold cursor-pointer transition-colors ${
                        item.isActive
                          ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                          : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                      }`}
                      title="Click to toggle visibility"
                    >
                      {item.isActive ? 'Visible' : 'Hidden'}
                    </span>
                  </div>
                </div>

                {/* Star Rating */}
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-4 h-4 ${
                        idx < (item.rating || 5)
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-slate-200 text-slate-200'
                      }`}
                    />
                  ))}
                  <span className="text-xs font-semibold text-slate-600 ml-1.5">
                    {item.rating || 5}.0
                  </span>
                </div>

                {/* Review Quote */}
                <p className="text-sm text-slate-700 leading-relaxed italic bg-slate-50/70 p-4 rounded-xl border border-slate-100">
                  "{item.quote}"
                </p>
              </div>

              {/* Bottom Actions */}
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>{item.date ? `Added: ${item.date}` : 'Verified Client'}</span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="p-2 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-blue-50 transition-colors flex items-center gap-1 font-semibold cursor-pointer"
                    title="Edit"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => handleDelete(item.id, item.author)}
                    className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-1 font-semibold cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Testimonial Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/40 backdrop-blur-xs overflow-y-auto no-scrollbar">
          <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden m-auto flex flex-col gap-3">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {editingItem ? 'Edit Testimonial' : 'Add New Testimonial'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Left Column: Author, Role, Company, Rating, Active */}
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Client / Brand Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="e.g. Azelis India or Rahul Verma"
                      className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-blue-500 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Role / Designation
                      </label>
                      <input
                        type="text"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        placeholder="e.g. Marketing Head"
                        className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-blue-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="e.g. Azelis India"
                        className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-0.5">
                        Rating ({rating} Stars)
                      </label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((starNum) => (
                          <button
                            key={starNum}
                            type="button"
                            onClick={() => setRating(starNum)}
                            className="p-0.5 cursor-pointer hover:scale-110 transition-transform"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                starNum <= rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-slate-200 text-slate-200'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="checkbox"
                        id="isActiveCheck"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                      />
                      <label htmlFor="isActiveCheck" className="text-xs font-semibold text-slate-700 cursor-pointer">
                        Public on website
                      </label>
                    </div>
                  </div>
                </div>

                {/* Right Column: Quote Textarea */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Testimonial / Feedback Quote *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    placeholder="Enter the client feedback or review message here..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-blue-500 outline-none resize-none leading-relaxed"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  {editingItem ? 'Save Changes' : 'Add Testimonial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
