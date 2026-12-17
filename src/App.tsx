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
import { ProductCard } from './components/ProductCard';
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
import {
  CREEM_CONFIG,
  getTrackCreemLink,
  getTrackStemButtons,
  resolveTrackStemPreviewUrls,
  resolveCreemStoreUrl,
} from './config/creem';
import {
  Disc3,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Store,
  ExternalLink,
} from 'lucide-react';

type ProductSectionId =
  | 'complete_songs'
  | 'instrumentals'
  | 'acapellas'
  | 'released_2'
  | 'stems_midi';

const JUST_DROPPED_ORDER = [
  'i still feel you',
  'forever starts tonight',
  'living on a prayer',
];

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

  // Store Filtering, Search & 5-Section Collapse State (4 visible per section by default)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('all');
  const [expandedSections, setExpandedSections] = useState<Record<ProductSectionId, boolean>>({
    complete_songs: false,
    instrumentals: false,
    acapellas: false,
    released_2: false,
    stems_midi: false,
  });

  const toggleSection = (sectionId: ProductSectionId) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  // Audio Playback Engine State
  const [audioState, setAudioState] = useState({
    isPlaying: false,
    isLoading: false,
    currentTime: 0,
    duration: 30,
    trackId: null as string | null,
    activeKey: null as string | null,
    activeStem: null as 'song' | 'instrumental' | 'acapella' | 'released' | null,
  });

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

  // Extract all unique tags
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    tracks.forEach((t) => {
      t.tags?.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }, [tracks]);

  // Specific counts for Inédites (Unreleased) vs Released and categories
  const unreleasedTracks = useMemo(
    () => tracks.filter((t) => (t.status || '').toLowerCase() === 'unreleased' && !t.onlyInstrumental),
    [tracks]
  );
  const releasedTracks = useMemo(
    () => tracks.filter((t) => (t.status || '').toLowerCase() !== 'unreleased' && !t.onlyInstrumental),
    [tracks]
  );
  const instrumentalsTracks = useMemo(
    () =>
      tracks.filter(
        (t) =>
          Boolean(t.onlyInstrumental) ||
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
        matchesTag = (t.status || '').toLowerCase() === 'unreleased' && !t.onlyInstrumental;
      } else if (selectedTag === 'released') {
        matchesTag = (t.status || '').toLowerCase() !== 'unreleased' && !t.onlyInstrumental;
      } else if (selectedTag === 'instrumentals') {
        matchesTag =
          Boolean(t.onlyInstrumental) ||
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

  // 3 Latest Releases (NOUVEAUTÉS / JUST DROPPED) — always visible at the top in exact order
  const justDroppedTracks = useMemo(() => {
    const matched: Track[] = [];
    for (const targetTitle of JUST_DROPPED_ORDER) {
      const found = tracks.find(
        (t) => (t.title || '').toLowerCase().trim() === targetTitle
      );
      if (found) matched.push(found);
    }
    return matched;
  }, [tracks]);

  // 5 Clean Type-Based Sections (each card strictly plays its own verified R2 MP3 — zero cross-song fallback)
  const productSectionsData = useMemo(() => {
    const completeSongs: Array<{ track: Track; buyUrl?: string; previewUrl?: string }> = [];
    const instrumentals: Array<{ track: Track; buyUrl?: string; previewUrl?: string }> = [];
    const acapellas: Array<{ track: Track; buyUrl: string; previewUrl?: string }> = [];
    const released2: Array<{ track: Track; buyUrl?: string; previewUrl?: string }> = [];
    const stemsMidi: Array<{ track: Track; buyUrl: string }> = [];

    for (const track of filteredTracks) {
      const isUnreleased = (track.status || '').toLowerCase() === 'unreleased';
      const stemBtns = getTrackStemButtons(track);
      const previews = resolveTrackStemPreviewUrls(track);

      const chansonBtn = stemBtns.find((b) => b.type === 'chanson');
      const instrBtn = stemBtns.find((b) => b.type === 'instrumental');
      const acapBtn = stemBtns.find((b) => b.type === 'acapella');
      const stemsUrl =
        track.creemStemsMidiUrl && track.creemStemsMidiUrl.trim().startsWith('https://')
          ? track.creemStemsMidiUrl.trim()
          : '';
      const rawSongPreview = (track.audioPreviewUrl || '').trim();
      const songPreview =
        rawSongPreview && !/\.wav(\?.*)?$/i.test(rawSongPreview) ? rawSongPreview : undefined;
      const rawReleasedPreview = (track.releasedPreviewUrl || '').trim();
      const releasedPreview =
        (rawReleasedPreview && !/\.wav(\?.*)?$/i.test(rawReleasedPreview)
          ? rawReleasedPreview
          : undefined) || songPreview;

      if (!track.onlyInstrumental) {
        if (isUnreleased) {
          completeSongs.push({
            track,
            buyUrl: chansonBtn?.url || track.creemUrl || undefined,
            previewUrl: songPreview, // strictly defined ONLY when exact vocal R2 MP3 exists
          });
        } else {
          released2.push({
            track,
            buyUrl: chansonBtn?.url || track.creemUrl || undefined,
            previewUrl: releasedPreview, // strictly defined ONLY when exact released R2 MP3 exists
          });
        }
      }

      if (instrBtn?.url || track.onlyInstrumental) {
        instrumentals.push({
          track,
          buyUrl: instrBtn?.url || undefined,
          previewUrl: previews.instrumental, // strictly defined ONLY when 30s Instrumental MP3 exists in R2
        });
      }

      if (acapBtn?.url) {
        acapellas.push({
          track,
          buyUrl: acapBtn.url,
          previewUrl: previews.acapella, // strictly defined ONLY when 30s Acapella MP3 exists in R2
        });
      }

      if (stemsUrl) {
        stemsMidi.push({
          track,
          buyUrl: stemsUrl,
        });
      }
    }

    return {
      complete_songs: completeSongs,
      instrumentals,
      acapellas,
      released_2: released2,
      stems_midi: stemsMidi,
    };
  }, [filteredTracks]);

  const creemStoreUrl = resolveCreemStoreUrl(paymentConfig?.creemStoreUrl);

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

  // Audio Handlers with Play count recording (strictly 1 sound at a time, plays inline inside card)
  const handleTogglePlay = (track: Track) => {
    const wasSameAndPlaying =
      audioState.activeKey === `${track.id}:song` && audioState.isPlaying;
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

  const handleToggleStemPlay = (
    track: Track,
    stemType: 'song' | 'instrumental' | 'acapella' | 'released',
    mp3Url: string
  ) => {
    const targetKey = `${track.id}:${stemType}`;
    const wasSameAndPlaying = audioState.activeKey === targetKey && audioState.isPlaying;
    audioEngine.playStemPreview(track.id, stemType, mp3Url);

    if (!wasSameAndPlaying) {
      setTimeout(() => {
        setTracks((prev) =>
          prev.map((t) => (t.id === track.id ? { ...t, plays: (t.plays || 0) + 1 } : t))
        );
        apiRecordPlay(track.id).catch(() => {});
      }, 0);
    }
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
        <main className="flex-1 pb-16">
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

            {/* Featured Pack & Lifetime License Cards + HOW TO BUY + SEE FULL STORE ON CREEM */}
            <FeaturedPackCards paymentConfig={paymentConfig} />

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
                {/* NOUVEAUTÉS / JUST DROPPED — Top 3 newest tracks visible immediately */}
                {justDroppedTracks.length > 0 && (
                  <div id="section-just-dropped" className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-amber-500/30">
                      <div>
                        <div className="flex items-baseline gap-3 flex-wrap">
                          <h3 className="text-xl sm:text-2xl font-black tracking-tight text-amber-400 uppercase">
                            NOUVEAUTÉS · JUST DROPPED
                          </h3>
                          <span className="text-xs font-mono text-neutral-400 tabular-nums">
                            {justDroppedTracks.length} latest releases
                          </span>
                        </div>
                        <p className="text-xs text-neutral-400 mt-1">
                          Latest tracks shared on social media · WAV · Instant Delivery + License PDF
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {justDroppedTracks.map((track) => {
                        const chansonBtn = getTrackStemButtons(track).find((b) => b.type === 'chanson');
                        const rawSongPreview = (track.audioPreviewUrl || '').trim();
                        const songPreview =
                          rawSongPreview && !/\.wav(\?.*)?$/i.test(rawSongPreview)
                            ? rawSongPreview
                            : undefined;
                        const isCardActive = audioState.activeKey === `${track.id}:song`;
                        return (
                          <ProductCard
                            key={`just-dropped-${track.id}`}
                            track={track}
                            kind="complete_song"
                            highlightLabel="JUST DROPPED"
                            buyUrl={chansonBtn?.url || track.creemUrl}
                            buyLabel="BUY Full Song $15"
                            previewLabel="Preview Chanson 30s"
                            previewUrl={songPreview}
                            isPlaying={audioState.isPlaying && isCardActive}
                            isLoading={audioState.isLoading && isCardActive}
                            currentTime={isCardActive ? audioState.currentTime : 0}
                            duration={isCardActive ? audioState.duration : 30}
                            isLiked={likedTrackIds.has(track.id)}
                            onTogglePlay={
                              songPreview
                                ? () => handleToggleStemPlay(track, 'song', songPreview)
                                : undefined
                            }
                            onToggleLike={handleToggleLike}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* SECTION 1: COMPLETE SONGS - CHANSONS COMPLÈTES */}
                <div id="section-complete-songs" className="space-y-5 pt-8 border-t border-neutral-800/80">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-neutral-800/70">
                    <div>
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
                          COMPLETE SONGS - CHANSONS COMPLÈTES
                        </h3>
                        <span className="text-xs font-mono text-neutral-400 tabular-nums">
                          {productSectionsData.complete_songs.length} songs
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1">
                        Full songs with vocals · WAV · $15 · Instant Delivery + License PDF
                      </p>
                    </div>
                    {productSectionsData.complete_songs.length > 4 && (
                      <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
                        {expandedSections.complete_songs
                          ? `Showing all ${productSectionsData.complete_songs.length}`
                          : `Showing 4 of ${productSectionsData.complete_songs.length}`}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {(expandedSections.complete_songs
                      ? productSectionsData.complete_songs
                      : productSectionsData.complete_songs.slice(0, 4)
                    ).map(({ track, buyUrl, previewUrl }) => {
                      const isCardActive = audioState.activeKey === `${track.id}:song`;
                      return (
                        <ProductCard
                          key={`song-${track.id}`}
                          track={track}
                          kind="complete_song"
                          buyUrl={buyUrl}
                          buyLabel="BUY Full Song $15"
                          previewLabel="Preview Chanson 30s"
                          previewUrl={previewUrl}
                          isPlaying={audioState.isPlaying && isCardActive}
                          isLoading={audioState.isLoading && isCardActive}
                          currentTime={isCardActive ? audioState.currentTime : 0}
                          duration={isCardActive ? audioState.duration : 30}
                          isLiked={likedTrackIds.has(track.id)}
                          onTogglePlay={
                            previewUrl
                              ? () => handleToggleStemPlay(track, 'song', previewUrl)
                              : undefined
                          }
                          onToggleLike={handleToggleLike}
                        />
                      );
                    })}
                  </div>

                  {productSectionsData.complete_songs.length > 4 && (
                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        onClick={() => toggleSection('complete_songs')}
                        aria-expanded={expandedSections.complete_songs}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-[#141724] hover:border-amber-400/60 hover:bg-[#1a1e2e] px-6 py-2.5 text-xs sm:text-sm font-bold text-white transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {expandedSections.complete_songs ? 'Show Less' : 'Show More'}
                        </span>
                        {!expandedSections.complete_songs && (
                          <span className="font-mono text-xs text-neutral-400 tabular-nums">
                            (+{productSectionsData.complete_songs.length - 4})
                          </span>
                        )}
                        {expandedSections.complete_songs ? (
                          <ChevronUp className="h-4 w-4 shrink-0" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* SECTION 2: INSTRUMENTALS */}
                <div id="section-instrumentals" className="space-y-5 pt-8 border-t border-neutral-800/80">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-neutral-800/70">
                    <div>
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
                          INSTRUMENTALS
                        </h3>
                        <span className="text-xs font-mono text-neutral-400 tabular-nums">
                          {productSectionsData.instrumentals.length} instrumentals
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1">
                        Instrumental only (no vocals) · WAV · $30 · Instant Delivery + License PDF
                      </p>
                    </div>
                    {productSectionsData.instrumentals.length > 4 && (
                      <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
                        {expandedSections.instrumentals
                          ? `Showing all ${productSectionsData.instrumentals.length}`
                          : `Showing 4 of ${productSectionsData.instrumentals.length}`}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {(expandedSections.instrumentals
                      ? productSectionsData.instrumentals
                      : productSectionsData.instrumentals.slice(0, 4)
                    ).map(({ track, buyUrl, previewUrl }) => {
                      const isCardActive = audioState.activeKey === `${track.id}:instrumental`;
                      return (
                        <ProductCard
                          key={`instr-${track.id}`}
                          track={track}
                          kind="instrumental"
                          buyUrl={buyUrl}
                          buyLabel="BUY Instrumental $30"
                          previewLabel="Preview Instrumental 30s"
                          previewUrl={previewUrl}
                          isPlaying={audioState.isPlaying && isCardActive}
                          isLoading={audioState.isLoading && isCardActive}
                          currentTime={isCardActive ? audioState.currentTime : 0}
                          duration={isCardActive ? audioState.duration : 30}
                          isLiked={likedTrackIds.has(track.id)}
                          onTogglePlay={
                            previewUrl
                              ? () => handleToggleStemPlay(track, 'instrumental', previewUrl)
                              : undefined
                          }
                          onToggleLike={handleToggleLike}
                        />
                      );
                    })}
                  </div>

                  {productSectionsData.instrumentals.length > 4 && (
                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        onClick={() => toggleSection('instrumentals')}
                        aria-expanded={expandedSections.instrumentals}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-[#141724] hover:border-amber-400/60 hover:bg-[#1a1e2e] px-6 py-2.5 text-xs sm:text-sm font-bold text-white transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {expandedSections.instrumentals ? 'Show Less' : 'Show More'}
                        </span>
                        {!expandedSections.instrumentals && (
                          <span className="font-mono text-xs text-neutral-400 tabular-nums">
                            (+{productSectionsData.instrumentals.length - 4})
                          </span>
                        )}
                        {expandedSections.instrumentals ? (
                          <ChevronUp className="h-4 w-4 shrink-0" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* SECTION 3: ACAPELLAS */}
                <div id="section-acapellas" className="space-y-5 pt-8 border-t border-neutral-800/80">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-neutral-800/70">
                    <div>
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
                          ACAPELLAS
                        </h3>
                        <span className="text-xs font-mono text-neutral-400 tabular-nums">
                          {productSectionsData.acapellas.length} acapellas
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1">
                        Vocals only (no instrumental) · WAV · $5 · Instant Delivery + License PDF
                      </p>
                    </div>
                    {productSectionsData.acapellas.length > 4 && (
                      <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
                        {expandedSections.acapellas
                          ? `Showing all ${productSectionsData.acapellas.length}`
                          : `Showing 4 of ${productSectionsData.acapellas.length}`}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {(expandedSections.acapellas
                      ? productSectionsData.acapellas
                      : productSectionsData.acapellas.slice(0, 4)
                    ).map(({ track, buyUrl, previewUrl }) => {
                      const isCardActive = audioState.activeKey === `${track.id}:acapella`;
                      return (
                        <ProductCard
                          key={`acap-${track.id}`}
                          track={track}
                          kind="acapella"
                          buyUrl={buyUrl}
                          buyLabel="BUY Acapella $5"
                          previewLabel="Preview Acapella 30s"
                          previewUrl={previewUrl}
                          isPlaying={audioState.isPlaying && isCardActive}
                          isLoading={audioState.isLoading && isCardActive}
                          currentTime={isCardActive ? audioState.currentTime : 0}
                          duration={isCardActive ? audioState.duration : 30}
                          isLiked={likedTrackIds.has(track.id)}
                          onTogglePlay={
                            previewUrl
                              ? () => handleToggleStemPlay(track, 'acapella', previewUrl)
                              : undefined
                          }
                          onToggleLike={handleToggleLike}
                        />
                      );
                    })}
                  </div>

                  {productSectionsData.acapellas.length > 4 && (
                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        onClick={() => toggleSection('acapellas')}
                        aria-expanded={expandedSections.acapellas}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-[#141724] hover:border-amber-400/60 hover:bg-[#1a1e2e] px-6 py-2.5 text-xs sm:text-sm font-bold text-white transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {expandedSections.acapellas ? 'Show Less' : 'Show More'}
                        </span>
                        {!expandedSections.acapellas && (
                          <span className="font-mono text-xs text-neutral-400 tabular-nums">
                            (+{productSectionsData.acapellas.length - 4})
                          </span>
                        )}
                        {expandedSections.acapellas ? (
                          <ChevronUp className="h-4 w-4 shrink-0" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* SECTION 4: RELEASED $2 */}
                <div id="section-released-2" className="space-y-5 pt-8 border-t border-neutral-800/80">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-neutral-800/70">
                    <div>
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
                          RELEASED $2
                        </h3>
                        <span className="text-xs font-mono text-neutral-400 tabular-nums">
                          {productSectionsData.released_2.length} songs
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1">
                        MP3 · $2 · Instant Delivery + License PDF
                      </p>
                    </div>
                    {productSectionsData.released_2.length > 4 && (
                      <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
                        {expandedSections.released_2
                          ? `Showing all ${productSectionsData.released_2.length}`
                          : `Showing 4 of ${productSectionsData.released_2.length}`}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {(expandedSections.released_2
                      ? productSectionsData.released_2
                      : productSectionsData.released_2.slice(0, 4)
                    ).map(({ track, buyUrl, previewUrl }) => {
                      const isCardActive = audioState.activeKey === `${track.id}:released`;
                      return (
                        <ProductCard
                          key={`rel-${track.id}`}
                          track={track}
                          kind="released"
                          buyUrl={buyUrl}
                          buyLabel="BUY Released $2 - MP3"
                          previewLabel="Preview Released 30s"
                          previewUrl={previewUrl}
                          isPlaying={audioState.isPlaying && isCardActive}
                          isLoading={audioState.isLoading && isCardActive}
                          currentTime={isCardActive ? audioState.currentTime : 0}
                          duration={isCardActive ? audioState.duration : 30}
                          isLiked={likedTrackIds.has(track.id)}
                          onTogglePlay={
                            previewUrl
                              ? () => handleToggleStemPlay(track, 'released', previewUrl)
                              : undefined
                          }
                          onToggleLike={handleToggleLike}
                        />
                      );
                    })}
                  </div>

                  {productSectionsData.released_2.length > 4 && (
                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        onClick={() => toggleSection('released_2')}
                        aria-expanded={expandedSections.released_2}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-[#141724] hover:border-amber-400/60 hover:bg-[#1a1e2e] px-6 py-2.5 text-xs sm:text-sm font-bold text-white transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {expandedSections.released_2 ? 'Show Less' : 'Show More'}
                        </span>
                        {!expandedSections.released_2 && (
                          <span className="font-mono text-xs text-neutral-400 tabular-nums">
                            (+{productSectionsData.released_2.length - 4})
                          </span>
                        )}
                        {expandedSections.released_2 ? (
                          <ChevronUp className="h-4 w-4 shrink-0" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* SECTION 5: STEMS + MIDI */}
                <div id="section-stems-midi" className="space-y-5 pt-8 border-t border-neutral-800/80">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-neutral-800/70">
                    <div>
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
                          STEMS + MIDI
                        </h3>
                        <span className="text-xs font-mono text-neutral-400 tabular-nums">
                          {productSectionsData.stems_midi.length} packs
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1">
                        10 Stems + MIDI + Instrumental · WAV + MIDI · $50 · Instant Delivery + License PDF
                      </p>
                    </div>
                    {productSectionsData.stems_midi.length > 4 && (
                      <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
                        {expandedSections.stems_midi
                          ? `Showing all ${productSectionsData.stems_midi.length}`
                          : `Showing 4 of ${productSectionsData.stems_midi.length}`}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {(expandedSections.stems_midi
                      ? productSectionsData.stems_midi
                      : productSectionsData.stems_midi.slice(0, 4)
                    ).map(({ track, buyUrl }) => (
                      <ProductCard
                        key={`stems-${track.id}`}
                        track={track}
                        kind="stems_midi"
                        buyUrl={buyUrl}
                        buyLabel="BUY STEMS + MIDI $50"
                        isPlaying={false}
                        isLoading={false}
                        currentTime={0}
                        duration={30}
                        isLiked={likedTrackIds.has(track.id)}
                        onToggleLike={handleToggleLike}
                      />
                    ))}
                  </div>

                  {productSectionsData.stems_midi.length > 4 && (
                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        onClick={() => toggleSection('stems_midi')}
                        aria-expanded={expandedSections.stems_midi}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-[#141724] hover:border-amber-400/60 hover:bg-[#1a1e2e] px-6 py-2.5 text-xs sm:text-sm font-bold text-white transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {expandedSections.stems_midi ? 'Show Less' : 'Show More'}
                        </span>
                        {!expandedSections.stems_midi && (
                          <span className="font-mono text-xs text-neutral-400 tabular-nums">
                            (+{productSectionsData.stems_midi.length - 4})
                          </span>
                        )}
                        {expandedSections.stems_midi ? (
                          <ChevronUp className="h-4 w-4 shrink-0" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : selectedTag === 'instrumentals' && !searchQuery ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {productSectionsData.instrumentals.map(({ track, buyUrl, previewUrl }) => {
                  const isCardActive = audioState.activeKey === `${track.id}:instrumental`;
                  return (
                    <ProductCard
                      key={`filter-instr-${track.id}`}
                      track={track}
                      kind="instrumental"
                      buyUrl={buyUrl}
                      buyLabel="BUY Instrumental $30"
                      previewLabel="Preview Instrumental 30s"
                      previewUrl={previewUrl}
                      isPlaying={audioState.isPlaying && isCardActive}
                      isLoading={audioState.isLoading && isCardActive}
                      currentTime={isCardActive ? audioState.currentTime : 0}
                      duration={isCardActive ? audioState.duration : 30}
                      isLiked={likedTrackIds.has(track.id)}
                      onTogglePlay={
                        previewUrl
                          ? () => handleToggleStemPlay(track, 'instrumental', previewUrl)
                          : undefined
                      }
                      onToggleLike={handleToggleLike}
                    />
                  );
                })}
              </div>
            ) : selectedTag === 'acapella' && !searchQuery ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {productSectionsData.acapellas.map(({ track, buyUrl, previewUrl }) => {
                  const isCardActive = audioState.activeKey === `${track.id}:acapella`;
                  return (
                    <ProductCard
                      key={`filter-acap-${track.id}`}
                      track={track}
                      kind="acapella"
                      buyUrl={buyUrl}
                      buyLabel="BUY Acapella $5"
                      previewLabel="Preview Acapella 30s"
                      previewUrl={previewUrl}
                      isPlaying={audioState.isPlaying && isCardActive}
                      isLoading={audioState.isLoading && isCardActive}
                      currentTime={isCardActive ? audioState.currentTime : 0}
                      duration={isCardActive ? audioState.duration : 30}
                      isLiked={likedTrackIds.has(track.id)}
                      onTogglePlay={
                        previewUrl
                          ? () => handleToggleStemPlay(track, 'acapella', previewUrl)
                          : undefined
                      }
                      onToggleLike={handleToggleLike}
                    />
                  );
                })}
              </div>
            ) : selectedTag === 'released' && !searchQuery ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {productSectionsData.released_2.map(({ track, buyUrl, previewUrl }) => {
                  const isCardActive = audioState.activeKey === `${track.id}:released`;
                  return (
                    <ProductCard
                      key={`filter-rel-${track.id}`}
                      track={track}
                      kind="released"
                      buyUrl={buyUrl}
                      buyLabel="BUY Released $2 - MP3"
                      previewLabel="Preview Released 30s"
                      previewUrl={previewUrl}
                      isPlaying={audioState.isPlaying && isCardActive}
                      isLoading={audioState.isLoading && isCardActive}
                      currentTime={isCardActive ? audioState.currentTime : 0}
                      duration={isCardActive ? audioState.duration : 30}
                      isLiked={likedTrackIds.has(track.id)}
                      onTogglePlay={
                        previewUrl
                          ? () => handleToggleStemPlay(track, 'released', previewUrl)
                          : undefined
                      }
                      onToggleLike={handleToggleLike}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTracks.map((track) => (
                  <TrackCard
                    key={track.id}
                    track={track}
                    isPlaying={audioState.isPlaying && audioState.activeKey === `${track.id}:song`}
                    isLoading={audioState.isLoading && audioState.activeKey === `${track.id}:song`}
                    activeStem={audioState.trackId === track.id ? audioState.activeStem : null}
                    currentTime={audioState.trackId === track.id ? audioState.currentTime : 0}
                    duration={audioState.trackId === track.id ? audioState.duration : 30}
                    isLiked={likedTrackIds.has(track.id)}
                    onTogglePlay={handleTogglePlay}
                    onToggleStemPlay={handleToggleStemPlay}
                    onToggleLike={handleToggleLike}
                    onBuy={(t) => setSelectedTrackForBuy(t)}
                    onOpenLicenses={handleOpenLicenses}
                  />
                ))}
              </div>
            )}

            {/* Bottom of Page CTA: SEE FULL STORE ON CREEM (exact link https://creem.io/stores/fallen75) */}
            <div className="mt-14 pt-8 border-t border-neutral-800/80 flex flex-col items-center text-center space-y-3">
              <p className="text-xs text-neutral-400">
                Browse the complete FALLEN75 catalog directly on Creem Checkout
              </p>
              <a
                href={creemStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="see-full-creem-store-btn"
                className="w-full max-w-xl flex items-center justify-center gap-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 px-6 py-3.5 text-sm sm:text-base font-black uppercase tracking-wide text-black shadow-lg shadow-amber-500/20 active:scale-[0.99] transition-all cursor-pointer"
              >
                <Store className="h-5 w-5 shrink-0" />
                <span>SEE FULL STORE ON CREEM - VOIR TOUTE LA BOUTIQUE</span>
                <ExternalLink className="h-4 w-4 shrink-0" />
              </a>
            </div>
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
