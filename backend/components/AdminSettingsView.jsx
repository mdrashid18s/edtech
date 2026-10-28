'use client';

import { useState, useEffect } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  KeyRound,
  Shield,
  Save,
  CheckCircle2,
  Lock,
  Building,
  HelpCircle,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  adminInquiryService,
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PIN,
} from '../services/AdminInquiryService';

export default function AdminSettingsView() {
  const [activeTab, setActiveTab] = useState('contact'); // 'contact' | 'faqs'
  const [phone1, setPhone1] = useState('+91 88982 03628');
  const [phone2, setPhone2] = useState('+91 97716 48972');
  const [email, setEmail] = useState('info.brandbit@gmail.com');
  const [address, setAddress] = useState(
    '5, 4th floor, 9, Kalindi Kunj Road, Shaheen bagh, H block, pocket N, Okhla, New Delhi - 110025'
  );
  const [pin, setPin] = useState(DEFAULT_ADMIN_PIN);
  const [showPin, setShowPin] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // FAQs State
  const [faqs, setFaqs] = useState([]);
  const [faqSearch, setFaqSearch] = useState('');
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [faqCategory, setFaqCategory] = useState('General');
  const [faqActive, setFaqActive] = useState(true);

  // Load initial settings and FAQs
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedContact = localStorage.getItem('bb_admin_contact_settings');
        if (savedContact) {
          const parsed = JSON.parse(savedContact);
          if (parsed.phone1) setPhone1(parsed.phone1);
          if (parsed.phone2) setPhone2(parsed.phone2);
          if (parsed.email) setEmail(parsed.email);
          if (parsed.address) setAddress(parsed.address);
          if (parsed.pin) setPin(parsed.pin);
        }
      } catch {
        // fallback
      }
    }
    loadFaqs();
  }, []);

  const loadFaqs = () => {
    const list = adminInquiryService.getFaqs();
    setFaqs(list);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleSaveContact = (e) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(
          'bb_admin_contact_settings',
          JSON.stringify({ phone1, phone2, email, address, pin })
        );
      } catch {
        // ignore
      }
    }
    setSaved(true);
    showToast('Settings saved successfully!');
    setTimeout(() => setSaved(false), 3000);
  };

  // FAQ Handlers
  const handleOpenAddFaq = () => {
    setEditingFaq(null);
    setFaqQuestion('');
    setFaqAnswer('');
    setFaqCategory('General');
    setFaqActive(true);
    setIsFaqModalOpen(true);
  };

  const handleOpenEditFaq = (item) => {
    setEditingFaq(item);
    setFaqQuestion(item.question || '');
    setFaqAnswer(item.answer || '');
    setFaqCategory(item.category || 'General');
    setFaqActive(item.isActive !== false);
    setIsFaqModalOpen(true);
  };

  const handleDeleteFaq = (id, qTitle) => {
    if (window.confirm(`Are you sure you want to delete this question?\n"${qTitle}"`)) {
      const updated = adminInquiryService.deleteFaq(id);
      setFaqs(updated);
      showToast('FAQ deleted successfully');
    }
  };

  const handleToggleFaqActive = (id, currentVal) => {
    const updated = adminInquiryService.updateFaq(id, { isActive: !currentVal });
    setFaqs(updated);
    showToast(`FAQ is now ${!currentVal ? 'active' : 'hidden'}`);
  };

  const handleFaqSubmit = (e) => {
    e.preventDefault();
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      alert('Please fill both Question and Answer.');
      return;
    }

    if (editingFaq) {
      const updated = adminInquiryService.updateFaq(editingFaq.id, {
        question: faqQuestion.trim(),
        answer: faqAnswer.trim(),
        category: faqCategory.trim() || 'General',
        isActive: faqActive,
      });
      setFaqs(updated);
      showToast('FAQ updated successfully');
    } else {
      adminInquiryService.addFaq({
        question: faqQuestion.trim(),
        answer: faqAnswer.trim(),
        category: faqCategory.trim() || 'General',
        isActive: faqActive,
      });
      loadFaqs();
      showToast('New FAQ added successfully');
    }

    setIsFaqModalOpen(false);
  };

  const filteredFaqs = faqs.filter((f) => {
    if (!faqSearch.trim()) return true;
    const q = faqSearch.toLowerCase();
    return (
      f.question?.toLowerCase().includes(q) ||
      f.answer?.toLowerCase().includes(q) ||
      f.category?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Settings &amp; FAQs
        </h2>
      </div>

      {/* Success Notification */}
      {toastMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('contact')}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'contact'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Contact Details &amp; PIN</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('faqs')}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'faqs'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Manage FAQs</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-mono ${activeTab === 'faqs' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {faqs.length}
          </span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: CONTACT DETAILS & PIN                                          */}
      {/* ===================================================================== */}
      {activeTab === 'contact' && (
        <form onSubmit={handleSaveContact} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Contact Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Building className="w-5 h-5 text-blue-600" />
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Contact Information
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Phone Number 1
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={phone1}
                      onChange={(e) => setPhone1(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Phone Number 2
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={phone2}
                      onChange={(e) => setPhone2(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Official Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Office Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                  <textarea
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 outline-none resize-none leading-relaxed"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right 1 Column: Security PIN */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <KeyRound className="w-5 h-5 text-blue-600" />
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Security PIN
                </h3>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Admin Login PIN
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPin ? 'text' : 'password'}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-900 font-mono font-bold outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2.5 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>Role:</span>
                  <strong className="text-slate-900 font-bold">Admin</strong>
                </div>
                <div className="flex justify-between">
                  <span>Email:</span>
                  <span className="font-mono text-slate-700">{DEFAULT_ADMIN_EMAIL}</span>
                </div>
                <div className="flex justify-between">
                  <span>Security:</span>
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Protected
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Contact &amp; PIN</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: MANAGE FAQS                                                    */}
      {/* ===================================================================== */}
      {activeTab === 'faqs' && (
        <div className="space-y-5">
          {/* Action Row */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                placeholder="Search questions or answers..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 font-medium">
                Total Questions: <strong className="text-slate-900">{faqs.length}</strong>
              </span>
              <button
                type="button"
                onClick={handleOpenAddFaq}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Question</span>
              </button>
            </div>
          </div>

          {/* FAQs List */}
          {filteredFaqs.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center">
              <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No Questions Found</h3>
              <p className="text-sm text-slate-500 mt-1">
                {faqSearch ? 'No questions match your search.' : 'Click "Add Question" to create your first FAQ.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFaqs.map((faq, index) => (
                <div
                  key={faq.id}
                  className={`bg-white border rounded-2xl p-5 shadow-xs transition-all ${
                    faq.isActive ? 'border-slate-200/80 hover:border-blue-300' : 'border-slate-200 opacity-60 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                          Q{index + 1}
                        </span>
                        {faq.category && (
                          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {faq.category}
                          </span>
                        )}
                        <span
                          onClick={() => handleToggleFaqActive(faq.id, faq.isActive)}
                          className={`text-xs px-2 py-0.5 rounded-full font-bold cursor-pointer transition-colors ${
                            faq.isActive
                              ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                              : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                          }`}
                          title="Click to toggle active status"
                        >
                          {faq.isActive ? 'Active' : 'Hidden'}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-slate-900">
                        {faq.question}
                      </h4>

                      <p className="text-sm text-slate-700 leading-relaxed bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
                        {faq.answer}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEditFaq(faq)}
                        className="p-2 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-blue-50 transition-colors flex items-center gap-1 font-semibold text-xs cursor-pointer"
                        title="Edit Question"
                      >
                        <Pencil className="w-4 h-4" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteFaq(faq.id, faq.question)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-1 font-semibold text-xs cursor-pointer"
                        title="Delete Question"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add / Edit FAQ Modal */}
          {isFaqModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/40 backdrop-blur-xs overflow-y-auto no-scrollbar">
              <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden m-auto flex flex-col gap-3">
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    {editingFaq ? 'Edit FAQ' : 'Add New FAQ'}
                  </h3>
                  <button
                    onClick={() => setIsFaqModalOpen(false)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleFaqSubmit} className="p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Left Column: Question, Category, Active */}
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Question *
                        </label>
                        <input
                          type="text"
                          required
                          value={faqQuestion}
                          onChange={(e) => setFaqQuestion(e.target.value)}
                          placeholder="e.g. How early should we book BrandBits?"
                          className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-blue-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Category Tag
                        </label>
                        <input
                          type="text"
                          value={faqCategory}
                          onChange={(e) => setFaqCategory(e.target.value)}
                          placeholder="e.g. Planning, Fabrication, Pricing"
                          className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-blue-500 outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="checkbox"
                          id="faqActiveCheck"
                          checked={faqActive}
                          onChange={(e) => setFaqActive(e.target.checked)}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                        />
                        <label htmlFor="faqActiveCheck" className="text-xs font-semibold text-slate-700 cursor-pointer">
                          Show this question on website
                        </label>
                      </div>
                    </div>

                    {/* Right Column: Answer Textarea */}
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Answer *
                      </label>
                      <textarea
                        rows={5}
                        required
                        value={faqAnswer}
                        onChange={(e) => setFaqAnswer(e.target.value)}
                        placeholder="Write a clear and helpful answer for your clients..."
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-blue-500 outline-none resize-none leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsFaqModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                    >
                      {editingFaq ? 'Save Changes' : 'Add Question'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
