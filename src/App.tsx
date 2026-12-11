/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Track, PaymentConfig, Order } from './types';
import {
  getStoredTracks,
  saveStoredTracks,
  getStoredPaymentConfig,
  saveStoredPaymentConfig,
  getStoredOrders,
  saveStoredOrders,
  exportBackupJson,
  importBackupJson,
  resetAllData,
} from './utils/storage';
import {
  apiFetchTracks,
  apiFetchPaymentConfig,
  apiFetchOrders,
  apiSubmitOrder,
  getLocalLikedTrackIds,
  saveLocalLikedTrackId,
  apiToggleLike,
  apiRecordPlay,
} from './utils/api';
import { audioEngine } from './utils/audioSynth';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TrackCard } from './components/TrackCard';
import { BottomPlayer } from './components/BottomPlayer';
import { PaymentModal } from './components/PaymentModal';
import { OrderStatusModal } from './components/OrderStatusModal';
import { AdminPanel } from './components/AdminPanel';
import { CloudflareGuideModal } from './components/CloudflareGuideModal';
import { ContactModal } from './components/ContactModal';
import { LicenseModal } from './components/LicenseModal';
import { LegalPage } from './components/LegalPage';
import { Footer } from './components/Footer';
import { LicensesPdfViewerPage } from './components/LicensesPdfViewerPage';
import { FeaturedPackCards } from './components/FeaturedPackCards';
import { CREEM_CONFIG, getTrackCreemLink } from './config/creem';
import { Music, Disc3, Sparkles, Heart, Flame, ArrowUpDown } from 'lucide-react';

function isLicensesPdfPage(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return path === '/licenses' || params.get('view') === 'licenses';
}

function getInitialViewFromPath(): 'store' | 'admin' | 'privacy' | 'terms' {
  if (typeof window === 'undefined') return 'store';
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  if (path === '/privacy') return 'privacy';
  if (path === '/terms') return 'terms';
  if (path === '/admin') return 'admin';
  return 'store';
}

export default function App() {
  if (isLicensesPdfPage()) {
    return <LicensesPdfViewerPage />;
  }
  return <StoreApp />;
}

function StoreApp() {
  // Application Data State
  const [tracks, setTracks] = useState<Track[]>(() => getStoredTracks());
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>(() => getStoredPaymentConfig());
  const [orders, setOrders] = useState<Order[]>(() => getStoredOrders());

  // User Likes & Sorting State
  const [likedTrackIds, setLikedTrackIds] = useState<Set<string>>(() => getLocalLikedTrackIds());
  const [sortBy, setSortBy] = useState<'featured' | 'popular' | 'likes' | 'priceAsc' | 'priceDesc'>('featured');

  // Views & Modals
  const [activeView, setActiveView] = useState<'store' | 'admin' | 'privacy' | 'terms'>(() => getInitialViewFromPath());
  const [selectedTrackForBuy, setSelectedTrackForBuy] = useState<Track | null>(null);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);
  const [licenseModalTab, setLicenseModalTab] = useState<'released' | 'unreleased'>('released');
  const [trackingOrderId, setTrackingOrderId] = useState<string | undefined>(undefined);

  const navigateTo = (view: 'store' | 'admin' | 'privacy' | 'terms') => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      const targetPath = view === 'privacy' ? '/privacy' : view === 'terms' ? '/terms' : view === 'admin' ? '/admin' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setActiveView(getInitialViewFromPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleOpenLicenses = (tab?: 'released' | 'unreleased') => {
    if (tab) setLicenseModalTab(tab);
    setIsLicenseModalOpen(true);
  };

  // Store Filtering & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('all');

  // Audio Playback Engine State
  const [audioState, setAudioState] = useState({
    isPlaying: false,
    isLoading: false,
    currentTime: 0,
    duration: 30,
    trackId: null as string | null,
  });
  const [volume, setVolume] = useState(0.8);

  // Subscribe to Audio Engine events
  useEffect(() => {
    const unsubscribe = audioEngine.subscribe((state) => {
      setAudioState({ ...state });
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // Fetch initial tracks, payment config and orders from backend API (D1 / Server)
  useEffect(() => {
    let mounted = true;

    async function loadBackendData() {
      try {
        const [fetchedTracks, fetchedConfig, fetchedOrders] = await Promise.all([
          apiFetchTracks(),
          apiFetchPaymentConfig(),
          apiFetchOrders(),
        ]);

        if (!mounted) return;

        if (fetchedTracks && fetchedTracks.length > 0) {
          setTracks(fetchedTracks);
          saveStoredTracks(fetchedTracks);
        }
        if (fetchedConfig) {
          setPaymentConfig(fetchedConfig);
          saveStoredPaymentConfig(fetchedConfig);
        }
        if (fetchedOrders && fetchedOrders.length > 0) {
          setOrders(fetchedOrders);
          saveStoredOrders(fetchedOrders);
        }
      } catch (err) {
        console.warn('Backend sync in progress:', err);
      }
    }

    loadBackendData();

    return () => {
      mounted = false;
    };
  }, []);

  // Currently playing track object
  const currentPlayingTrack = useMemo(() => {
    if (!audioState.trackId) return null;
    return tracks.find((t) => t.id === audioState.trackId) || null;
  }, [audioState.trackId, tracks]);

  // Extract all unique tags
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    tracks.forEach((t) => {
      t.tags?.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }, [tracks]);

  // Specific counts for Inédites (Unreleased) vs Released and categories
  const unreleasedTracks = useMemo(() => tracks.filter((t) => (t.status || '').toLowerCase() === 'unreleased'), [tracks]);
  const releasedTracks = useMemo(() => tracks.filter((t) => (t.status || '').toLowerCase() !== 'unreleased'), [tracks]);
  const instrumentalsTracks = useMemo(
    () =>
      tracks.filter(
        (t) =>
          Boolean(t.creemInstrumentalUrl) ||
          t.stems?.some((s) => s.type === 'instrumental') ||
          (t.category || '').toLowerCase() === 'instrumentale' ||
          t.tags?.some((tag) => tag.toLowerCase().includes('instrument'))
      ),
    [tracks]
  );
  const acapellaTracks = useMemo(
    () =>
      tracks.filter(
        (t) =>
          Boolean(t.creemAcapellaUrl) ||
          t.stems?.some((s) => s.type === 'acapella') ||
          (t.category || '').toLowerCase() === 'accapella' ||
          t.tags?.some((tag) => tag.toLowerCase().includes('acap') || tag.toLowerCase().includes('accap'))
      ),
    [tracks]
  );
  const frenchTracks = useMemo(() => tracks.filter((t) => (t.category || '').toLowerCase() === 'francais' || t.tags?.some(tag => tag.toLowerCase().includes('francais') || tag.toLowerCase().includes('french'))), [tracks]);
  const englishTracks = useMemo(() => tracks.filter((t) => (t.category || '').toLowerCase() === 'anglais' || t.tags?.some(tag => tag.toLowerCase().includes('anglais') || tag.toLowerCase().includes('english'))), [tracks]);

  // Filtered & Sorted tracks
  const filteredTracks = useMemo(() => {
    const list = tracks.filter((t) => {
      let matchesTag = false;
      if (selectedTag === 'all') {
        matchesTag = true;
      } else if (selectedTag === 'favorites') {
        matchesTag = likedTrackIds.has(t.id);
      } else if (selectedTag === 'unreleased') {
        matchesTag = (t.status || '').toLowerCase() === 'unreleased';
      } else if (selectedTag === 'released') {
        matchesTag = (t.status || '').toLowerCase() !== 'unreleased';
      } else if (selectedTag === 'instrumentals') {
        matchesTag =
          Boolean(t.creemInstrumentalUrl) ||
          Boolean(t.stems?.some((s) => s.type === 'instrumental')) ||
          (t.category || '').toLowerCase() === 'instrumentale' ||
          Boolean(t.tags?.some((tag) => tag.toLowerCase().includes('instrument')));
      } else if (selectedTag === 'acapella') {
        matchesTag =
          Boolean(t.creemAcapellaUrl) ||
          Boolean(t.stems?.some((s) => s.type === 'acapella')) ||
          (t.category || '').toLowerCase() === 'accapella' ||
          Boolean(t.tags?.some((tag) => tag.toLowerCase().includes('acap') || tag.toLowerCase().includes('accap')));
      } else if (selectedTag === 'french') {
        matchesTag = (t.category || '').toLowerCase() === 'francais' || t.tags?.some(tag => tag.toLowerCase().includes('francais') || tag.toLowerCase().includes('french'));
      } else if (selectedTag === 'english') {
        matchesTag = (t.category || '').toLowerCase() === 'anglais' || t.tags?.some(tag => tag.toLowerCase().includes('anglais') || tag.toLowerCase().includes('english'));
      } else {
        matchesTag = !!t.tags?.some((tag) => tag.toLowerCase() === selectedTag.toLowerCase());
      }

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.bpm.toString().includes(q) ||
        t.key.toLowerCase().includes(q) ||
        t.tags?.some((tag) => tag.toLowerCase().includes(q));

      return matchesTag && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') {
        return (b.plays || 0) - (a.plays || 0);
      }
      if (sortBy === 'likes') {
        return (b.likes || 0) - (a.likes || 0);
      }
      if (sortBy === 'priceAsc') {
        return a.price - b.price;
      }
      if (sortBy === 'priceDesc') {
        return b.price - a.price;
      }
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });
  }, [tracks, selectedTag, searchQuery, likedTrackIds, sortBy]);

  // Likes Handler
  const handleToggleLike = async (track: Track) => {
    const isCurrentlyLiked = likedTrackIds.has(track.id);
    const newSet = saveLocalLikedTrackId(track.id, !isCurrentlyLiked);
    setLikedTrackIds(newSet);

    setTracks((prev) =>
      prev.map((t) => {
        if (t.id === track.id) {
          const delta = !isCurrentlyLiked ? 1 : -1;
          return { ...t, likes: Math.max(0, (t.likes || 0) + delta) };
        }
        return t;
      })
    );

    await apiToggleLike(track.id, !isCurrentlyLiked);
  };

  // Audio Handlers with Play count recording
  const handleTogglePlay = (track: Track) => {
    const wasSameAndPlaying = audioState.trackId === track.id && audioState.isPlaying;
    // Call audioEngine.playTrack FIRST synchronously inside the user click gesture for instant Chrome PC playback
    audioEngine.playTrack(track);

    if (!wasSameAndPlaying) {
      setTimeout(() => {
        setTracks((prev) =>
          prev.map((t) => (t.id === track.id ? { ...t, plays: (t.plays || 0) + 1 } : t))
        );
        apiRecordPlay(track.id).catch(() => {});
      }, 0);
    }
  };

  const handleSeek = (seconds: number) => {
    audioEngine.seek(seconds);
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    audioEngine.setVolume(newVol);
  };

  const handleSubmitOrder = () => {
    if (!selectedTrackForBuy) return;
    const creemLink = getTrackCreemLink(selectedTrackForBuy);
    if (creemLink?.url) {
      const a = document.createElement('a');
      a.href = creemLink.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  // Admin Data Updaters
  const handleUpdateTracks = (newTracks: Track[]) => {
    setTracks(newTracks);
    saveStoredTracks(newTracks);
  };

  const handleUpdatePaymentConfig = (newConfig: PaymentConfig) => {
    setPaymentConfig(newConfig);
    saveStoredPaymentConfig(newConfig);
  };

  const handleUpdateOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    saveStoredOrders(newOrders);
  };

  const handleExportBackup = () => {
    const jsonStr = exportBackupJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FALLEN75_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (jsonStr: string) => {
    const success = importBackupJson(jsonStr);
    if (success) {
      setTracks(getStoredTracks());
      setPaymentConfig(getStoredPaymentConfig());
      setOrders(getStoredOrders());
    }
    return success;
  };

  const handleResetData = () => {
    resetAllData();
    setTracks(getStoredTracks());
    setPaymentConfig(getStoredPaymentConfig());
    setOrders(getStoredOrders());
  };

  const handleViewOrder = (orderId: string) => {
    setTrackingOrderId(orderId);
    setIsOrdersModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#090a0f] text-neutral-100 flex flex-col font-['Plus_Jakarta_Sans'] selection:bg-amber-500 selection:text-black">
      {/* Header Navigation */}
      <Navbar
        activeView={activeView}
        onNavigate={navigateTo}
        onOpenGuide={() => setIsGuideModalOpen(true)}
        onOpenContact={() => setIsContactModalOpen(true)}
        onOpenLicenses={() => handleOpenLicenses('released')}
        orders={orders}
      />

      {/* Main View Router */}
      {activeView === 'privacy' || activeView === 'terms' ? (
        <LegalPage page={activeView} onNavigate={navigateTo} />
      ) : activeView === 'admin' ? (
        <main className="flex-1">
          <AdminPanel
            tracks={tracks}
            paymentConfig={paymentConfig}
            orders={orders}
            onUpdateTracks={handleUpdateTracks}
            onUpdatePaymentConfig={handleUpdatePaymentConfig}
            onUpdateOrders={handleUpdateOrders}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onResetData={handleResetData}
            onOpenStore={() => navigateTo('store')}
          />
        </main>
      ) : (
        <main className="flex-1 pb-32">
          {/* Public Store Hero Banner */}
          <Hero
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedTag={selectedTag}
            onTagSelect={setSelectedTag}
            availableTags={availableTags}
            totalTracks={tracks.length}
            unreleasedCount={unreleasedTracks.length}
            releasedCount={releasedTracks.length}
            instrumentalsCount={instrumentalsTracks.length}
            acapellaCount={acapellaTracks.length}
            frenchCount={frenchTracks.length}
            englishCount={englishTracks.length}
            likedCount={likedTrackIds.size}
            onOpenContact={() => setIsContactModalOpen(true)}
          />

          {/* Beats Grid Catalogue */}
          <section id="catalogue" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-black text-white tracking-wide flex items-center gap-2">
                  <span>Beat Catalog</span>
                  {selectedTag === 'favorites' && (
                    <span className="text-sm font-semibold text-red-400 bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/20">
                      ♥ My Favorites ({likedTrackIds.size})
                    </span>
                  )}
                </h2>
                <p className="text-xs text-neutral-400 mt-1">
                  Stream studio previews live and purchase licenses via Creem Checkout. {CREEM_CONFIG.checkoutNote}
                </p>
              </div>

              {/* Sorting and count controls */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5 bg-[#12141f] border border-neutral-800 rounded-xl px-2.5 py-1 text-xs">
                  <ArrowUpDown className="h-3.5 w-3.5 text-amber-400" />
                  <span className="text-neutral-400 text-[11px] font-medium hidden sm:inline">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="featured" className="bg-[#12141f] text-white">⭐ Featured (HOT)</option>
                    <option value="popular" className="bg-[#12141f] text-white">🎧 Most Played</option>
                    <option value="likes" className="bg-[#12141f] text-white">❤️ Most Liked</option>
                    <option value="priceAsc" className="bg-[#12141f] text-white">💰 Price: Low to High</option>
                    <option value="priceDesc" className="bg-[#12141f] text-white">💎 Price: High to Low</option>
                  </select>
                </div>

                <span className="text-xs font-mono text-neutral-400 bg-neutral-900 px-3 py-1.5 rounded-xl border border-neutral-800">
                  {filteredTracks.length} beat{filteredTracks.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Featured Pack & Lifetime License Cards (Top of Catalog, Before Song List) */}
            <FeaturedPackCards />

            {filteredTracks.length === 0 ? (
              <div className="text-center py-20 rounded-3xl border border-neutral-800 bg-[#0f111a] p-8 space-y-3">
                <Disc3 className="h-12 w-12 mx-auto text-amber-500 opacity-40 animate-spin" />
                <h3 className="text-lg font-bold text-white">
                  {selectedTag === 'favorites' ? 'No favorite tracks yet' : 'No tracks found'}
                </h3>
                <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                  {selectedTag === 'favorites'
                    ? 'Click the heart icon on any beat card to save your favorite tracks here.'
                    : `No beats match "${searchQuery || selectedTag}". Try adjusting your filters or browse the full catalog.`}
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedTag('all');
                  }}
                  className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-black hover:bg-amber-400 transition-all cursor-pointer"
                >
                  Show all tracks
                </button>
              </div>
            ) : selectedTag === 'all' && !searchQuery ? (
              <div className="space-y-12">
                {/* SECTION 1: UNRELEASED */}
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-emerald-900/20 border border-emerald-500/40">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 text-lg font-black border border-emerald-500/40">
                        🟢
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-black text-white font-['Plus_Jakarta_Sans']">
                            Unreleased Beats
                          </h3>
                          <span className="rounded-full bg-emerald-400/20 text-emerald-300 font-mono text-xs px-2.5 py-0.5 font-extrabold border border-emerald-400/30">
                            {unreleasedTracks.length} Tracks
                          </span>
                        </div>
                        <p className="text-xs text-emerald-200/80 mt-0.5">
                          Never distributed, never released • <strong className="text-emerald-300 font-mono">WAV {CREEM_CONFIG.products.wavUnreleased.priceFormatted}</strong> • <strong className="text-amber-300 font-mono">10-Track Pack {CREEM_CONFIG.products.pack.priceFormatted}</strong> • <strong className="text-purple-300 font-mono">Permanent {CREEM_CONFIG.products.permanent.priceFormatted}</strong>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenLicenses('unreleased')}
                        className="rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-3.5 py-2 text-xs font-bold transition-all cursor-pointer shrink-0"
                      >
                        📄 Unreleased License ({CREEM_CONFIG.products.wavUnreleased.priceFormatted})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedTag('unreleased')}
                        className="self-start sm:self-auto rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-2 text-xs font-bold transition-all shadow-md cursor-pointer shrink-0"
                      >
                        View Unreleased Only ({unreleasedTracks.length})
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {unreleasedTracks.map((track) => (
                      <TrackCard
                        key={track.id}
                        track={track}
                        isPlaying={audioState.isPlaying && audioState.trackId === track.id}
                        isLoading={audioState.isLoading && audioState.trackId === track.id}
                        currentTime={audioState.trackId === track.id ? audioState.currentTime : 0}
                        duration={audioState.trackId === track.id ? audioState.duration : 30}
                        isLiked={likedTrackIds.has(track.id)}
                        onTogglePlay={handleTogglePlay}
                        onToggleLike={handleToggleLike}
                        onBuy={(t) => setSelectedTrackForBuy(t)}
                        onOpenLicenses={handleOpenLicenses}
                      />
                    ))}
                  </div>
                </div>

                {/* SECTION 2: RELEASED */}
                <div className="space-y-6 pt-4 border-t border-neutral-800/80">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-rose-950/60 to-rose-900/20 border border-rose-500/40">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400 text-lg font-black border border-rose-500/40">
                        🔴
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-black text-white font-['Plus_Jakarta_Sans']">
                            Released Catalog
                          </h3>
                          <span className="rounded-full bg-rose-400/20 text-rose-300 font-mono text-xs px-2.5 py-0.5 font-extrabold border border-rose-400/30">
                            {releasedTracks.length} Tracks
                          </span>
                        </div>
                        <p className="text-xs text-rose-200/80 mt-0.5">
                          Already distributed tracks • <strong className="text-amber-300 font-mono">MP3 {CREEM_CONFIG.products.releasedMp3.priceFormatted}</strong> • <strong className="text-emerald-300 font-mono">WAV {CREEM_CONFIG.products.wavUnreleased.priceFormatted}</strong> • <strong className="text-amber-200 font-mono">10-Track Pack {CREEM_CONFIG.products.pack.priceFormatted}</strong> • <strong className="text-purple-300 font-mono">Permanent {CREEM_CONFIG.products.permanent.priceFormatted}</strong>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenLicenses('released')}
                        className="rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 px-3.5 py-2 text-xs font-bold transition-all cursor-pointer shrink-0"
                      >
                        📄 Released License ({CREEM_CONFIG.products.releasedMp3.priceFormatted})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedTag('released')}
                        className="self-start sm:self-auto rounded-xl bg-rose-500 hover:bg-rose-400 text-white px-4 py-2 text-xs font-bold transition-all shadow-md cursor-pointer shrink-0"
                      >
                        View Released Only ({releasedTracks.length})
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {releasedTracks.map((track) => (
                      <TrackCard
                        key={track.id}
                        track={track}
                        isPlaying={audioState.isPlaying && audioState.trackId === track.id}
                        isLoading={audioState.isLoading && audioState.trackId === track.id}
                        currentTime={audioState.trackId === track.id ? audioState.currentTime : 0}
                        duration={audioState.trackId === track.id ? audioState.duration : 30}
                        isLiked={likedTrackIds.has(track.id)}
                        onTogglePlay={handleTogglePlay}
                        onToggleLike={handleToggleLike}
                        onBuy={(t) => setSelectedTrackForBuy(t)}
                        onOpenLicenses={handleOpenLicenses}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTracks.map((track) => (
                  <TrackCard
                    key={track.id}
                    track={track}
                    isPlaying={audioState.isPlaying && audioState.trackId === track.id}
                    isLoading={audioState.isLoading && audioState.trackId === track.id}
                    currentTime={audioState.trackId === track.id ? audioState.currentTime : 0}
                    duration={audioState.trackId === track.id ? audioState.duration : 30}
                    isLiked={likedTrackIds.has(track.id)}
                    onTogglePlay={handleTogglePlay}
                    onToggleLike={handleToggleLike}
                    onBuy={(t) => setSelectedTrackForBuy(t)}
                    onOpenLicenses={handleOpenLicenses}
                  />
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {/* Footer (visible on every page) */}
      <Footer
        onOpenAdmin={() => navigateTo('admin')}
        onOpenOrders={() => {
          setTrackingOrderId(undefined);
          setIsOrdersModalOpen(true);
        }}
        onOpenContact={() => setIsContactModalOpen(true)}
        onOpenLicenses={() => handleOpenLicenses('released')}
        onNavigateLegal={(page) => navigateTo(page)}
        config={paymentConfig}
      />

      {/* Persistent Bottom Audio Player */}
      {currentPlayingTrack && (
        <BottomPlayer
          track={currentPlayingTrack}
          isPlaying={audioState.isPlaying}
          isLoading={audioState.isLoading}
          currentTime={audioState.currentTime}
          duration={audioState.duration}
          volume={volume}
          isLiked={likedTrackIds.has(currentPlayingTrack.id)}
          onToggleLike={handleToggleLike}
          onTogglePlay={() => audioEngine.toggleCurrent()}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onBuy={(t) => setSelectedTrackForBuy(t)}
          onClose={() => audioEngine.stop()}
        />
      )}

      {/* Payment Checkout Modal */}
      {selectedTrackForBuy && (
        <PaymentModal
          track={selectedTrackForBuy}
          paymentConfig={paymentConfig}
          isOpen={true}
          onClose={() => setSelectedTrackForBuy(null)}
          onSubmitOrder={handleSubmitOrder}
          onViewOrder={(orderId) => {
            setSelectedTrackForBuy(null);
            handleViewOrder(orderId);
          }}
          onOpenLicenses={handleOpenLicenses}
        />
      )}

      {/* Order Status & Download Modal */}
      <OrderStatusModal
        isOpen={isOrdersModalOpen}
        onClose={() => setIsOrdersModalOpen(false)}
        orders={orders}
        tracks={tracks}
        initialOrderId={trackingOrderId}
      />

      {/* Cloudflare & GitHub Deployment Guide Modal */}
      <CloudflareGuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
      />

      {/* Official Studio & Contact Modal */}
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        config={paymentConfig}
      />

      {/* Official 2 Licenses Terms & Comparative Rights Modal */}
      <LicenseModal
        isOpen={isLicenseModalOpen}
        onClose={() => setIsLicenseModalOpen(false)}
        initialTab={licenseModalTab}
      />
    </div>
  );
}
