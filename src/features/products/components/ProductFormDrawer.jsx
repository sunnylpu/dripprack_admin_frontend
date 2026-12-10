import React, { useState, useEffect } from 'react';
import { validateProductForm } from '../productValidation.js';
import { categoryApi } from '../../categories/categoryApi.js';
import { productApi } from '../productApi.js';
import { formatCentsToDecimalInput, parseCurrencyToCents, formatStorefrontInr } from '../../../lib/formatters.js';
import { apiClient } from '../../../lib/apiClient.js';
import { Button } from '../../../components/ui/Button.jsx';
import { Input } from '../../../components/ui/Input.jsx';
import { MediaUploader } from '../../../components/common/MediaUploader.jsx';
import {
  X,
  Plus,
  Trash2,
  AlertCircle,
  Layers,
  Info,
  UploadCloud,
  Loader2,
  ChevronDown,
  ChevronUp,
  Check
} from 'lucide-react';

const BADGE_OPTIONS = [
  { value: '', label: 'No Badge' },
  { value: 'BESTSELLER', label: 'BESTSELLER' },
  { value: 'NEW_ARRIVAL', label: 'NEW ARRIVAL' },
  { value: 'JUST_RESTOCKED', label: 'JUST RESTOCKED' },
  { value: 'LIMITED_EDITION', label: 'LIMITED EDITION' },
  { value: 'ARCHIVE', label: 'ARCHIVE' }
];

const DEFAULT_SIZE_ROWS = [
  ['S', '58 cm', '68 cm', '52 cm'],
  ['M', '61 cm', '71 cm', '55 cm'],
  ['L', '64 cm', '74 cm', '58 cm'],
  ['XL', '67 cm', '77 cm', '61 cm']
];

export function ProductFormDrawer({ isOpen, onClose, productToEdit, onSave }) {
  const isEditing = Boolean(productToEdit?._id);

  // Core Form states
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [badge, setBadge] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('draft');
  const [lowStockThreshold, setLowStockThreshold] = useState(5);
  const [images, setImages] = useState([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Extended Editorial & Media States
  const [secondaryHoverImage, setSecondaryHoverImage] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [modelSpecsText, setModelSpecsText] = useState('');
  const [details, setDetails] = useState({
    temperatureRating: '',
    composition: '',
    careInstructions: '',
    origin: ''
  });
  const [measurementCols, setMeasurementCols] = useState(['Size', 'Chest Width', 'Length', 'Shoulder']);
  const [measurementRows, setMeasurementRows] = useState([]);
  const [styledWith, setStyledWith] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [showExtendedEditorial, setShowExtendedEditorial] = useState(false);

  // Reference Data
  const [activeCategories, setActiveCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);

  // Feedback states
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setIsLoadingCategories(true);
    categoryApi
      .getActiveCategories()
      .then((cats) => {
        if (isMounted) setActiveCategories(cats || []);
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsLoadingCategories(false);
      });

    productApi
      .getAdminProducts({ limit: 50 })
      .then((res) => {
        if (isMounted) setAllProducts(res?.products || res?.data || []);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (productToEdit) {
      setSku(productToEdit.sku || '');
      setName(productToEdit.name || '');
      setSlug(productToEdit.slug || '');
      setSubtitle(productToEdit.subtitle || '');
      setBadge(productToEdit.badge || '');
      const catId = typeof productToEdit.category === 'object' && productToEdit.category !== null
        ? productToEdit.category._id
        : productToEdit.category || '';
      setCategory(catId);
      setPrice(formatCentsToDecimalInput(productToEdit.priceCents));
      setCompareAtPrice(
        productToEdit.compareAtPriceCents !== null && productToEdit.compareAtPriceCents !== undefined
          ? formatCentsToDecimalInput(productToEdit.compareAtPriceCents)
          : ''
      );
      setSize(productToEdit.attributes?.size || '');
      setColor(productToEdit.attributes?.color || '');
      setDescription(productToEdit.description || '');
      setStatus(productToEdit.status || 'draft');
      setLowStockThreshold(productToEdit.lowStockThreshold ?? 5);
      setImages(Array.isArray(productToEdit.images) ? [...productToEdit.images] : []);
      setSecondaryHoverImage(productToEdit.secondaryHoverImage || '');
      setVideoUrl(productToEdit.videoUrl || '');
      setModelSpecsText(
        Array.isArray(productToEdit.modelSpecs) ? productToEdit.modelSpecs.join('\n') : ''
      );
      setDetails({
        temperatureRating: productToEdit.details?.temperatureRating || '',
        composition: productToEdit.details?.composition || '',
        careInstructions: productToEdit.details?.careInstructions || '',
        origin: productToEdit.details?.origin || ''
      });
      setMeasurementCols(
        productToEdit.measurementTable?.columns?.length
          ? productToEdit.measurementTable.columns
          : ['Size', 'Chest Width', 'Length', 'Shoulder']
      );
      setMeasurementRows(
        Array.isArray(productToEdit.measurementTable?.rows)
          ? productToEdit.measurementTable.rows.map((r) => [...r])
          : []
      );
      setStyledWith(
        (productToEdit.styledWith || []).map((item) => (typeof item === 'object' ? item._id : item))
      );
      setRelatedProducts(
        (productToEdit.relatedProducts || []).map((item) => (typeof item === 'object' ? item._id : item))
      );
    } else {
      setSku('');
      setName('');
      setSlug('');
      setSubtitle('');
      setBadge('NEW_ARRIVAL');
      setCategory('');
      setPrice('');
      setCompareAtPrice('');
      setSize('S, M, L, XL');
      setColor('');
      setDescription('');
      setStatus('draft');
      setLowStockThreshold(5);
      setImages([]);
      setSecondaryHoverImage('');
      setVideoUrl('');
      setModelSpecsText('');
      setDetails({ temperatureRating: '', composition: '', careInstructions: '', origin: '' });
      setMeasurementCols(['Size', 'Chest Width', 'Length', 'Shoulder']);
      setMeasurementRows([]);
      setStyledWith([]);
      setRelatedProducts([]);
    }
    setNewImageUrl('');
    setFieldErrors({});
    setServerError('');
  }, [productToEdit, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, isSubmitting]);

  if (!isOpen) return null;

  const previewInrPrice = (() => {
    try {
      if (!price) return null;
      const cents = parseCurrencyToCents(price);
      return formatStorefrontInr(cents);
    } catch {
      return null;
    }
  })();

  const handleAddImage = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('https://')) {
      setFieldErrors((prev) => ({ ...prev, images: 'Image URL must use secure HTTPS protocol' }));
      return;
    }
    if (images.length >= 10) {
      setFieldErrors((prev) => ({ ...prev, images: 'Maximum of 10 image URLs allowed per product' }));
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setNewImageUrl('');
    setFieldErrors((prev) => ({ ...prev, images: undefined }));
  };

  const handleRemoveImage = (indexToRemove) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleUploadProductImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (images.length >= 10) {
      setFieldErrors((prev) => ({ ...prev, images: 'Maximum of 10 image assets allowed per product' }));
      return;
    }
    setIsUploadingImage(true);
    setFieldErrors((prev) => ({ ...prev, images: undefined }));
    try {
      const data = await apiClient.upload(file);
      if (data?.url) {
        setImages((prev) => [...prev, data.url]);
      } else {
        throw new Error('Upload succeeded but no image URL was returned');
      }
    } catch (err) {
      setFieldErrors((prev) => ({ ...prev, images: err.message || 'Image upload failed' }));
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  };

  const toggleProductRelation = (list, setList, productId) => {
    if (list.includes(productId)) {
      setList(list.filter((id) => id !== productId));
    } else {
      setList([...list, productId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (isSubmitting) return;

    const modelSpecs = modelSpecsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const cleanDetails = {};
    if (details.temperatureRating.trim()) cleanDetails.temperatureRating = details.temperatureRating.trim();
    if (details.composition.trim()) cleanDetails.composition = details.composition.trim();
    if (details.careInstructions.trim()) cleanDetails.careInstructions = details.careInstructions.trim();
    if (details.origin.trim()) cleanDetails.origin = details.origin.trim();

    const { isValid, errors, parsedPayload } = validateProductForm(
      {
        sku,
        name,
        slug,
        subtitle,
        badge,
        category,
        price,
        compareAtPrice,
        size,
        color,
        description,
        status,
        lowStockThreshold,
        images,
        secondaryHoverImage,
        videoUrl,
        modelSpecs,
        details: cleanDetails,
        measurementTable: measurementRows.length > 0 ? { columns: measurementCols, rows: measurementRows } : { columns: [], rows: [] },
        styledWith,
        relatedProducts
      },
      isEditing
    );

    if (!isValid) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave(parsedPayload, productToEdit?._id);
      onClose();
    } catch (err) {
      setServerError(err.message || 'Failed to save product. Please check your inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const otherProducts = allProducts.filter((p) => p._id !== productToEdit?._id);

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-background/80 backdrop-blur-sm flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-drawer-title"
        className="w-full max-w-2xl bg-surface-container-lowest border-l border-outline-variant/30 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200"
      >
        {/* Drawer Header */}
        <div className="h-16 px-6 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center text-primary border border-outline-variant/30">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 id="product-drawer-title" className="font-headline font-bold text-base text-on-surface">
                {isEditing ? 'Edit Product Catalog & Lookbook Media' : 'Create New Product'}
              </h3>
              <p className="font-mono text-[11px] text-outline">
                {isEditing ? `SKU: ${productToEdit.sku}` : 'FULL CATALOG, MEDIA, SIZING & CROSS-SELL CONTROLS'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-outline hover:text-on-surface rounded hover:bg-surface-container transition-colors"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Server Error Alert */}
        {serverError && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-error-container/20 border border-error/30 flex items-start gap-2.5 text-xs font-mono text-error shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {!isEditing && (
            <div className="p-3 bg-surface-container-low border border-outline-variant/20 rounded-lg flex items-start gap-2.5 text-xs font-body text-outline">
              <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-on-surface">Initial Inventory Notice:</strong> New products are created with 0 physical stock. Add stock in Inventory &amp; Movements before publishing.
              </p>
            </div>
          )}

          {/* Product Identity */}
          <div className="space-y-4">
            <h4 className="font-mono text-xs text-primary uppercase tracking-wider font-semibold">
              Product Identity
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="SKU Identifier"
                required={!isEditing}
                value={sku}
                onChange={(e) => {
                  setSku(e.target.value.toUpperCase());
                  if (fieldErrors.sku) setFieldErrors((prev) => ({ ...prev, sku: undefined }));
                }}
                placeholder="e.g. DRIP-HOODIE-BLK-M"
                error={fieldErrors.sku}
                helperText="Uppercase alphanumeric with hyphens"
              />

              <Input
                label="Product Name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="e.g. Heavyweight Boxy Hoodie"
                error={fieldErrors.name}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Subtitle / Colorway Tagline"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. Washed Black Mineral"
                error={fieldErrors.subtitle}
              />

              <div>
                <label className="block text-xs font-mono text-on-surface-variant uppercase tracking-wider mb-1">
                  Product Card Badge
                </label>
                <select
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className="w-full h-10 px-3 rounded bg-surface-container-low border border-outline-variant/30 text-xs font-body text-on-surface focus:outline-none focus:border-primary"
                >
                  {BADGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="URL Slug (Optional)"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value.toLowerCase());
                  if (fieldErrors.slug) setFieldErrors((prev) => ({ ...prev, slug: undefined }));
                }}
                placeholder="Auto-generated if blank"
                error={fieldErrors.slug}
              />

              <div>
                <label className="block text-xs font-mono text-on-surface-variant uppercase tracking-wider mb-1">
                  Category <span className="text-error">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    if (fieldErrors.category) setFieldErrors((prev) => ({ ...prev, category: undefined }));
                  }}
                  className={`w-full h-10 px-3 rounded bg-surface-container-low border text-xs font-body text-on-surface focus:outline-none focus:border-primary transition-colors cursor-pointer ${
                    fieldErrors.category ? 'border-error' : 'border-outline-variant/30'
                  }`}
                >
                  <option value="">Select an active category...</option>
                  {activeCategories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name} ({cat.slug})
                    </option>
                  ))}
                </select>
                {fieldErrors.category && (
                  <span className="font-mono text-xs text-error mt-1 block">{fieldErrors.category}</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-on-surface-variant uppercase tracking-wider mb-1">
                Description <span className="text-error">*</span>
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (fieldErrors.description) setFieldErrors((prev) => ({ ...prev, description: undefined }));
                }}
                placeholder="Detailed garment specifications, fabric weight, fit notes..."
                className={`w-full p-3 rounded bg-surface-container-low border text-xs font-body text-on-surface placeholder:text-outline/60 focus:outline-none focus:border-primary transition-colors ${
                  fieldErrors.description ? 'border-error' : 'border-outline-variant/30'
                }`}
              />
              {fieldErrors.description && (
                <span className="font-mono text-xs text-error mt-1 block">{fieldErrors.description}</span>
              )}
            </div>
          </div>

          {/* Pricing Section with Live Storefront INR Preview */}
          <div className="space-y-4 pt-4 border-t border-outline-variant/20">
            <div className="flex items-center justify-between">
              <h4 className="font-mono text-xs text-primary uppercase tracking-wider font-semibold">
                Pricing Configuration (Base USD → Storefront INR ₹)
              </h4>
              {previewInrPrice && (
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                  Storefront Display: {previewInrPrice}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Selling Price (USD Base)"
                required
                type="text"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  if (fieldErrors.price) setFieldErrors((prev) => ({ ...prev, price: undefined }));
                }}
                placeholder="e.g. 95.00"
                error={fieldErrors.price}
                helperText={previewInrPrice ? `Auto-converts to ${previewInrPrice} on client site` : 'Base USD price (multiplied by ₹85 rate on Storefront)'}
              />

              <Input
                label="Compare-At Price (USD Optional)"
                type="text"
                value={compareAtPrice}
                onChange={(e) => {
                  setCompareAtPrice(e.target.value);
                  if (fieldErrors.compareAtPrice) setFieldErrors((prev) => ({ ...prev, compareAtPrice: undefined }));
                }}
                placeholder="e.g. 129.00"
                error={fieldErrors.compareAtPrice}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Primary Size Label"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="e.g. SIZE 2 or S–XL"
                error={fieldErrors.size}
              />
              <Input
                label="Color / Wash"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. WASHED BLACK"
                error={fieldErrors.color}
              />
            </div>
          </div>

          {/* Product Photos & Hover / Runway Video */}
          <div className="space-y-4 pt-4 border-t border-outline-variant/20">
            <div className="flex items-center justify-between">
              <h4 className="font-mono text-xs text-primary uppercase tracking-wider font-semibold">
                Product Gallery Images (Max 10)
              </h4>
              <span className="font-mono text-[11px] text-outline">{images.length} / 10 ASSETS</span>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="https://example.com/images/item-front.jpg"
                className="flex-1 px-3 py-2 rounded bg-surface-container-low border border-outline-variant/30 text-xs font-mono text-on-surface placeholder:text-outline/60 focus:outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={handleAddImage}
                disabled={images.length >= 10 || !newImageUrl.trim()}
                className="px-3 py-2 bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 rounded text-xs font-mono text-on-surface disabled:opacity-40 transition-colors flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add URL</span>
              </button>

              <label className={`px-3 py-2 bg-primary hover:bg-primary/90 text-on-primary rounded text-xs font-mono transition-colors flex items-center gap-1.5 cursor-pointer ${
                images.length >= 10 || isUploadingImage ? 'opacity-40 pointer-events-none' : ''
              }`}>
                {isUploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
                <span>{isUploadingImage ? 'Uploading...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={images.length >= 10 || isUploadingImage}
                  onChange={handleUploadProductImage}
                  className="hidden"
                />
              </label>
            </div>
            {fieldErrors.images && <span className="font-mono text-xs text-error block">{fieldErrors.images}</span>}

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {images.map((imgUrl, idx) => (
                  <div key={idx} className="relative group rounded-lg overflow-hidden border border-outline-variant/30 aspect-square bg-surface-container-low">
                    <img src={imgUrl} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1.5 right-1.5 p-1 rounded bg-background/80 text-error hover:bg-error hover:text-on-error transition-colors"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    {idx === 0 && (
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-background/80 text-[10px] font-mono text-primary font-bold">
                        PRIMARY
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <MediaUploader
                type="image"
                label="Secondary Hover Pose Image (Optional)"
                value={secondaryHoverImage}
                onChange={setSecondaryHoverImage}
                helperText="Shown when shopper hovers over product card"
              />
              <MediaUploader
                type="video"
                label="Product Video / Runway Clip (Optional)"
                value={videoUrl}
                onChange={setVideoUrl}
                helperText="Played on Product Detail Page gallery"
              />
            </div>
          </div>

          {/* Extended Editorial, Sizing Chart & Cross-Sells Accordion */}
          <div className="pt-4 border-t border-outline-variant/20 space-y-4">
            <button
              type="button"
              onClick={() => setShowExtendedEditorial((prev) => !prev)}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-surface-container-low border border-outline-variant/30 text-left hover:bg-surface-container transition-colors"
            >
              <div>
                <span className="font-mono text-xs text-primary font-semibold uppercase block">
                  Size Chart, Fabric Specs, Model Fit &amp; Outfit Pairing
                </span>
                <span className="text-[11px] text-outline">
                  Configure PDP measurement matrix, care details, and &ldquo;Styled With&rdquo; items
                </span>
              </div>
              {showExtendedEditorial ? <ChevronUp className="w-4 h-4 text-outline" /> : <ChevronDown className="w-4 h-4 text-outline" />}
            </button>

            {showExtendedEditorial && (
              <div className="space-y-4 p-4 rounded-lg bg-surface-container-low/60 border border-outline-variant/20">
                <div>
                  <label className="block text-xs font-mono text-outline mb-1">
                    Model Specifications (One per line)
                  </label>
                  <textarea
                    rows={2}
                    value={modelSpecsText}
                    onChange={(e) => setModelSpecsText(e.target.value)}
                    placeholder="Uma is 5ft 5 and wears SIZE 1&#10;Ray is 6ft 0 and wears SIZE 2"
                    className="w-full p-2.5 rounded bg-surface-container border border-outline-variant/40 text-xs font-mono text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Composition"
                    value={details.composition}
                    onChange={(e) => setDetails({ ...details, composition: e.target.value })}
                    placeholder="e.g. 100% Organic Cotton (520 GSM)"
                  />
                  <Input
                    label="Origin"
                    value={details.origin}
                    onChange={(e) => setDetails({ ...details, origin: e.target.value })}
                    placeholder="e.g. Crafted in Seoul"
                  />
                  <Input
                    label="Care Instructions"
                    value={details.careInstructions}
                    onChange={(e) => setDetails({ ...details, careInstructions: e.target.value })}
                    placeholder="e.g. Cold gentle wash. Dry flat."
                  />
                  <Input
                    label="Temperature / Weight Note"
                    value={details.temperatureRating}
                    onChange={(e) => setDetails({ ...details, temperatureRating: e.target.value })}
                    placeholder="e.g. ALL SEASON HEAVYWEIGHT"
                  />
                </div>

                {/* Size Chart Builder */}
                <div className="space-y-2 pt-2 border-t border-outline-variant/20">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-mono text-outline uppercase">
                      Available Sizes &amp; Measurements ({measurementRows.length} rows)
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setMeasurementRows(DEFAULT_SIZE_ROWS.map((r) => [...r]))}
                        className="px-2 py-1 text-[10px] font-mono bg-surface-container border border-outline-variant/30 rounded hover:border-primary text-primary"
                      >
                        Load S–XL Preset
                      </button>
                      <button
                        type="button"
                        onClick={() => setMeasurementRows((prev) => [...prev, ['NEW SIZE', '-', '-', '-']])}
                        className="px-2 py-1 text-[10px] font-mono bg-surface-container border border-outline-variant/30 rounded hover:text-on-surface"
                      >
                        + Add Row
                      </button>
                    </div>
                  </div>
                  {measurementRows.map((row, rIdx) => (
                    <div key={rIdx} className="grid grid-cols-5 gap-1.5 items-center">
                      {row.map((cell, cIdx) => (
                        <input
                          key={cIdx}
                          type="text"
                          value={cell}
                          onChange={(e) => {
                            const next = measurementRows.map((r) => [...r]);
                            next[rIdx][cIdx] = e.target.value;
                            setMeasurementRows(next);
                          }}
                          className="px-2 py-1 rounded bg-surface-container border border-outline-variant/30 text-[11px] font-mono text-on-surface"
                        />
                      ))}
                      <button
                        type="button"
                        onClick={() => setMeasurementRows(measurementRows.filter((_, i) => i !== rIdx))}
                        className="p-1 text-error hover:bg-error/10 rounded justify-self-end"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Styled With Multi-select */}
                {otherProducts.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-outline-variant/20">
                    <label className="block text-xs font-mono text-outline uppercase">
                      Styled With / Complete the Look ({styledWith.length} selected)
                    </label>
                    <div className="max-h-36 overflow-y-auto space-y-1 p-2 rounded bg-surface-container border border-outline-variant/30">
                      {otherProducts.map((p) => {
                        const selected = styledWith.includes(p._id);
                        return (
                          <div
                            key={p._id}
                            onClick={() => toggleProductRelation(styledWith, setStyledWith, p._id)}
                            className={`p-1.5 rounded flex items-center justify-between cursor-pointer text-xs ${
                              selected ? 'bg-primary/15 text-on-surface' : 'hover:bg-surface-container-high text-outline'
                            }`}
                          >
                            <span className="truncate">{p.name} ({p.sku})</span>
                            {selected && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Operational Settings */}
          <div className="space-y-4 pt-4 border-t border-outline-variant/20">
            <h4 className="font-mono text-xs text-primary uppercase tracking-wider font-semibold">
              Operational Settings
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-on-surface-variant uppercase tracking-wider mb-1">
                  Product Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full h-10 px-3 rounded bg-surface-container-low border border-outline-variant/30 text-xs font-body text-on-surface focus:outline-none focus:border-primary transition-colors cursor-pointer"
                >
                  <option value="draft">Draft (Private in admin)</option>
                  <option value="published">Published (Visible in storefront)</option>
                  <option value="archived">Archived (Retired SKU)</option>
                </select>
              </div>

              <Input
                label="Low Stock Threshold"
                type="number"
                min="0"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                placeholder="5"
                error={fieldErrors.lowStockThreshold}
              />
            </div>
          </div>
        </form>

        {/* Drawer Footer */}
        <div className="h-16 px-6 bg-surface-container-low border-t border-outline-variant/30 flex items-center justify-end gap-3 shrink-0">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleSubmit}
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            {isEditing ? 'Save Product Changes' : 'Create Product'}
          </Button>
        </div>
      </div>
    </div>
  );
}
