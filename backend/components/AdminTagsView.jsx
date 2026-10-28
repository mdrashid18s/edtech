'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Tag as TagIcon,
  Plus,
  Trash2,
  CheckCircle2,
  Search,
  FolderTree,
  Layers,
  Sparkles,
} from 'lucide-react';
import { adminInquiryService } from '../services/AdminInquiryService';
import { asset } from '@/lib/asset';

export default function AdminTagsView() {
  const [tags, setTags] = useState([]);
  const [categories, setCategories] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [search, setSearch] = useState('');
  const [quickTagInput, setQuickTagInput] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const loadData = () => {
    setTags(adminInquiryService.getTags());
    setCategories(adminInquiryService.getCategories());
    setMappings(adminInquiryService.getTagMappings());
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Quick Add Tag
  const handleAddQuickTag = (e) => {
    e.preventDefault();
    if (!quickTagInput.trim()) return;
    const added = adminInquiryService.addTag(quickTagInput.trim());
    if (added) {
      setQuickTagInput('');
      loadData();
      showToast(`Tag "${added.name}" added successfully.`);
    }
  };

  // Delete Tag
  const handleDeleteTag = (tag) => {
    if (window.confirm(`Are you sure you want to delete tag "${tag.name}"? This will also remove all its category associations.`)) {
      adminInquiryService.deleteTag(tag.id);
      loadData();
      showToast(`Tag "${tag.name}" deleted.`);
    }
  };

  // Toggle Category <-> Tag Mapping
  const handleToggleCategoryTag = (categoryId, tagId) => {
    const currentCategoryTags = adminInquiryService.getCategoryTags(categoryId);
    const hasTag = currentCategoryTags.some((t) => String(t.id) === String(tagId));

    let nextTagIds;
    if (hasTag) {
      nextTagIds = currentCategoryTags.filter((t) => String(t.id) !== String(tagId)).map((t) => t.id);
    } else {
      nextTagIds = [...currentCategoryTags.map((t) => t.id), tagId];
    }

    adminInquiryService.setCategoryTags(categoryId, nextTagIds);
    loadData();

    const cat = categories.find((c) => String(c.id) === String(categoryId));
    const tag = tags.find((t) => String(t.id) === String(tagId));
    showToast(
      hasTag
        ? `Removed "${tag?.name}" from "${cat?.name}".`
        : `Linked "${tag?.name}" to "${cat?.name}"!`
    );
  };

  // Filtered tags for search
  const filteredTags = useMemo(() => {
    if (!search.trim()) return tags;
    const q = search.toLowerCase();
    return tags.filter((t) => t.name.toLowerCase().includes(q));
  }, [tags, search]);

  // Tag usage map: tagId -> array of category objects
  const tagUsageMap = useMemo(() => {
    const map = {};
    tags.forEach((tag) => {
      map[tag.id] = [];
    });

    categories.forEach((cat) => {
      const catTags = adminInquiryService.getCategoryTags(cat.id);
      catTags.forEach((t) => {
        if (!map[t.id]) map[t.id] = [];
        map[t.id].push(cat);
      });
    });

    return map;
  }, [tags, categories, mappings]);

  // Categories covered count
  const categoriesWithTagsCount = categories.filter((c) => {
    const t = adminInquiryService.getCategoryTags(c.id);
    return t && t.length > 0;
  }).length;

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
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-100/40 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            <TagIcon className="w-4 h-4" />
            <span>Database Tables: `tags` • `catregory_tag_mapping`</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Tags &amp; Capability Mappings
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-xl">
            Register stand capabilities (e.g. Mezzanine, LED walls, 3D mockups) and manage real-time relational associations with categories.
          </p>
        </div>

        {/* Quick Add Tag in Header */}
        <div className="relative z-10 self-stretch md:self-auto min-w-[280px]">
          <form onSubmit={handleAddQuickTag} className="flex gap-2">
            <input
              type="text"
              placeholder="New capability tag..."
              value={quickTagInput}
              onChange={(e) => setQuickTagInput(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs outline-none font-semibold text-slate-900 transition-all placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Tag</span>
            </button>
          </form>
        </div>
      </div>

      {/* 4 Metrics Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Tags</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-0.5">{tags.length}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <TagIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Mappings</span>
            <div className="text-2xl font-extrabold text-emerald-600 mt-0.5">
              {mappings.filter((m) => m.active).length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Categories Mapped</span>
            <div className="text-2xl font-extrabold text-blue-600 mt-0.5">
              {categoriesWithTagsCount} / {categories.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <FolderTree className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Tags / Cat</span>
            <div className="text-2xl font-extrabold text-amber-600 mt-0.5">
              {categories.length > 0
                ? (mappings.filter((m) => m.active).length / categories.length).toFixed(1)
                : '0'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* SECTION 1: ALL REGISTERED TAGS */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TagIcon className="w-4 h-4 text-indigo-600" />
              <span>Registered Tags Catalog ({tags.length})</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Capability keywords available across all booth categories.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Tags Grid */}
        <div className="flex flex-wrap gap-2.5 pt-2">
          {filteredTags.map((tag) => {
            const mappedCats = tagUsageMap[tag.id] || [];

            return (
              <div
                key={tag.id}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/40 transition-all text-xs font-semibold text-slate-800 group"
              >
                <span className="text-[10px] text-slate-400 font-mono">#{tag.id}</span>
                <span className="font-bold">{tag.name}</span>

                {/* Categories Badge */}
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    mappedCats.length > 0
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                  title={
                    mappedCats.length > 0
                      ? `Mapped to: ${mappedCats.map((c) => c.name).join(', ')}`
                      : 'Not assigned to any category'
                  }
                >
                  {mappedCats.length} {mappedCats.length === 1 ? 'cat' : 'cats'}
                </span>

                {/* Delete button */}
                <button
                  onClick={() => handleDeleteTag(tag)}
                  className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors ml-0.5 cursor-pointer"
                  title={`Delete tag "${tag.name}"`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: INTERACTIVE CATEGORY <-> TAG MAPPING MATRIX */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            <Layers className="w-4 h-4" />
            <span>Interactive Association Matrix</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            Category Tag Mapping Matrix (`catregory_tag_mapping`)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Click on any tag badge below to instantly link or unlink it from that category. Changes are saved automatically.
          </p>
        </div>

        <div className="space-y-4">
          {categories.map((category) => {
            const currentCatTags = adminInquiryService.getCategoryTags(category.id);
            const currentCatTagIds = currentCatTags.map((t) => t.id);

            return (
              <div
                key={category.id}
                className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 sm:p-5 transition-all hover:border-slate-300 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                {/* Category Info */}
                <div className="flex items-center gap-3.5 min-w-[260px]">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200">
                    <img
                      src={asset(category.image_path || '/assets/theme/1.jpeg')}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-slate-400">
                        #{category.id}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900">{category.name}</h4>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5 max-w-md">
                      {category.description || 'No description available'}
                    </p>
                    <span className="text-[10px] font-semibold text-indigo-600 mt-1 inline-block">
                      {currentCatTags.length} tags assigned
                    </span>
                  </div>
                </div>

                {/* Interactive Tags Matrix Chips */}
                <div className="flex-1 flex flex-wrap gap-1.5 items-center justify-start lg:justify-end">
                  {tags.map((tag) => {
                    const isMapped = currentCatTagIds.includes(tag.id);

                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => handleToggleCategoryTag(category.id, tag.id)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                          isMapped
                            ? 'bg-indigo-600 text-white shadow-2xs hover:bg-indigo-700'
                            : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50'
                        }`}
                        title={
                          isMapped
                            ? `Click to remove "${tag.name}" from ${category.name}`
                            : `Click to assign "${tag.name}" to ${category.name}`
                        }
                      >
                        {isMapped ? (
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        ) : (
                          <Plus className="w-3 h-3 text-slate-400" />
                        )}
                        <span>{tag.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
