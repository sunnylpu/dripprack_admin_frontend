import React, { useState, useEffect, useCallback } from 'react';
import {
  Sliders,
  Save,
  Plus,
  Trash2,
  Mail,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  IndianRupee,
  Megaphone,
  ShieldCheck,
  MapPin
} from 'lucide-react';
import { settingsApi } from './settingsApi.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';

export function StoreSettingsView() {
  const [settings, setSettings] = useState(null);
  const [subscribers, setSubscribers] = useState([]);
  const [activeTab, setActiveTab] = useState('general'); // 'general' | 'pricing' | 'contact' | 'subscribers'
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [settingsData, subsData] = await Promise.all([
        settingsApi.getSettings(),
        settingsApi.getNewsletterSubscribers().catch(() => [])
      ]);
      setSettings(settingsData);
      setSubscribers(Array.isArray(subsData) ? subsData : []);
    } catch (err) {
      setError(err?.message || 'Failed to load store settings');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!settings) return;
    setIsSaving(true);
    try {
      const payload = {
        brandName: settings.brandName,
        announcement: settings.announcement,
        marqueeItems: (settings.marqueeItems || []).filter((item) => item && item.trim()),
        trustBadges: (settings.trustBadges || []).filter((b) => b.title && b.title.trim()),
        editorial: settings.editorial,
        pricing: {
          displayCurrency: settings.pricing?.displayCurrency || 'INR',
          usdToInrRate: Number(settings.pricing?.usdToInrRate) || 85,
          freeShippingThresholdRupees: Number(settings.pricing?.freeShippingThresholdRupees ?? 1999),
          flatShippingFeeRupees: Number(settings.pricing?.flatShippingFeeRupees ?? 149)
        },
        storeInfo: settings.storeInfo,
        locations: (settings.locations || []).filter((l) => l.city && l.name && l.address)
      };

      const updated = await settingsApi.updateSettings(payload);
      setSettings(updated);
      showFeedback('success', 'Storefront global settings saved & synced!');
    } catch (err) {
      showFeedback('error', err?.message || 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading && !settings) {
    return <LoadingState message="LOADING STORE SETTINGS..." />;
  }

  if (error) {
    return <ErrorState title="Failed to Load Settings" message={error} onRetry={loadData} />;
  }

  const updateNested = (section, key, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...(prev?.[section] || {}),
        [key]: value
      }
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Store Settings & Global Copy"
        badge={settings?.brandName || 'DRIPRACK'}
        subtitle="Control top announcement banner, marquee ticker, trust badges, INR exchange rate & free shipping threshold, support contact details, studio locations, and newsletter subscribers."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={loadData}>
              Refresh
            </Button>
            {activeTab !== 'subscribers' && (
              <Button variant="primary" size="sm" icon={Save} isLoading={isSaving} onClick={handleSave}>
                Save All Settings
              </Button>
            )}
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

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-outline-variant/30 pb-3">
        {[
          { id: 'general', label: 'Announcement, Marquee & Copy', icon: Megaphone },
          { id: 'pricing', label: 'Currency & Shipping Rules', icon: IndianRupee },
          { id: 'contact', label: 'Contact, Trust Badges & Studios', icon: MapPin },
          { id: 'subscribers', label: `Drip Club Subscribers (${subscribers.length})`, icon: Mail }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-mono uppercase tracking-wider transition-colors ${
                active
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'subscribers' ? (
        <div className="bg-surface-container-low border border-outline-variant/30 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant/30 flex items-center justify-between">
            <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-on-surface">
              Newsletter & Drip Club Signups ({subscribers.length})
            </h3>
            <span className="text-xs font-mono text-outline">Code Issued: DRIP10</span>
          </div>
          {subscribers.length === 0 ? (
            <div className="p-10 text-center text-sm text-outline">
              No newsletter subscribers captured yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-outline-variant/30 bg-surface-container text-outline font-mono uppercase">
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Source</th>
                    <th className="py-3 px-4">Subscribed On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20">
                  {subscribers.map((sub) => (
                    <tr key={sub._id} className="hover:bg-surface-container/60">
                      <td className="py-3 px-4 font-mono text-on-surface">{sub.email}</td>
                      <td className="py-3 px-4 text-on-surface-variant">
                        {[sub.firstName, sub.lastName].filter(Boolean).join(' ') || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-outline">{sub.source || 'storefront_vip_club'}</td>
                      <td className="py-3 px-4 font-mono text-outline">
                        {sub.createdAt ? new Date(sub.createdAt).toLocaleDateString('en-IN') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {activeTab === 'general' && (
            <div className="space-y-6">
              {/* Brand & Announcement */}
              <div className="p-5 rounded-lg bg-surface-container-low border border-outline-variant/30 space-y-4">
                <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-on-surface flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-primary" /> Brand Identity & Top Announcement Bar
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">Brand Name</label>
                    <input
                      type="text"
                      value={settings?.brandName || ''}
                      onChange={(e) => setSettings((p) => ({ ...p, brandName: e.target.value }))}
                      className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">Announcement Text</label>
                    <input
                      type="text"
                      value={settings?.announcement?.text || ''}
                      onChange={(e) => updateNested('announcement', 'text', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">Announcement Click Link</label>
                  <input
                    type="text"
                    value={settings?.announcement?.link || ''}
                    onChange={(e) => updateNested('announcement', 'link', e.target.value)}
                    placeholder="/shop or /collections/fw26"
                    className="w-full px-3 py-2 text-xs font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                  />
                </div>
              </div>

              {/* Marquee Items */}
              <div className="p-5 rounded-lg bg-surface-container-low border border-outline-variant/30 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-on-surface">
                    Scrolling Marquee Ticker Items
                  </h3>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    icon={Plus}
                    onClick={() =>
                      setSettings((p) => ({ ...p, marqueeItems: [...(p.marqueeItems || []), 'NEW DROP LIVE'] }))
                    }
                  >
                    Add Ticker Item
                  </Button>
                </div>
                <div className="space-y-2.5">
                  {(settings?.marqueeItems || []).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const next = [...settings.marqueeItems];
                          next[idx] = e.target.value;
                          setSettings((p) => ({ ...p, marqueeItems: next }));
                        }}
                        className="flex-1 px-3 py-2 text-xs font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        icon={Trash2}
                        onClick={() => {
                          setSettings((p) => ({
                            ...p,
                            marqueeItems: p.marqueeItems.filter((_, i) => i !== idx)
                          }));
                        }}
                        aria-label="Delete ticker item"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Editorial Headlines */}
              <div className="p-5 rounded-lg bg-surface-container-low border border-outline-variant/30 space-y-4">
                <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-on-surface flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-primary" /> Editorial & Section Headers
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">Tagline</label>
                    <input
                      type="text"
                      value={settings?.editorial?.tagline || ''}
                      onChange={(e) => updateNested('editorial', 'tagline', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">Spotify Playlist Link</label>
                    <input
                      type="text"
                      value={settings?.editorial?.spotifyPlaylistUrl || ''}
                      onChange={(e) => updateNested('editorial', 'spotifyPlaylistUrl', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">Collabs Section Heading</label>
                    <input
                      type="text"
                      value={settings?.editorial?.collabsHeading || ''}
                      onChange={(e) => updateNested('editorial', 'collabsHeading', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">Collabs Subheading</label>
                    <input
                      type="text"
                      value={settings?.editorial?.collabsSubheading || ''}
                      onChange={(e) => updateNested('editorial', 'collabsSubheading', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">Instagram Wall Heading</label>
                    <input
                      type="text"
                      value={settings?.editorial?.instagramHeading || ''}
                      onChange={(e) => updateNested('editorial', 'instagramHeading', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">Instagram Handle</label>
                    <input
                      type="text"
                      value={settings?.editorial?.instagramHandle || ''}
                      onChange={(e) => updateNested('editorial', 'instagramHandle', e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div className="p-5 rounded-lg bg-surface-container-low border border-outline-variant/30 space-y-4">
              <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-on-surface flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-primary" /> INR Display Conversion & Shipping Thresholds
              </h3>
              <p className="text-xs text-outline">
                Base prices in MongoDB are stored in USD cents for payment gateway accuracy and converted automatically to crisp INR retail prices (ending in 9) across the Storefront, Cart, and Order totals.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    USD to INR Rate (1 USD = ₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={settings?.pricing?.usdToInrRate ?? 85}
                    onChange={(e) => updateNested('pricing', 'usdToInrRate', Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Free Shipping Threshold (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settings?.pricing?.freeShippingThresholdRupees ?? 1999}
                    onChange={(e) =>
                      updateNested('pricing', 'freeShippingThresholdRupees', Number(e.target.value))
                    }
                    className="w-full px-3 py-2 text-sm font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                    Standard Express Shipping (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settings?.pricing?.flatShippingFeeRupees ?? 149}
                    onChange={(e) =>
                      updateNested('pricing', 'flatShippingFeeRupees', Number(e.target.value))
                    }
                    className="w-full px-3 py-2 text-sm font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-6">
              {/* Support & Socials */}
              <div className="p-5 rounded-lg bg-surface-container-low border border-outline-variant/30 space-y-4">
                <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-on-surface">
                  Support & Social Links
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">Support Email</label>
                    <input
                      type="email"
                      value={settings?.storeInfo?.supportEmail || ''}
                      onChange={(e) => updateNested('storeInfo', 'supportEmail', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">
                      WhatsApp VIP Number (digits only)
                    </label>
                    <input
                      type="text"
                      value={settings?.storeInfo?.whatsappNumber || ''}
                      onChange={(e) => updateNested('storeInfo', 'whatsappNumber', e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">Instagram URL</label>
                    <input
                      type="text"
                      value={settings?.storeInfo?.socials?.instagram || ''}
                      onChange={(e) =>
                        setSettings((p) => ({
                          ...p,
                          storeInfo: {
                            ...p.storeInfo,
                            socials: { ...(p.storeInfo?.socials || {}), instagram: e.target.value }
                          }
                        }))
                      }
                      className="w-full px-3 py-2 text-xs font-mono bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-outline mb-1.5">Customer Hours</label>
                    <input
                      type="text"
                      value={settings?.storeInfo?.hours || ''}
                      onChange={(e) => updateNested('storeInfo', 'hours', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-surface-container border border-outline-variant/40 rounded text-on-surface"
                    />
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="p-5 rounded-lg bg-surface-container-low border border-outline-variant/30 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-on-surface flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-primary" /> Storefront Trust Pillars
                  </h3>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    icon={Plus}
                    onClick={() =>
                      setSettings((p) => ({
                        ...p,
                        trustBadges: [
                          ...(p.trustBadges || []),
                          { title: 'NEW BADGE', subtitle: 'Benefit subtitle', icon: 'ShieldCheck' }
                        ]
                      }))
                    }
                  >
                    Add Pillar
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(settings?.trustBadges || []).map((badge, idx) => (
                    <div key={idx} className="p-3 rounded bg-surface-container border border-outline-variant/30 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={badge.title}
                          onChange={(e) => {
                            const next = [...settings.trustBadges];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setSettings((p) => ({ ...p, trustBadges: next }));
                          }}
                          placeholder="Title"
                          className="flex-1 px-2.5 py-1.5 text-xs font-mono bg-surface border border-outline-variant/40 rounded text-on-surface"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setSettings((p) => ({
                              ...p,
                              trustBadges: p.trustBadges.filter((_, i) => i !== idx)
                            }))
                          }
                          className="text-xs text-error px-1.5"
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        value={badge.subtitle}
                        onChange={(e) => {
                          const next = [...settings.trustBadges];
                          next[idx] = { ...next[idx], subtitle: e.target.value };
                          setSettings((p) => ({ ...p, trustBadges: next }));
                        }}
                        placeholder="Subtitle"
                        className="w-full px-2.5 py-1.5 text-xs bg-surface border border-outline-variant/40 rounded text-on-surface"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Studio Locations */}
              <div className="p-5 rounded-lg bg-surface-container-low border border-outline-variant/30 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-on-surface">
                    Physical Studios & Pop-Ups
                  </h3>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    icon={Plus}
                    onClick={() =>
                      setSettings((p) => ({
                        ...p,
                        locations: [
                          ...(p.locations || []),
                          { city: 'Delhi', name: 'Hauz Khas Studio', address: 'Hauz Khas Village, New Delhi', hours: '11:00 – 20:00 IST' }
                        ]
                      }))
                    }
                  >
                    Add Location
                  </Button>
                </div>
                <div className="space-y-3">
                  {(settings?.locations || []).map((loc, idx) => (
                    <div key={idx} className="p-3 rounded bg-surface-container border border-outline-variant/30 grid grid-cols-1 md:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={loc.city}
                        onChange={(e) => {
                          const next = [...settings.locations];
                          next[idx] = { ...next[idx], city: e.target.value };
                          setSettings((p) => ({ ...p, locations: next }));
                        }}
                        placeholder="City"
                        className="px-2.5 py-1.5 text-xs bg-surface border border-outline-variant/40 rounded text-on-surface"
                      />
                      <input
                        type="text"
                        value={loc.name}
                        onChange={(e) => {
                          const next = [...settings.locations];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setSettings((p) => ({ ...p, locations: next }));
                        }}
                        placeholder="Studio Name"
                        className="px-2.5 py-1.5 text-xs bg-surface border border-outline-variant/40 rounded text-on-surface"
                      />
                      <input
                        type="text"
                        value={loc.address}
                        onChange={(e) => {
                          const next = [...settings.locations];
                          next[idx] = { ...next[idx], address: e.target.value };
                          setSettings((p) => ({ ...p, locations: next }));
                        }}
                        placeholder="Address"
                        className="px-2.5 py-1.5 text-xs bg-surface border border-outline-variant/40 rounded text-on-surface"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={loc.hours}
                          onChange={(e) => {
                            const next = [...settings.locations];
                            next[idx] = { ...next[idx], hours: e.target.value };
                            setSettings((p) => ({ ...p, locations: next }));
                          }}
                          placeholder="Hours"
                          className="flex-1 px-2.5 py-1.5 text-xs bg-surface border border-outline-variant/40 rounded text-on-surface"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setSettings((p) => ({
                              ...p,
                              locations: p.locations.filter((_, i) => i !== idx)
                            }))
                          }
                          className="text-xs text-error px-1.5"
                        >
                          Del
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" icon={Save} isLoading={isSaving}>
              Save Storefront Settings
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
