import React, { useState, useEffect, useCallback } from 'react';
import {
  Layers,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Film,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Tag,
  RefreshCw
} from 'lucide-react';
import { collectionApi } from './collectionApi.js';
import { productApi } from '../products/productApi.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { MediaUploader } from '../../components/common/MediaUploader.jsx';

const TYPE_OPTIONS = [
  { value: 'DROP', label: 'Seasonal Drop' },
  { value: 'COLLABORATION', label: 'Brand Collaboration (Collab)' },
  { value: 'CURATION', label: 'Curated Capsule' },
  { value: 'CORE', label: 'Core Essentials' }
];

const EMPTY_FORM = {
  title: '',
  slug: '',
  type: 'COLLABORATION',
  brand: '',
  tag: 'LIMITED DROP',
  location: '',
  dropDate: '',
  itemsCountLabel: '',
  season: 'FW26',
  heroHeading: '',
  heroSubheading: '',
  description: '',
  bannerImageUrl: '',
  bannerVideoUrl: '',
  isFeaturedOnHome: true,
  isActive: true,
  sortOrder: 0,
  products: []
};

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function CollectionsView() {
  const [collections, setCollections] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const [productSearch, setProductSearch] = useState('');

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [cols, prodRes] = await Promise.all([
        collectionApi.getAdminCollections(),
        productApi.getAdminProducts({ limit: 100 })
      ]);
      setCollections(Array.isArray(cols) ? cols : []);
      setAllProducts(prodRes?.products || []);
    } catch (err) {
      setError(err?.message || 'Failed to load collections & collabs');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateDrawer = (defaultType = 'COLLABORATION') => {
    setEditingItem(null);
    setForm({ ...EMPTY_FORM, type: defaultType, sortOrder: collections.length + 1 });
    setSlugTouched(false);
    setFormError(null);
    setProductSearch('');
    setIsDrawerOpen(true);
  };

  const openEditDrawer = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title || '',
      slug: item.slug || '',
      type: item.type || 'CURATION',
      brand: item.brand || '',
      tag: item.tag || '',
      location: item.location || '',
      dropDate: item.dropDate || '',
      itemsCountLabel: item.itemsCountLabel || '',
      season: item.season || '',
      heroHeading: item.heroHeading || '',
      heroSubheading: item.heroSubheading || '',
      description: item.description || '',
      bannerImageUrl: item.bannerImageUrl || '',
      bannerVideoUrl: item.bannerVideoUrl || '',
      isFeaturedOnHome: Boolean(item.isFeaturedOnHome),
      isActive: item.isActive !== false,
      sortOrder: Number.isFinite(item.sortOrder) ? item.sortOrder : 0,
      products: Array.isArray(item.products)
        ? item.products.map((p) => (typeof p === 'string' ? p : p._id))
        : []
    });
    setSlugTouched(true);
    setFormError(null);
    setProductSearch('');
    setIsDrawerOpen(true);
  };

  const handleToggleProduct = (productId) => {
    setForm((prev) => {
      const exists = prev.products.includes(productId);
      return {
        ...prev,
        products: exists
          ? prev.products.filter((id) => id !== productId)
          : [...prev.products, productId]
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Collection title is required');
      return;
    }

    setIsSaving(true);
    setFormError(null);

    const payload = {
      title: form.title.trim(),
      slug: (form.slug || slugify(form.title)).trim(),
      type: form.type,
      brand: form.brand.trim() || null,
      tag: form.tag.trim() || null,
      location: form.location.trim() || null,
      dropDate: form.dropDate.trim() || null,
      itemsCountLabel: form.itemsCountLabel.trim() || null,
      season: form.season.trim() || null,
      heroHeading: form.heroHeading.trim() || null,
      heroSubheading: form.heroSubheading.trim() || null,
      description: form.description.trim() || null,
      bannerImageUrl: form.bannerImageUrl.trim() || null,
      bannerVideoUrl: form.bannerVideoUrl.trim() || null,
      isFeaturedOnHome: Boolean(form.isFeaturedOnHome),
      isActive: Boolean(form.isActive),
      sortOrder: Number(form.sortOrder) || 0,
      products: form.products
    };

    try {
      if (editingItem?._id) {
        await collectionApi.updateCollection(editingItem._id, payload);
        showFeedback('success', `Updated collection "${payload.title}"`);
      } else {
        await collectionApi.createCollection(payload);
        showFeedback('success', `Created collection "${payload.title}"`);
      }
      setIsDrawerOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err?.message || 'Failed to save collection');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}" permanently? Existing products will remain intact.`)) {
      return;
    }
    try {
      await collectionApi.deleteCollection(item._id);
      showFeedback('success', `Deleted "${item.title}"`);
      await loadData();
    } catch (err) {
      showFeedback('error', err?.message || 'Failed to delete collection');
    }
  };

  const filtered = collections.filter((c) => {
    if (typeFilter !== 'ALL' && c.type !== typeFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (c.title || '').toLowerCase().includes(q) ||
      (c.slug || '').toLowerCase().includes(q) ||
      (c.brand || '').toLowerCase().includes(q)
    );
  });

  const filteredProducts = allProducts.filter((p) => {
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return (p.name || '').toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
  });

  if (isLoading && collections.length === 0) {
    return <LoadingState message="LOADING COLLECTIONS & COLLABS..." />;
  }

  if (error) {
    return <ErrorState title="Failed to Load Collections" message={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Collections & Collabs"
        badge={`${collections.length} TOTAL`}
        subtitle="Manage seasonal drops, brand collaborations (DripRack × Culture), countdown timers, and curated product assortments."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={loadData}>
              Refresh
            </Button>
            <Button variant="primary" size="sm" icon={Plus} onClick={() => openCreateDrawer('COLLABORATION')}>
              New Collab / Drop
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

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-container-low p-4 rounded-lg border border-outline-variant/30">
        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'COLLABORATION', 'DROP', 'CURATION', 'CORE'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-colors ${
                typeFilter === t
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t === 'COLLABORATION' ? 'COLLABS' : t}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search title, brand, slug..."
            className="w-full pl-9 pr-3 py-2 text-xs font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-surface-container-low border border-outline-variant/30 rounded-lg space-y-3">
          <Layers className="w-8 h-8 text-outline mx-auto" />
          <p className="text-sm text-on-surface font-medium">No collections or collaborations match this filter.</p>
          <Button variant="secondary" size="sm" icon={Plus} onClick={() => openCreateDrawer('COLLABORATION')}>
            Create First Collab
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <div
              key={item._id}
              className="bg-surface-container-low border border-outline-variant/30 rounded-lg overflow-hidden flex flex-col hover:border-primary/40 transition-colors"
            >
              <div className="relative aspect-[16/9] bg-black overflow-hidden">
                {item.bannerVideoUrl ? (
                  <video
                    src={item.bannerVideoUrl}
                    poster={item.bannerImageUrl || undefined}
                    muted
                    playsInline
                    autoPlay
                    loop
                    className="w-full h-full object-cover"
                  />
                ) : item.bannerImageUrl ? (
                  <img
                    src={item.bannerImageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-outline text-xs font-mono">
                    NO BANNER MEDIA
                  </div>
                )}

                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded bg-black/80 text-white border border-white/15">
                    {item.type}
                  </span>
                  {item.bannerVideoUrl && (
                    <span className="px-2 py-0.5 text-[10px] font-mono uppercase rounded bg-primary/90 text-on-primary flex items-center gap-1">
                      <Film className="w-3 h-3" /> VIDEO
                    </span>
                  )}
                </div>

                <span
                  className={`absolute top-3 right-3 px-2 py-0.5 text-[10px] font-mono uppercase rounded ${
                    item.isActive
                      ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/40'
                      : 'bg-neutral-900/90 text-neutral-400 border border-neutral-700'
                  }`}
                >
                  {item.isActive ? 'ACTIVE' : 'HIDDEN'}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {item.brand && (
                        <p className="text-[11px] font-mono uppercase tracking-widest text-primary font-semibold">
                          DRIPRACK × {item.brand}
                        </p>
                      )}
                      <h3 className="font-headline font-bold text-base text-on-surface leading-snug">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs font-mono text-outline">/collections/{item.slug}</p>
                  {item.description && (
                    <p className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono text-outline">
                    {item.tag && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container border border-outline-variant/30">
                        <Tag className="w-3 h-3" /> {item.tag}
                      </span>
                    )}
                    {item.dropDate && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container border border-outline-variant/30">
                        <Calendar className="w-3 h-3" /> {item.dropDate.slice(0, 10)}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded bg-surface-container border border-outline-variant/30">
                      {Array.isArray(item.products) ? item.products.length : 0} products
                    </span>
                    {item.isFeaturedOnHome && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary-container/20 text-primary border border-primary/30">
                        <Sparkles className="w-3 h-3" /> Home
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-outline-variant/20">
                  <span className="text-[11px] font-mono text-outline">
                    ORDER: #{item.sortOrder ?? 0}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" size="sm" icon={Edit3} onClick={() => openEditDrawer(item)}>
                      Edit
                    </Button>
                    <Button variant="destructive" size="sm" icon={Trash2} onClick={() => handleDelete(item)} aria-label="Delete" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slide-Over Edit Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-surface border-l border-outline-variant/40 h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/30 bg-surface-container-low">
              <div>
                <h2 className="font-headline font-bold text-lg text-on-surface uppercase tracking-wide">
                  {editingItem ? `Edit: ${editingItem.title}` : 'Create Collection / Collaboration'}
                </h2>
                <p className="text-xs font-mono text-outline mt-0.5">
                  Synced directly to /collections/:slug & Homepage Collabs showcase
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
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Title *
                  </label>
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
                    placeholder="DripRack × Tokyo Underground"
                    className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Slug (/collections/...) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                    }}
                    placeholder="collab-tokyo-underground"
                    className="w-full px-3 py-2 text-sm font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  >
                    {TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Partner Brand (Collab)
                  </label>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))}
                    placeholder="NEON STUDIO"
                    className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Season / Tag
                  </label>
                  <input
                    type="text"
                    value={form.tag}
                    onChange={(e) => setForm((prev) => ({ ...prev, tag: e.target.value }))}
                    placeholder="LIMITED DROP // FW26"
                    className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Location / Origin
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                    placeholder="Tokyo / Bangalore"
                    className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Countdown Drop ISO Date
                  </label>
                  <input
                    type="text"
                    value={form.dropDate}
                    onChange={(e) => setForm((prev) => ({ ...prev, dropDate: e.target.value }))}
                    placeholder="2026-12-31T18:30:00Z"
                    className="w-full px-3 py-2 text-xs font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Items Badge Label
                  </label>
                  <input
                    type="text"
                    value={form.itemsCountLabel}
                    onChange={(e) => setForm((prev) => ({ ...prev, itemsCountLabel: e.target.value }))}
                    placeholder="14 PIECES"
                    className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Hero Heading
                  </label>
                  <input
                    type="text"
                    value={form.heroHeading}
                    onChange={(e) => setForm((prev) => ({ ...prev, heroHeading: e.target.value }))}
                    placeholder="Optional display heading on collection page"
                    className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Sort Order
                  </label>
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
                  Story / Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Technical nylon outerwear meets graphic street culture..."
                  className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              {/* Media Uploaders */}
              <div className="space-y-4 pt-2 border-t border-outline-variant/30">
                <MediaUploader
                  type="image"
                  label="Banner Image"
                  value={form.bannerImageUrl}
                  onChange={(url) => setForm((prev) => ({ ...prev, bannerImageUrl: url }))}
                />
                <MediaUploader
                  type="video"
                  label="Ambient Banner Video (Optional)"
                  value={form.bannerVideoUrl}
                  onChange={(url) => setForm((prev) => ({ ...prev, bannerVideoUrl: url }))}
                />
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-6 p-4 rounded-lg bg-surface-container-low border border-outline-variant/30">
                <label className="flex items-center gap-2.5 text-sm text-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                    className="w-4 h-4 accent-primary"
                  />
                  <span>Published / Active on Storefront</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm text-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeaturedOnHome}
                    onChange={(e) => setForm((prev) => ({ ...prev, isFeaturedOnHome: e.target.checked }))}
                    className="w-4 h-4 accent-primary"
                  />
                  <span>Feature on Home / Collabs Section</span>
                </label>
              </div>

              {/* Product Curation Picker */}
              <div className="space-y-3 pt-2 border-t border-outline-variant/30">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-mono uppercase text-outline">
                    Curated Products ({form.products.length} selected)
                  </label>
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Filter catalog..."
                    className="px-2.5 py-1 text-xs bg-surface-container border border-outline-variant/40 rounded text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="max-h-56 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded bg-surface-container-low border border-outline-variant/30">
                  {filteredProducts.map((prod) => {
                    const selected = form.products.includes(prod._id);
                    return (
                      <label
                        key={prod._id}
                        className={`flex items-center gap-2.5 p-2 rounded border cursor-pointer text-xs transition-colors ${
                          selected
                            ? 'bg-primary-container/20 border-primary/50 text-on-surface'
                            : 'bg-surface-container border-outline-variant/20 text-on-surface-variant hover:border-outline-variant'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => handleToggleProduct(prod._id)}
                          className="accent-primary shrink-0"
                        />
                        {prod.images?.[0] && (
                          <img
                            src={prod.images[0]}
                            alt={prod.name}
                            className="w-8 h-9 object-cover rounded shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-medium truncate text-on-surface">{prod.name}</p>
                          <p className="font-mono text-[10px] text-outline">{prod.sku}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/30">
                <Button variant="secondary" onClick={() => setIsDrawerOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={isSaving}>
                  {editingItem ? 'Save Changes' : 'Create Collection'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
