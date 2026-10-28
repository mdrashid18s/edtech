'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Briefcase,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  Search,
  Eye,
  EyeOff,
  UploadCloud,
  FolderTree,
  Filter,
} from 'lucide-react';
import { adminInquiryService } from '../services/AdminInquiryService';
import { asset } from '@/lib/asset';

export default function AdminOurWorkView() {
  const [ourWorks, setOurWorks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'inactive'
  const [toastMessage, setToastMessage] = useState('');

  // Modal State
  const [isWorkModalOpen, setIsWorkModalOpen] = useState(false);
  const [editingWork, setEditingWork] = useState(null);
  const [workTitle, setWorkTitle] = useState('');
  const [workCategoryId, setWorkCategoryId] = useState(1);
  const [workImagePath, setWorkImagePath] = useState('/assets/theme/1.jpeg');
  const [workFileName, setWorkFileName] = useState('');
  const [isWorkDragging, setIsWorkDragging] = useState(false);
  const workFileInputRef = useRef(null);
  const [workActive, setWorkActive] = useState(true);

  const loadData = () => {
    setOurWorks(adminInquiryService.getOurWorks());
    setCategories(adminInquiryService.getCategories());
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Drag & drop file upload
  const handleWorkFileChange = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WEBP, SVG, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setWorkImagePath(e.target.result);
      setWorkFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  // Open Add Modal
  const handleOpenAddWork = () => {
    setEditingWork(null);
    setWorkTitle('');
    setWorkCategoryId(categories[0]?.id || 1);
    setWorkImagePath('/assets/theme/1.jpeg');
    setWorkFileName('');
    setWorkActive(true);
    setIsWorkModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditWork = (work) => {
    setEditingWork(work);
    setWorkTitle(work.title || '');
    setWorkCategoryId(work.category_id || 1);
    setWorkImagePath(work.image_path || '/assets/theme/1.jpeg');
    setWorkFileName('');
    setWorkActive(Boolean(work.active));
    setIsWorkModalOpen(true);
  };

  // Save (Create or Update)
  const handleSaveWork = (e) => {
    e.preventDefault();
    if (!workTitle.trim()) {
      alert('Please enter a project title');
      return;
    }

    if (editingWork) {
      adminInquiryService.updateOurWork(editingWork.id, {
        title: workTitle,
        category_id: workCategoryId,
        image_path: workImagePath,
        active: workActive ? 1 : 0,
      });
      showToast(`Work project "${workTitle}" updated successfully!`);
    } else {
      adminInquiryService.addOurWork({
        title: workTitle,
        category_id: workCategoryId,
        image_path: workImagePath,
        active: workActive ? 1 : 0,
      });
      showToast(`New work project "${workTitle}" added!`);
    }

    setIsWorkModalOpen(false);
    loadData();
  };

  // Delete
  const handleDeleteWork = (work) => {
    if (window.confirm(`Delete project "${work.title}"?`)) {
      adminInquiryService.deleteOurWork(work.id);
      showToast(`Work project "${work.title}" deleted.`);
      loadData();
    }
  };

  // Toggle Status
  const handleToggleWorkActive = (work) => {
    adminInquiryService.toggleOurWorkStatus(work.id);
    loadData();
    const nextStatus = work.active ? 'hidden' : 'made visible';
    showToast(`Work "${work.title}" ${nextStatus}.`);
  };

  // Filtered Works
  const filteredWorks = useMemo(() => {
    return ourWorks.filter((work) => {
      // 1. Category Filter
      if (categoryFilter !== 'all' && String(work.category_id) !== String(categoryFilter)) {
        return false;
      }

      // 2. Status Filter
      if (statusFilter === 'active' && !work.active) return false;
      if (statusFilter === 'inactive' && work.active) return false;

      // 3. Search Query
      if (search.trim()) {
        const q = search.toLowerCase();
        const cat = categories.find((c) => String(c.id) === String(work.category_id));
        const matchTitle = work.title?.toLowerCase().includes(q);
        const matchCat = cat?.name?.toLowerCase().includes(q);
        return matchTitle || matchCat;
      }

      return true;
    });
  }, [ourWorks, categories, categoryFilter, statusFilter, search]);

  const activeWorksCount = ourWorks.filter((w) => w.active).length;
  const inactiveWorksCount = ourWorks.length - activeWorksCount;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Header Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-amber-100/40 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
            <Briefcase className="w-4 h-4" />
            <span>Database Table: `our_work` • foreign key: `category_id`</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Our Work Showcase Manager
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-xl">
            Curate and manage live portfolio showcase projects displayed across the website with instant category linking and live preview.
          </p>
        </div>

        {/* Action Button */}
        <div className="relative z-10 self-start md:self-auto">
          <button
            onClick={handleOpenAddWork}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Work Project</span>
          </button>
        </div>
      </div>

      {/* 4 Metrics Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Projects</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-0.5">{ourWorks.length}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Showcase</span>
            <div className="text-2xl font-extrabold text-emerald-600 mt-0.5">{activeWorksCount}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Draft / Hidden</span>
            <div className="text-2xl font-extrabold text-slate-500 mt-0.5">{inactiveWorksCount}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <EyeOff className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Categories Covered</span>
            <div className="text-2xl font-extrabold text-blue-600 mt-0.5">
              {new Set(ourWorks.map((w) => w.category_id)).size}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <FolderTree className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search projects by title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Dropdown Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 hidden sm:inline" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Toggle Pills */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {['all', 'active', 'inactive'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-xs font-bold rounded-lg capitalize transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Projects Showcase Grid */}
      {filteredWorks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredWorks.map((work) => {
            const cat = categories.find((c) => String(c.id) === String(work.category_id));

            return (
              <div
                key={work.id}
                className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between group"
              >
                <div>
                  {/* Thumbnail with Overlay Badges */}
                  <div className="relative h-44 bg-slate-100 overflow-hidden">
                    <img
                      src={asset(work.image_path || '/assets/theme/1.jpeg')}
                      alt={work.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                    <div className="absolute top-2.5 left-2.5">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-black/60 text-white font-bold backdrop-blur-xs">
                        #{work.id}
                      </span>
                    </div>

                    <div className="absolute top-2.5 right-2.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs flex items-center gap-1 ${
                          work.active
                            ? 'bg-emerald-500/90 text-white shadow-2xs'
                            : 'bg-slate-800/80 text-slate-300'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            work.active ? 'bg-white animate-pulse' : 'bg-slate-400'
                          }`}
                        />
                        <span>{work.active ? 'Active' : 'Hidden'}</span>
                      </span>
                    </div>

                    <div className="absolute bottom-2.5 left-3 right-3 text-white">
                      <div className="text-[10px] font-semibold text-amber-300 uppercase tracking-wider line-clamp-1">
                        {cat?.name || `Category #${work.category_id}`}
                      </div>
                      <h4 className="text-sm font-bold truncate mt-0.5">{work.title}</h4>
                    </div>
                  </div>

                  <div className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="truncate">Category ID: {work.category_id}</span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {work.time_created ? String(work.time_created).split(' ')[0] : ''}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="px-3.5 py-2.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => handleToggleWorkActive(work)}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                  >
                    {work.active ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Show</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditWork(work)}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Edit Project"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteWork(work)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete Project"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No work projects found</h3>
          <p className="text-xs text-slate-400 mt-1">Try resetting the filters or add a new project.</p>
        </div>
      )}

      {/* ADD / EDIT WORK PROJECT MODAL */}
      {isWorkModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto no-scrollbar">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-100 m-auto flex flex-col gap-4 max-h-[92vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    {editingWork ? `Edit Project #${editingWork.id}` : 'Add Work Showcase Project'}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Table: `our_work` • foreign key: `category_id`
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsWorkModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveWork} className="space-y-4">
              {/* Project Title & Category */}
              <div className="space-y-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/60">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Project Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Custom Double-Decker Pavilion"
                    value={workTitle}
                    onChange={(e) => setWorkTitle(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500 rounded-xl px-3.5 py-2 text-xs outline-none font-semibold text-slate-900 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Linked Category (`category_id`)
                  </label>
                  <select
                    value={workCategoryId}
                    onChange={(e) => setWorkCategoryId(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500 rounded-xl px-3.5 py-2 text-xs outline-none font-semibold text-slate-900 transition-all cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        #{c.id} - {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Project Image Upload & Live Preview */}
              <div className="space-y-2.5 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                    Project Image
                  </label>
                  {workFileName && (
                    <span className="text-[10px] text-emerald-600 font-semibold truncate max-w-[200px]">
                      ✓ {workFileName}
                    </span>
                  )}
                </div>

                {/* Drag & Drop Zone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsWorkDragging(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setIsWorkDragging(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsWorkDragging(false);
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      handleWorkFileChange(e.dataTransfer.files[0]);
                    }
                  }}
                  onClick={() => workFileInputRef.current?.click()}
                  className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-3 text-center transition-all ${
                    isWorkDragging
                      ? 'border-blue-500 bg-blue-50 text-blue-700 scale-[1.01]'
                      : 'border-slate-300 hover:border-blue-400 bg-white hover:bg-blue-50/30 text-slate-600'
                  }`}
                >
                  <input
                    ref={workFileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleWorkFileChange(e.target.files[0]);
                      }
                    }}
                  />
                  <div className="flex flex-col items-center gap-1.5 py-1">
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                      <UploadCloud className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-slate-800">
                      Drag &amp; drop or click to upload
                    </div>
                    <div className="text-[10px] text-slate-400">
                      PNG, JPG, WEBP, SVG • Live preview generated
                    </div>
                  </div>
                </div>

                {/* Live Preview & URL fallback */}
                <div className="flex gap-2.5 items-center">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                    <img
                      src={asset(workImagePath || '/assets/theme/1.jpeg')}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      placeholder="/assets/services/..."
                      value={workImagePath}
                      onChange={(e) => setWorkImagePath(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-blue-500 rounded-xl px-2.5 py-1.5 text-xs outline-none font-mono text-slate-700"
                    />
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Relative path or data URL
                    </span>
                  </div>
                </div>
              </div>

              {/* Active Status Toggle */}
              <div className="flex items-center justify-between p-3 bg-slate-50/70 rounded-2xl border border-slate-200/60">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Showcase Visibility: {workActive ? 'Active' : 'Hidden'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {workActive ? 'Visible on website portfolio' : 'Hidden from public website'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setWorkActive(!workActive)}
                  className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                    workActive ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      workActive ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsWorkModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  {editingWork ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
