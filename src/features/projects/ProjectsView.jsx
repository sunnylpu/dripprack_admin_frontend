import React, { useState, useEffect, useCallback } from 'react';
import {
  Camera,
  Plus,
  Edit3,
  Trash2,
  X,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Images
} from 'lucide-react';
import { projectApi } from './projectApi.js';
import { productApi } from '../products/productApi.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { MediaUploader } from '../../components/common/MediaUploader.jsx';

const LAYOUT_OPTIONS = ['FULL_BLEED', 'TWO_UP_LEFT', 'TWO_UP_RIGHT', 'MOSAIC'];

const EMPTY_PROJECT = {
  title: '',
  slug: '',
  season: 'FW26',
  year: new Date().getFullYear(),
  statement: '',
  heroMediaUrl: '',
  gallery: [],
  taggedProducts: [],
  isPublished: true,
  sortOrder: 0
};

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function ProjectsView() {
  const [projects, setProjects] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [slugTouched, setSlugTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [projs, prodRes] = await Promise.all([
        projectApi.getAdminProjects(),
        productApi.getAdminProducts({ limit: 100 })
      ]);
      setProjects(Array.isArray(projs) ? projs : []);
      setAllProducts(prodRes?.products || []);
    } catch (err) {
      setError(err?.message || 'Failed to load editorial lookbooks');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateDrawer = () => {
    setEditingItem(null);
    setForm({ ...EMPTY_PROJECT, sortOrder: projects.length + 1 });
    setSlugTouched(false);
    setFormError(null);
    setIsDrawerOpen(true);
  };

  const openEditDrawer = (proj) => {
    setEditingItem(proj);
    setForm({
      title: proj.title || '',
      slug: proj.slug || '',
      season: proj.season || '',
      year: proj.year || new Date().getFullYear(),
      statement: proj.statement || '',
      heroMediaUrl: proj.heroMediaUrl || '',
      gallery: Array.isArray(proj.gallery)
        ? proj.gallery.map((g) => ({
            url: g.url || '',
            layout: g.layout || 'FULL_BLEED',
            caption: g.caption || ''
          }))
        : [],
      taggedProducts: Array.isArray(proj.taggedProducts)
        ? proj.taggedProducts.map((p) => (typeof p === 'string' ? p : p._id))
        : [],
      isPublished: proj.isPublished !== false,
      sortOrder: Number.isFinite(proj.sortOrder) ? proj.sortOrder : 0
    });
    setSlugTouched(true);
    setFormError(null);
    setIsDrawerOpen(true);
  };

  const addGalleryFrame = () => {
    setForm((prev) => ({
      ...prev,
      gallery: [...prev.gallery, { url: '', layout: 'FULL_BLEED', caption: '' }]
    }));
  };

  const updateGalleryFrame = (index, key, value) => {
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g, idx) => (idx === index ? { ...g, [key]: value } : g))
    }));
  };

  const removeGalleryFrame = (index) => {
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, idx) => idx !== index)
    }));
  };

  const toggleTaggedProduct = (productId) => {
    setForm((prev) => {
      const exists = prev.taggedProducts.includes(productId);
      return {
        ...prev,
        taggedProducts: exists
          ? prev.taggedProducts.filter((id) => id !== productId)
          : [...prev.taggedProducts, productId]
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Project title is required');
      return;
    }

    setIsSaving(true);
    setFormError(null);

    const payload = {
      title: form.title.trim(),
      slug: (form.slug || slugify(form.title)).trim(),
      season: form.season.trim() || null,
      year: Number(form.year) || new Date().getFullYear(),
      statement: form.statement.trim() || null,
      heroMediaUrl: form.heroMediaUrl.trim() || null,
      gallery: form.gallery
        .filter((g) => g.url && g.url.trim())
        .map((g) => ({
          url: g.url.trim(),
          layout: g.layout || 'FULL_BLEED',
          caption: g.caption?.trim() || null
        })),
      taggedProducts: form.taggedProducts,
      isPublished: Boolean(form.isPublished),
      sortOrder: Number(form.sortOrder) || 0
    };

    try {
      if (editingItem?._id) {
        await projectApi.updateProject(editingItem._id, payload);
        showFeedback('success', `Updated lookbook "${payload.title}"`);
      } else {
        await projectApi.createProject(payload);
        showFeedback('success', `Created lookbook "${payload.title}"`);
      }
      setIsDrawerOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err?.message || 'Failed to save lookbook project');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (proj) => {
    if (!window.confirm(`Delete editorial lookbook "${proj.title}" permanently?`)) {
      return;
    }
    try {
      await projectApi.deleteProject(proj._id);
      showFeedback('success', `Deleted "${proj.title}"`);
      await loadData();
    } catch (err) {
      showFeedback('error', err?.message || 'Failed to delete project');
    }
  };

  if (isLoading && projects.length === 0) {
    return <LoadingState message="LOADING EDITORIAL PROJECTS..." />;
  }

  if (error) {
    return <ErrorState title="Failed to Load Projects" message={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Editorial Projects & Lookbooks"
        badge={`${projects.length} LOOKBOOKS`}
        subtitle="Manage campaign lookbooks rendered on /projects and /projects/:slug, including hero visuals, gallery layouts, and tagged shoppable pieces."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={loadData}>
              Refresh
            </Button>
            <Button variant="primary" size="sm" icon={Plus} onClick={openCreateDrawer}>
              New Lookbook
            </Button>
          </div>
        }
      />

      {feedback && (
        <div
          className={`flex items-center gap-2.5 px-4 py-3 rounded-lg text-sm font-medium border ${
            feedback.type === 'error'
              ? 'bg-error-container/20 border-error/40 text-error'
              : 'bg-primary-container/20 border-primary/40 text-primary'
          }`}
        >
          {feedback.type === 'error' ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="p-12 text-center bg-surface-container-low border border-outline-variant/30 rounded-lg space-y-3">
          <Camera className="w-8 h-8 text-outline mx-auto" />
          <p className="text-sm text-on-surface font-medium">No editorial lookbooks published yet.</p>
          <Button variant="secondary" size="sm" icon={Plus} onClick={openCreateDrawer}>
            Create Lookbook Campaign
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((proj) => (
            <div
              key={proj._id}
              className="bg-surface-container-low border border-outline-variant/30 rounded-lg overflow-hidden flex flex-col hover:border-primary/40 transition-colors"
            >
              <div className="relative aspect-[16/10] bg-black overflow-hidden">
                {proj.heroMediaUrl ? (
                  proj.heroMediaUrl.match(/\.(mp4|webm|mov)$/i) || proj.heroMediaUrl.includes('/uploads/file/') ? (
                    <img
                      src={proj.heroMediaUrl}
                      alt={proj.title}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img src={proj.heroMediaUrl} alt={proj.title} className="w-full h-full object-cover" />
                  )
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-outline text-xs font-mono">
                    NO HERO IMAGE
                  </div>
                )}

                <span
                  className={`absolute top-3 right-3 px-2 py-0.5 text-[10px] font-mono uppercase rounded ${
                    proj.isPublished
                      ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/40'
                      : 'bg-neutral-900/90 text-neutral-400 border border-neutral-700'
                  }`}
                >
                  {proj.isPublished ? 'PUBLISHED' : 'DRAFT'}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-widest text-primary">
                    {proj.season || 'SEASON'} // {proj.year || 2026}
                  </p>
                  <h3 className="font-headline font-bold text-base text-on-surface leading-snug">
                    {proj.title}
                  </h3>
                  <p className="text-xs font-mono text-outline">/projects/{proj.slug}</p>
                  {proj.statement && (
                    <p className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                      {proj.statement}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono text-outline">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container border border-outline-variant/30">
                      <Images className="w-3 h-3" /> {proj.gallery?.length || 0} frames
                    </span>
                    <span className="px-2 py-0.5 rounded bg-surface-container border border-outline-variant/30">
                      {proj.taggedProducts?.length || 0} tagged items
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-outline-variant/20">
                  <span className="text-[11px] font-mono text-outline">ORDER #{proj.sortOrder ?? 0}</span>
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" size="sm" icon={Edit3} onClick={() => openEditDrawer(proj)}>
                      Edit
                    </Button>
                    <Button variant="destructive" size="sm" icon={Trash2} onClick={() => handleDelete(proj)} aria-label="Delete" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-surface border-l border-outline-variant/40 h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/30 bg-surface-container-low">
              <div>
                <h2 className="font-headline font-bold text-lg text-on-surface uppercase tracking-wide">
                  {editingItem ? `Edit Lookbook: ${editingItem.title}` : 'New Editorial Project'}
                </h2>
                <p className="text-xs font-mono text-outline mt-0.5">
                  Published lookbooks appear dynamically on /projects & /projects/:slug
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-2 rounded text-outline hover:text-on-surface hover:bg-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
              {formError && (
                <div className="p-3 rounded bg-error-container/20 border border-error/40 text-error text-xs font-mono">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title: val,
                        slug: slugTouched ? prev.slug : slugify(val)
                      }));
                    }}
                    placeholder="CONCRETE ECHOES — FW26 EDITORIAL"
                    className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">Slug *</label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                    }}
                    placeholder="concrete-echoes-fw26"
                    className="w-full px-3 py-2 text-sm font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">Season</label>
                  <input
                    type="text"
                    value={form.season}
                    onChange={(e) => setForm((prev) => ({ ...prev, season: e.target.value }))}
                    placeholder="FW26"
                    className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">Year</label>
                  <input
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm((prev) => ({ ...prev, year: Number(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">Sort Order</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                  Campaign Statement / Narrative
                </label>
                <textarea
                  rows={3}
                  value={form.statement}
                  onChange={(e) => setForm((prev) => ({ ...prev, statement: e.target.value }))}
                  placeholder="Shot across Mumbai & Bangalore — heavyweight silhouettes built for humid monsoon heat..."
                  className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="pt-2 border-t border-outline-variant/30">
                <MediaUploader
                  type="image"
                  label="Hero Cover Image"
                  value={form.heroMediaUrl}
                  onChange={(url) => setForm((prev) => ({ ...prev, heroMediaUrl: url }))}
                />
              </div>

              {/* Gallery Repeater */}
              <div className="space-y-4 pt-2 border-t border-outline-variant/30">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase text-outline">
                    Editorial Gallery Frames ({form.gallery.length})
                  </span>
                  <Button type="button" variant="secondary" size="sm" icon={Plus} onClick={addGalleryFrame}>
                    Add Frame
                  </Button>
                </div>

                {form.gallery.map((frame, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-lg bg-surface-container-low border border-outline-variant/30 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-primary">FRAME #{idx + 1}</span>
                      <div className="flex items-center gap-2">
                        <select
                          value={frame.layout}
                          onChange={(e) => updateGalleryFrame(idx, 'layout', e.target.value)}
                          className="px-2 py-1 text-xs font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                        >
                          {LAYOUT_OPTIONS.map((l) => (
                            <option key={l} value={l}>
                              {l}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => removeGalleryFrame(idx)}
                          className="text-xs text-error hover:underline px-2 py-1"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <MediaUploader
                      type="image"
                      label={`Frame #${idx + 1} Photo`}
                      value={frame.url}
                      onChange={(url) => updateGalleryFrame(idx, 'url', url)}
                    />

                    <input
                      type="text"
                      value={frame.caption}
                      onChange={(e) => updateGalleryFrame(idx, 'caption', e.target.value)}
                      placeholder="Optional editorial caption..."
                      className="w-full px-3 py-2 text-xs bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                ))}
              </div>

              {/* Tagged Products */}
              <div className="space-y-2 pt-2 border-t border-outline-variant/30">
                <label className="block text-xs font-mono uppercase text-outline">
                  Shop the Editorial — Tagged Products ({form.taggedProducts.length} selected)
                </label>
                <div className="max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded bg-surface-container-low border border-outline-variant/30">
                  {allProducts.map((prod) => {
                    const selected = form.taggedProducts.includes(prod._id);
                    return (
                      <label
                        key={prod._id}
                        className={`flex items-center gap-2.5 p-2 rounded border cursor-pointer text-xs ${
                          selected
                            ? 'bg-primary-container/20 border-primary/50 text-on-surface'
                            : 'bg-surface-container border-outline-variant/20 text-on-surface-variant'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleTaggedProduct(prod._id)}
                          className="accent-primary shrink-0"
                        />
                        <span className="truncate font-medium">{prod.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-on-surface cursor-pointer p-3 rounded bg-surface-container-low border border-outline-variant/30">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm((prev) => ({ ...prev, isPublished: e.target.checked }))}
                  className="w-4 h-4 accent-primary"
                />
                <span>Published publicly on Storefront</span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/30">
                <Button variant="secondary" onClick={() => setIsDrawerOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={isSaving}>
                  {editingItem ? 'Save Lookbook' : 'Publish Lookbook'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
