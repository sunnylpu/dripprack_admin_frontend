import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { useAdminTour } from '../tour/AdminTourProvider.jsx';
import { apiClient } from '../../lib/apiClient.js';
import { Menu, Search, Cloud, Shield, LogOut, HelpCircle } from 'lucide-react';

const QUICK_ROUTES = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Orders & Fulfillment', path: '/orders' },
  { label: 'Products Catalog', path: '/products' },
  { label: 'Storefront & Videos', path: '/storefront' },
  { label: 'Categories', path: '/categories' },
  { label: 'Collections & Collabs', path: '/collections' },
  { label: 'Projects & Lookbooks', path: '/projects' },
  { label: 'Store Settings & Subscribers', path: '/settings' },
  { label: 'Inventory', path: '/inventory' },
  { label: 'Audit Logs', path: '/audit-logs' }
];

export function Topbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const tour = useAdminTour();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    apiClient
      .healthCheck()
      .then(() => {
        if (active) setApiStatus('online');
      })
      .catch(() => {
        if (active) setApiStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const matches = query.trim()
    ? QUICK_ROUTES.filter((r) => r.label.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <header
      data-tour="topbar-bar"
      className="h-16 fixed top-0 right-0 left-0 lg:left-64 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant/30 z-30 flex items-center justify-between px-4 sm:px-6"
    >
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 -ml-1 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-md lg:hidden transition-colors"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Quick Module Jump Search */}
        <div className="relative hidden sm:flex items-center w-64 md:w-80">
          <Search className="w-4 h-4 text-outline/60 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={query}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 150)}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && matches[0]) {
                navigate(matches[0].path);
                setQuery('');
              }
            }}
            placeholder="Jump to module (products, collabs, settings)..."
            className="w-full h-9 pl-9 pr-14 rounded bg-surface-container-low border border-outline-variant/30 text-xs font-mono text-on-surface placeholder:text-outline/60 focus:outline-none focus:border-primary"
          />
          <div className="absolute right-2.5 flex items-center gap-0.5 pointer-events-none text-[10px] font-mono text-outline/70 bg-surface-container px-1.5 py-0.5 rounded border border-outline-variant/30">
            <span>JUMP</span>
          </div>
          {isFocused && matches.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-surface-container-low border border-outline-variant/40 rounded shadow-xl z-50 overflow-hidden">
              {matches.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onMouseDown={() => {
                    navigate(item.path);
                    setQuery('');
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-mono text-on-surface hover:bg-primary-container hover:text-on-primary-container transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-mono ${
            apiStatus === 'online'
              ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
              : apiStatus === 'offline'
                ? 'bg-error-container/20 border-error/40 text-error'
                : 'bg-surface-container border-outline-variant/30 text-outline'
          }`}
        >
          <Cloud className="w-3.5 h-3.5" />
          <span className="hidden xs:inline uppercase tracking-wider text-[11px]">
            {apiStatus === 'online' ? 'API LIVE' : apiStatus === 'offline' ? 'OFFLINE' : 'SYNCING'}
          </span>
        </div>

        {/* Replay Admin Tour Button */}
        {tour && (
          <button
            type="button"
            onClick={() => tour.startTour()}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-primary-container/25 hover:bg-primary-container/40 border border-primary/40 text-primary text-xs font-mono transition-colors"
            title="Start Admin Panel Guided Tour"
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline uppercase tracking-wider text-[11px] font-semibold">
              Panel Guide
            </span>
          </button>
        )}

        {/* Role Security Badge */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container border border-outline-variant/30 text-on-surface-variant text-xs font-mono">
          <Shield className="w-3.5 h-3.5 text-primary" />
          <span className="text-[11px] uppercase tracking-wide">
            RBAC: {user?.role || 'ADMIN'}
          </span>
        </div>

        {/* Quick Sign Out Action */}
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-body text-outline hover:text-error hover:bg-error-container/20 border border-transparent hover:border-error/30 rounded transition-colors"
          title="Sign out of admin session"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
}

