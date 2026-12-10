import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  Film,
  Check,
  AlertCircle,
  ExternalLink,
  Plus,
  Trash2,
  Instagram,
  Star
} from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { MediaUploader } from '../../components/common/MediaUploader.jsx';
import { sectionApi } from './sectionApi.js';
import { categoryApi } from '../categories/categoryApi.js';
import { productApi } from '../products/productApi.js';
import { formatStorefrontInr } from '../../lib/formatters.js';

const STOREFRONT_BASE_URL = (
  import.meta.env.VITE_STOREFRONT_URL || 'https://dripprack-store.vercel.app'
).replace(/\/+$/, '');

const SECTION_TYPE_OPTIONS = [
  'HERO_VIDEO',
  'VIDEO_BANNER',
  'SHOP_THE_LOOK',
  'PRODUCT_FEED',
  'CAROUSEL',
  'CATEGORY_GRID',
  'IMAGE_BANNER',
  'INSTAGRAM_WALL',
  'COLLABS',
  'NEWSLETTER'
];

export function SectionEditDrawer({ isOpen, onClose, section, onSaved }) {
  const isNew = Boolean(section?.isNew);

  const [formData, setFormData] = useState({
    sectionKey: '',
    sectionName: '',
    sectionType: 'VIDEO_BANNER',
    page: 'home',
    sortOrder: 1,
    placementNotice: '',
    isActive: true,
    media: {
      videoUrl: '',
      posterUrl: '',
      imageUrl: '',
      secondaryImageUrl: ''
    },
    content: {
      heading: '',
      subheading: '',
      caption: '',
      badge: ''
    },
    cta: {
      text: '',
      link: '',
      style: 'white'
    },
    curation: {
      category: '',
      products: [],
      modelSpecs: ''
    },
    items: []
  });

  const [categories, setCategories] = useState([]);
  const [availableProducts, setAvailableProducts] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (section) {
      setFormData({
        sectionKey: section.sectionKey || '',
        sectionName: section.sectionName || '',
        sectionType: section.sectionType || 'VIDEO_BANNER',
        page: section.page || 'home',
        sortOrder: section.sortOrder ?? 1,
        placementNotice: section.placementNotice || 'Custom homepage editorial placement',
        isActive: section.isActive ?? true,
        media: {
          videoUrl: section.media?.videoUrl || '',
          posterUrl: section.media?.posterUrl || '',
          imageUrl: section.media?.imageUrl || '',
          secondaryImageUrl: section.media?.secondaryImageUrl || ''
        },
        content: {
          heading: section.content?.heading || '',
          subheading: section.content?.subheading || '',
          caption: section.content?.caption || '',
          badge: section.content?.badge || ''
        },
        cta: {
          text: section.cta?.text || '',
          link: section.cta?.link || '',
          style: section.cta?.style || 'white'
        },
        curation: {
          category: section.curation?.category?._id || section.curation?.category || '',
          products: (section.curation?.products || []).map((p) => (typeof p === 'object' ? p._id : p)),
          modelSpecs: section.curation?.modelSpecs || ''
        },
        items: Array.isArray(section.items) ? section.items.map((it) => ({ ...it })) : []
      });
      setError(null);
    }
  }, [section]);

  useEffect(() => {
    if (isOpen) {
      categoryApi.getActiveCategories().then((cats) => setCategories(cats || [])).catch(() => {});
      productApi.getAdminProducts({ limit: 50 }).then((res) => {
        setAvailableProducts(res?.products || res?.data || []);
      }).catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen || !section) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        sectionName: formData.sectionName.trim(),
        sectionType: formData.sectionType,
        page: formData.page,
        sortOrder: Number(formData.sortOrder),
        placementNotice: formData.placementNotice.trim() || 'Homepage editorial placement',
        isActive: formData.isActive,
        media: {
          videoUrl: formData.media.videoUrl?.trim() || null,
          posterUrl: formData.media.posterUrl?.trim() || null,
          imageUrl: formData.media.imageUrl?.trim() || null,
          secondaryImageUrl: formData.media.secondaryImageUrl?.trim() || null
        },
        content: {
          heading: formData.content.heading?.trim() || null,
          subheading: formData.content.subheading?.trim() || null,
          caption: formData.content.caption?.trim() || null,
          badge: formData.content.badge?.trim() || null
        },
        cta: {
          text: formData.cta.text?.trim() || null,
          link: formData.cta.link?.trim() || null,
          style: formData.cta.style || 'white'
        },
        curation: {
          category: formData.curation.category || null,
          products: formData.curation.products || [],
          modelSpecs: formData.curation.modelSpecs?.trim() || null
        },
        items: formData.items || []
      };

      if (isNew) {
        payload.sectionKey = formData.sectionKey.trim().toLowerCase();
        const created = await sectionApi.createSection(payload);
        onSaved(created, true);
      } else {
        const updated = await sectionApi.updateSection(section._id, payload);
        onSaved(updated, false);
      }
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to save section. Please verify URLs and required fields.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleProductSelection = (productId) => {
    setFormData((prev) => {
      const current = prev.curation.products;
      const exists = current.includes(productId);
      return {
        ...prev,
        curation: {
          ...prev.curation,
          products: exists ? current.filter((id) => id !== productId) : [...current, productId]
        }
      };
    });
  };

  const addWallItem = (type = 'video') => {
    const newItem =
      type === 'video'
        ? {
            id: `ig-${Date.now()}`,
            type: 'video',
            username: '@dripprack_fam',
            caption: '',
            src: '',
            poster: '',
            likes: '1.2k'
          }
        : {
            id: `ig-${Date.now()}`,
            type: 'review',
            username: '@customer',
            name: 'Verified Customer',
            rating: 5,
            verified: true,
            photo: '',
            quote: '',
            productTagged: ''
          };
    setFormData((prev) => ({ ...prev, items: [...(prev.items || []), newItem] }));
  };

  const updateWallItem = (idx, field, val) => {
    setFormData((prev) => {
      const next = [...(prev.items || [])];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, items: next };
    });
  };

  const removeWallItem = (idx) => {
    setFormData((prev) => ({
      ...prev,
      items: (prev.items || []).filter((_, i) => i !== idx)
    }));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-2xl bg-surface-container-lowest border-l border-outline-variant/30 flex flex-col h-full shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-6 border-b border-outline-variant/20 flex items-start justify-between bg-surface-container-low/40">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 font-bold">
                {isNew ? 'NEW SECTION' : `ORDER #${String(formData.sortOrder).padStart(2, '0')}`}
              </span>
              <span className="font-mono text-xs text-outline uppercase tracking-wider">
                {formData.sectionType}
              </span>
            </div>
            <h2 className="font-headline text-lg font-bold text-on-surface">
              {isNew ? 'Create Storefront Section' : formData.sectionName}
            </h2>
            {!isNew && (
              <p className="font-mono text-xs text-outline mt-0.5">
                key: <code className="text-on-surface font-semibold">{formData.sectionKey}</code>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-outline hover:text-on-surface hover:bg-surface-container rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Storefront Location Notice Callout */}
        {!isNew && (
          <div className="mx-6 mt-4 p-4 rounded-lg bg-surface-container border border-outline-variant/40 flex items-start gap-3">
            <div className="p-2 rounded bg-primary/10 text-primary shrink-0 mt-0.5">
              <Film className="w-4 h-4" />
            </div>
            <div className="text-xs">
              <span className="font-headline font-bold uppercase tracking-wider text-on-surface block mb-0.5">
                Storefront Section Placement Notice
              </span>
              <p className="text-on-surface-variant font-body leading-relaxed">
                {formData.placementNotice}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <a
                  href={`${STOREFRONT_BASE_URL}/#${formData.sectionKey}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-primary hover:underline font-semibold"
                >
                  <span>View on Live Storefront</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3 bg-error-container/20 border border-error/30 rounded text-error text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section Core Details */}
          <div className="space-y-4">
            <h3 className="font-headline text-xs font-bold text-outline uppercase tracking-wider border-b border-outline-variant/20 pb-2">
              General Settings
            </h3>

            {isNew && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Unique Section Key"
                  value={formData.sectionKey}
                  onChange={(e) => setFormData({ ...formData, sectionKey: e.target.value })}
                  placeholder="e.g. home_instagram_wall"
                  required
                />
                <div>
                  <label className="block text-xs font-mono text-outline mb-1">Section Type</label>
                  <select
                    value={formData.sectionType}
                    onChange={(e) => setFormData({ ...formData, sectionType: e.target.value })}
                    className="w-full h-10 bg-surface-container border border-outline-variant/40 rounded-lg px-3 text-xs text-on-surface font-mono"
                  >
                    {SECTION_TYPE_OPTIONS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-mono text-outline mb-1">Section Display Name</label>
                <Input
                  value={formData.sectionName}
                  onChange={(e) => setFormData({ ...formData, sectionName: e.target.value })}
                  placeholder="e.g. Hero Video Loop"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-outline mb-1">Sort Order</label>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: e.target.value })}
                  required
                />
              </div>
            </div>

            {isNew && (
              <Input
                label="Placement Notice"
                value={formData.placementNotice}
                onChange={(e) => setFormData({ ...formData, placementNotice: e.target.value })}
                placeholder="Where this section appears on the homepage"
                required
              />
            )}

            <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low border border-outline-variant/30">
              <div>
                <span className="text-xs font-headline font-semibold text-on-surface block">
                  Storefront Visibility
                </span>
                <span className="text-[11px] text-outline">
                  When toggled OFF, this section is completely hidden on the client storefront.
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-surface-container peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>

          {/* Media & Video Streaming Controls (Shown for visual media sections) */}
          {formData.sectionType !== 'INSTAGRAM_WALL' && (
            <div className="space-y-5">
              <h3 className="font-headline text-xs font-bold text-outline uppercase tracking-wider border-b border-outline-variant/20 pb-2 flex items-center justify-between">
                <span>Media Assets &amp; Video Streams</span>
                {formData.media.videoUrl && (
                  <span className="text-[10px] text-primary font-mono lowercase flex items-center gap-1">
                    <Play className="w-3 h-3 fill-current" /> Live Video Stream Attached
                  </span>
                )}
              </h3>

              <MediaUploader
                type="video"
                label="Ambient Video Stream (.mp4, .webm, .mov)"
                value={formData.media.videoUrl}
                onChange={(url) => setFormData({
                  ...formData,
                  media: { ...formData.media, videoUrl: url }
                })}
                helperText="Upload an MP4/WebM video or paste a CDN URL. If attached on Shop the Look or Image banners, it overrides the static photo."
                recommended="MP4/WebM under 15–25MB (H.264 recommended for fast mobile streaming)"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <MediaUploader
                  type="image"
                  label="Video Poster Fallback Image"
                  value={formData.media.posterUrl}
                  onChange={(url) => setFormData({
                    ...formData,
                    media: { ...formData.media, posterUrl: url }
                  })}
                  helperText="Poster displayed before video playback starts."
                  recommended="JPG/WebP up to 20MB"
                />

                <MediaUploader
                  type="image"
                  label="Primary Editorial Look Image"
                  value={formData.media.imageUrl}
                  onChange={(url) => setFormData({
                    ...formData,
                    media: { ...formData.media, imageUrl: url }
                  })}
                  helperText="Primary photo when no video stream is attached."
                  recommended="JPG/PNG/WebP up to 20MB"
                />
              </div>
            </div>
          )}

          {/* Instagram Wall Items Editor */}
          {formData.sectionType === 'INSTAGRAM_WALL' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-outline-variant/20 pb-2">
                <div className="flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-primary" />
                  <h3 className="font-headline text-xs font-bold text-outline uppercase tracking-wider">
                    Instagram Wall Reels &amp; Customer Reviews ({formData.items?.length || 0})
                  </h3>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => addWallItem('video')}
                    className="px-2.5 py-1 rounded bg-primary text-on-primary text-[11px] font-mono font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Reel
                  </button>
                  <button
                    type="button"
                    onClick={() => addWallItem('review')}
                    className="px-2.5 py-1 rounded bg-surface-container border border-outline-variant/40 text-on-surface text-[11px] font-mono font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Review
                  </button>
                </div>
              </div>

              {(formData.items || []).map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-4 rounded-lg bg-surface-container-low border border-outline-variant/30 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-primary uppercase">
                      Tile #{idx + 1} — {item.type === 'video' ? '9:16 Video Reel' : 'Verified Buyer Review'}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeWallItem(idx)}
                      className="p-1 text-error hover:bg-error/10 rounded"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Instagram Handle (@username)"
                      value={item.username || ''}
                      onChange={(e) => updateWallItem(idx, 'username', e.target.value)}
                      placeholder="@aarav.m"
                    />
                    {item.type === 'video' ? (
                      <Input
                        label="Likes Badge"
                        value={item.likes || ''}
                        onChange={(e) => updateWallItem(idx, 'likes', e.target.value)}
                        placeholder="4.2k"
                      />
                    ) : (
                      <Input
                        label="Customer Full Name"
                        value={item.name || ''}
                        onChange={(e) => updateWallItem(idx, 'name', e.target.value)}
                        placeholder="Tanvi Kapoor"
                      />
                    )}
                  </div>

                  {item.type === 'video' ? (
                    <>
                      <MediaUploader
                        type="video"
                        label="Vertical 9:16 Video Clip"
                        value={item.src || ''}
                        onChange={(url) => updateWallItem(idx, 'src', url)}
                      />
                      <MediaUploader
                        type="image"
                        label="Reel Thumbnail Poster"
                        value={item.poster || ''}
                        onChange={(url) => updateWallItem(idx, 'poster', url)}
                      />
                      <Input
                        label="Reel Caption"
                        value={item.caption || ''}
                        onChange={(e) => updateWallItem(idx, 'caption', e.target.value)}
                        placeholder="Fall drop outerwear styling in Mumbai..."
                      />
                    </>
                  ) : (
                    <>
                      <MediaUploader
                        type="image"
                        label="Customer Avatar Photo"
                        value={item.photo || ''}
                        onChange={(url) => updateWallItem(idx, 'photo', url)}
                      />
                      <div>
                        <label className="block text-xs font-mono text-outline mb-1">Review Quote</label>
                        <textarea
                          rows={2}
                          value={item.quote || ''}
                          onChange={(e) => updateWallItem(idx, 'quote', e.target.value)}
                          className="w-full bg-surface-container border border-outline-variant/40 rounded p-2 text-xs text-on-surface"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          label="Tagged Product Name"
                          value={item.productTagged || ''}
                          onChange={(e) => updateWallItem(idx, 'productTagged', e.target.value)}
                          placeholder="520 GSM Boxy Hoodie"
                        />
                        <div>
                          <label className="block text-xs font-mono text-outline mb-1">Star Rating</label>
                          <select
                            value={item.rating || 5}
                            onChange={(e) => updateWallItem(idx, 'rating', Number(e.target.value))}
                            className="w-full h-10 bg-surface-container border border-outline-variant/40 rounded px-2 text-xs text-on-surface font-mono"
                          >
                            {[5, 4, 3].map((r) => (
                              <option key={r} value={r}>{r} Stars</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Editorial Content */}
          <div className="space-y-4">
            <h3 className="font-headline text-xs font-bold text-outline uppercase tracking-wider border-b border-outline-variant/20 pb-2">
              Editorial Typography &amp; Copy
            </h3>

            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-mono text-outline mb-1">Headline Text</label>
                <Input
                  value={formData.content.heading}
                  onChange={(e) => setFormData({
                    ...formData,
                    content: { ...formData.content, heading: e.target.value }
                  })}
                  placeholder="e.g. FALL / WINTER 2026"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-outline mb-1">Eyebrow / Badge</label>
                <Input
                  value={formData.content.badge}
                  onChange={(e) => setFormData({
                    ...formData,
                    content: { ...formData.content, badge: e.target.value }
                  })}
                  placeholder="e.g. LOOK 01"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-outline mb-1">Subheading / Description</label>
              <textarea
                value={formData.content.subheading}
                onChange={(e) => setFormData({
                  ...formData,
                  content: { ...formData.content, subheading: e.target.value }
                })}
                rows={3}
                placeholder="Architectural drapery and raw Japanese denim engineered between Montreal and Seoul."
                className="w-full bg-surface-container border border-outline-variant/40 rounded-lg p-3 text-xs text-on-surface focus:outline-none focus:border-primary font-body"
              />
            </div>
          </div>

          {/* Call to Action (CTA) */}
          <div className="space-y-4">
            <h3 className="font-headline text-xs font-bold text-outline uppercase tracking-wider border-b border-outline-variant/20 pb-2">
              Call To Action (CTA Button)
            </h3>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-mono text-outline mb-1">Button Label</label>
                <Input
                  value={formData.cta.text}
                  onChange={(e) => setFormData({
                    ...formData,
                    cta: { ...formData.cta, text: e.target.value }
                  })}
                  placeholder="e.g. SHOP NOW"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-mono text-outline mb-1">Target URL / Route</label>
                <Input
                  value={formData.cta.link}
                  onChange={(e) => setFormData({
                    ...formData,
                    cta: { ...formData.cta, link: e.target.value }
                  })}
                  placeholder="e.g. /collections/jackets or /shop"
                />
              </div>
            </div>
          </div>

          {/* Curation & Outfit Products */}
          {(formData.sectionType === 'SHOP_THE_LOOK' ||
            formData.sectionType === 'CAROUSEL' ||
            formData.sectionType === 'PRODUCT_FEED') && (
            <div className="space-y-4">
              <h3 className="font-headline text-xs font-bold text-outline uppercase tracking-wider border-b border-outline-variant/20 pb-2">
                Curated Products &amp; Outfitting
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-outline mb-1">Category Link</label>
                  <select
                    value={formData.curation.category}
                    onChange={(e) => setFormData({
                      ...formData,
                      curation: { ...formData.curation, category: e.target.value }
                    })}
                    className="w-full bg-surface-container border border-outline-variant/40 rounded-lg p-2.5 text-xs text-on-surface font-body"
                  >
                    <option value="">None (Custom Selection)</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-outline mb-1">Model Fit / Specs</label>
                  <Input
                    value={formData.curation.modelSpecs}
                    onChange={(e) => setFormData({
                      ...formData,
                      curation: { ...formData.curation, modelSpecs: e.target.value }
                    })}
                    placeholder="e.g. Uma is 5'5 wearing Size 1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-outline mb-2">
                  Select Products to Showcase ({formData.curation.products.length} selected)
                </label>
                <div className="max-h-52 overflow-y-auto space-y-1.5 p-2 bg-surface-container-low rounded-lg border border-outline-variant/30">
                  {availableProducts.map((p) => {
                    const isSelected = formData.curation.products.includes(p._id);
                    return (
                      <div
                        key={p._id}
                        onClick={() => toggleProductSelection(p._id)}
                        className={`p-2 rounded flex items-center justify-between cursor-pointer text-xs transition-colors ${
                          isSelected
                            ? 'bg-primary/10 border border-primary/30 text-on-surface'
                            : 'hover:bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {p.images?.[0] ? (
                            <img src={p.images[0]} alt="" className="w-7 h-9 object-cover rounded bg-neutral-900" />
                          ) : (
                            <div className="w-7 h-9 bg-neutral-800 rounded flex items-center justify-center text-[10px]">
                              DR
                            </div>
                          )}
                          <div className="truncate">
                            <span className="font-medium text-on-surface block truncate">{p.name}</span>
                            <span className="font-mono text-[10px] text-outline">
                              {formatStorefrontInr(p.priceCents)} (${(p.priceCents / 100).toFixed(2)}) &bull; {p.sku}
                            </span>
                          </div>
                        </div>

                        <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-primary border-primary text-black' : 'border-outline-variant'
                        }`}>
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Footer Actions */}
        <div className="p-4 border-t border-outline-variant/20 bg-surface-container-low/60 flex items-center justify-between">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-2"
          >
            {isSubmitting ? 'Saving Changes...' : isNew ? 'Create Section' : 'Save Section'}
          </Button>
        </div>
      </div>
    </div>
  );
}
