'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import {
  FolderTree,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  Search,
  Eye,
  EyeOff,
  Tag as TagIcon,
  Briefcase,
  UploadCloud,
} from 'lucide-react';
import { adminInquiryService } from '../services/AdminInquiryService';
import { asset } from '@/lib/asset';

export default function AdminCategoriesView() {
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'inactive'
  const [toastMessage, setToastMessage] = useState('');

  // Category Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [catName, setCatName] = useState('');
  const [catDescription, setCatDescription] = useState('');
  const [catImagePath, setCatImagePath] = useState('/assets/theme/1.jpeg');
  const [catFileName, setCatFileName] = useState('');
  const [isCatDragging, setIsCatDragging] = useState(false);
  const catFileInputRef = useRef(null);
  const [catActive, setCatActive] = useState(true);
  const [catSelectedTagIds, setCatSelectedTagIds] = useState([]);
  const [newTagInput, setNewTagInput] = useState('');

  // File Handlers for Drag & Drop
  const handleCatFileChange = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WEBP, SVG, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setCatImagePath(e.target.result);
      setCatFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  // Load all data on mount
  const loadAllData = () => {
    setCategories(adminInquiryService.getCategories());
    setTags(adminInquiryService.getTags());
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Helper: Get tag objects for a category
  const getCategoryTags = (catId) => {
    return adminInquiryService.getCategoryTags(catId);
  };

  // --- Category Handlers ---
  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCatName('');
    setCatDescription('');
    setCatImagePath('/assets/theme/1.jpeg');
    setCatFileName('');
    setCatActive(true);
    setCatSelectedTagIds([]);
    setNewTagInput('');
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat) => {
    setEditingCategory(cat);
    setCatName(cat.name || '');
    setCatDescription(cat.description || '');
    setCatImagePath(cat.image_path || '/assets/theme/1.jpeg');
    setCatFileName('');
    setCatActive(Boolean(cat.active));
    const assignedTags = adminInquiryService.getCategoryTags(cat.id);
    setCatSelectedTagIds(assignedTags.map((t) => t.id));
    setNewTagInput('');
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!catName.trim()) {
      alert('Please enter a category name');
      return;
    }

    if (editingCategory) {
      adminInquiryService.updateCategory(editingCategory.id, {
        name: catName,
        description: catDescription,
        image_path: catImagePath,
        active: catActive ? 1 : 0,
        tag_ids: catSelectedTagIds,
      });
      showToast(`Category "${catName}" updated successfully!`);
    } else {
      adminInquiryService.addCategory({
        name: catName,
        description: catDescription,
        image_path: catImagePath,
        active: catActive ? 1 : 0,
        tag_ids: catSelectedTagIds,
      });
      showToast(`New category "${catName}" created successfully!`);
    }

    setIsCategoryModalOpen(false);
    loadAllData();
  };

  const handleDeleteCategory = (cat) => {
    if (window.confirm(`Are you sure you want to delete category "${cat.name}"?`)) {
      adminInquiryService.deleteCategory(cat.id);
      showToast(`Category "${cat.name}" deleted.`);
      loadAllData();
    }
  };

  const handleToggleCategoryActive = (cat) => {
    adminInquiryService.toggleCategoryStatus(cat.id);
    const nextStatus = cat.active ? 'disabled' : 'activated';
    showToast(`Category "${cat.name}" ${nextStatus}.`);
    loadAllData();
  };

  // Handle adding an inline tag inside the category modal
  const handleAddInlineTag = () => {
    if (!newTagInput.trim()) return;
    const added = adminInquiryService.addTag(newTagInput.trim());
    if (added) {
      setTags(adminInquiryService.getTags());
      if (!catSelectedTagIds.includes(added.id)) {
        setCatSelectedTagIds((prev) => [...prev, added.id]);
      }
      setNewTagInput('');
      showToast(`Tag "${added.name}" added and assigned!`);
    }
  };

  // Filtered categories
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      // 1. Status Filter
      if (statusFilter === 'active' && !cat.active) return false;
      if (statusFilter === 'inactive' && cat.active) return false;

      // 2. Search Query
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = cat.name?.toLowerCase().includes(q);
        const matchDesc = cat.description?.toLowerCase().includes(q);
        const catTags = getCategoryTags(cat.id);
        const matchTag = catTags.some((t) => t.name?.toLowerCase().includes(q));
        return matchName || matchDesc || matchTag;
      }

      return true;
    });
  }, [categories, statusFilter, search]);

  const activeCategoriesCount = categories.filter((c) => c.active).length;
  const inactiveCategoriesCount = categories.length - activeCategoriesCount;
  const categoriesWithTagsCount = categories.filter((c) => getCategoryTags(c.id).length > 0).length;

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
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-100/40 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
            <FolderTree className="w-4 h-4" />
            <span>Database Table: `category` • `catregory_tag_mapping`</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Category Manager
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-xl">
            Create, update, and manage exhibition booth categories, view active status, and assign capability tags.
          </p>
        </div>

        {/* Action Button */}
        <div className="relative z-10 self-start md:self-auto">
          <button
            onClick={handleOpenAddCategory}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Categories</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-0.5">{categories.length}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <FolderTree className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Categories</span>
            <div className="text-2xl font-extrabold text-emerald-600 mt-0.5">{activeCategoriesCount}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Disabled Categories</span>
            <div className="text-2xl font-extrabold text-slate-500 mt-0.5">{inactiveCategoriesCount}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <EyeOff className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tagged Categories</span>
            <div className="text-2xl font-extrabold text-indigo-600 mt-0.5">{categoriesWithTagsCount}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <TagIcon className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search category or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
          <span className="text-xs font-semibold text-slate-500 hidden sm:inline">Status:</span>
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

      {/* Categories Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredCategories.map((cat) => {
          const catTags = getCategoryTags(cat.id);

          return (
            <div
              key={cat.id}
              className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Top Banner Image with Overlay */}
                <div className="relative h-48 bg-slate-900 overflow-hidden">
                  <img
                    src={asset(cat.image_path || '/assets/theme/1.jpeg')}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white border border-white/10">
                      ID: #{cat.id}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleCategoryActive(cat)}
                        title={cat.active ? 'Click to deactivate' : 'Click to activate'}
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                          cat.active
                            ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        }`}
                      >
                        {cat.active ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            <span>Active</span>
                          </>
                        ) : (
                          <span>Inactive</span>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Bottom Image Title */}
                  <div className="absolute bottom-3 left-4 right-4">
                    <h3 className="text-lg font-extrabold text-white truncate drop-shadow-sm">
                      {cat.name}
                    </h3>
                    <span className="text-xs text-blue-200/90 font-mono truncate block">
                      Path: {cat.image_path}
                    </span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-5 space-y-4">
                  {/* Description */}
                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {cat.description || 'No description provided.'}
                  </p>

                  {/* Associated Tags from catregory_tag_mapping */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      <span className="flex items-center gap-1.5">
                        <TagIcon className="w-3.5 h-3.5 text-blue-500" />
                        <span>Capability Tags ({catTags.length})</span>
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 min-h-[30px]">
                      {catTags.length > 0 ? (
                        catTags.map((tag) => (
                          <span
                            key={tag.id}
                            className="text-xs px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold border border-blue-200/60"
                          >
                            {tag.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400 italic">No tags assigned yet.</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Bottom Footer & Actions */}
              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-500">
                <div className="flex items-center gap-3">
                  <span>Created: {cat.time_created?.split(' ')[0] || '2026-01-10'}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEditCategory(cat)}
                    title="Edit Category"
                    className="p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white border border-transparent hover:border-slate-200 transition-all cursor-pointer font-bold flex items-center gap-1.5"
                  >
                    <Pencil className="w-4 h-4" />
                    <span className="text-xs font-bold">Edit</span>
                  </button>

                  <button
                    onClick={() => handleDeleteCategory(cat)}
                    title="Delete Category"
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredCategories.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500">
          <FolderTree className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No categories match your criteria</h3>
          <p className="text-xs text-slate-400 mt-1">Try resetting the search or filter settings.</p>
        </div>
      )}

      {/* CATEGORY ADD / EDIT MODAL */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto no-scrollbar">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-100 m-auto flex flex-col gap-4 max-h-[92vh] overflow-y-auto no-scrollbar">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <FolderTree className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                    {editingCategory ? `Edit Category: ${editingCategory.name}` : 'Create New Category'}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    MySQL: `category` • `catregory_tag_mapping`
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveCategory} className="space-y-4">
              {/* Category Name Input */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Category Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Double Decker Exhibition Stands"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-3.5 py-2 text-xs text-slate-900 outline-none font-semibold transition-all"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Detailed brief describing this exhibition category..."
                  value={catDescription}
                  onChange={(e) => setCatDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-3.5 py-2 text-xs text-slate-900 outline-none transition-all resize-none"
                />
              </div>

              {/* Image Upload Area with Drag & Drop */}
              <div className="space-y-2 bg-slate-50/70 p-3 rounded-2xl border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                    Category Banner Image
                  </label>
                  {catFileName && (
                    <span className="text-[10px] text-emerald-600 font-semibold truncate max-w-[200px]">
                      ✓ {catFileName}
                    </span>
                  )}
                </div>

                {/* Drag & Drop Container */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsCatDragging(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setIsCatDragging(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsCatDragging(false);
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      handleCatFileChange(e.dataTransfer.files[0]);
                    }
                  }}
                  onClick={() => catFileInputRef.current?.click()}
                  className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-3 text-center transition-all ${
                    isCatDragging
                      ? 'border-blue-500 bg-blue-50 text-blue-700 scale-[1.01]'
                      : 'border-slate-300 hover:border-blue-400 bg-white hover:bg-blue-50/30 text-slate-600'
                  }`}
                >
                  <input
                    ref={catFileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleCatFileChange(e.target.files[0]);
                      }
                    }}
                  />
                  <div className="flex items-center justify-center gap-1.5 py-1">
                    <UploadCloud className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="text-xs font-semibold text-slate-700">
                      <strong className="text-blue-600 underline">Upload image</strong> or drag &amp; drop
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-400 block">PNG, JPG, WEBP, SVG</span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={catImagePath}
                    onChange={(e) => {
                      setCatImagePath(e.target.value);
                      setCatFileName('');
                    }}
                    placeholder="/assets/theme/1.jpeg or https://..."
                    className="w-full bg-white border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-1.5 text-[11px] text-slate-900 outline-none transition-all font-mono"
                  />
                </div>

                {/* Mini Image Preview */}
                <div className="relative h-20 rounded-xl overflow-hidden bg-slate-200 border border-slate-200 shadow-inner">
                  <img
                    src={asset(catImagePath)}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = asset('/assets/theme/1.jpeg');
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-2 justify-between">
                    <span className="text-white text-[9px] font-mono bg-black/60 px-1.5 py-0.5 rounded backdrop-blur-xs truncate max-w-[200px]">
                      {catFileName ? `File: ${catFileName}` : catImagePath}
                    </span>
                    <span className="text-white/80 text-[9px] bg-black/40 px-1 py-0.5 rounded font-sans">
                      Preview
                    </span>
                  </div>
                </div>
              </div>

              {/* Tag Assignment Checkboxes */}
              <div className="space-y-2 bg-slate-50/70 p-3 rounded-2xl border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <TagIcon className="w-3.5 h-3.5 text-blue-600" />
                    <span>Assign Capability Tags</span>
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {catSelectedTagIds.length} selected
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                  {tags.map((tag) => {
                    const isSelected = catSelectedTagIds.includes(tag.id);
                    return (
                      <button
                        type="button"
                        key={tag.id}
                        onClick={() => {
                          if (isSelected) {
                            setCatSelectedTagIds((prev) => prev.filter((id) => id !== tag.id));
                          } else {
                            setCatSelectedTagIds((prev) => [...prev, tag.id]);
                          }
                        }}
                        className={`text-[10px] px-2.5 py-0.5 rounded-md font-bold transition-all cursor-pointer flex items-center gap-1 ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="w-2.5 h-2.5 text-white" />}
                        <span>{tag.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Quick Add Tag row */}
                <div className="flex gap-1.5 pt-0.5">
                  <input
                    type="text"
                    placeholder="Create and assign new tag..."
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    className="flex-1 bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddInlineTag}
                    className="px-3 py-1 rounded-xl bg-slate-800 text-white font-bold text-[11px] hover:bg-slate-900 transition-colors cursor-pointer shrink-0"
                  >
                    + Tag
                  </button>
                </div>
              </div>

              {/* Status Toggle Card */}
              <div className="flex items-center justify-between p-3 bg-slate-50/70 rounded-2xl border border-slate-200/60">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">Status: {catActive ? 'Active' : 'Inactive'}</span>
                  <span className="text-[10px] text-slate-400">
                    {catActive ? 'Public on website' : 'Hidden from public'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCatActive(!catActive)}
                  className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                    catActive ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      catActive ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Bottom Full-Width Action Bar */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-[11px] text-slate-400 hidden sm:inline">
                  Syncs with MySQL `category`
                </span>

                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    type="button"
                    onClick={() => setIsCategoryModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                  >
                    {editingCategory ? 'Save Changes' : 'Create Category'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
