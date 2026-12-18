import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Eye,
  EyeOff,
  LogOut,
  Music,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Save,
  Wallet,
  Coins,
  CreditCard,
  FileCode,
  Download,
  Upload,
  RefreshCw,
  Search,
  ExternalLink,
  DollarSign,
  Clock,
  Sparkles,
  Key,
  ShieldCheck,
  Cloud,
  Database,
  HardDrive,
  Check,
  Play,
  Pause,
  MapPin,
  Mail,
  Phone,
  Share2,
  Youtube,
  Instagram,
  Twitter,
  Send,
} from 'lucide-react';
import { Track, PaymentConfig, Order } from '../types';
import {
  apiAdminLogin,
  apiVerifyAdmin,
  removeAdminToken,
  apiSaveTrack,
  apiDeleteTrack,
  apiUploadMedia,
  apiSavePaymentConfig,
  apiUpdateOrderStatus,
  apiFetchTracks,
  apiFetchPersistenceStatus,
  apiSyncAllToR2,
  apiImportDataJson,
  PersistenceStatus,
} from '../utils/api';
import {
  CREEM_CONFIG,
  CATALOG_SECTIONS,
  TRACK_CREEM_LINKS,
  DEFAULT_HOW_TO_BUY_TEXT,
  DEFAULT_CREEM_STORE_URL,
  resolveCreemStoreUrl,
  resolveTrackSection,
  sanitizeCatalogSection,
  StorefrontSectionId,
  getTrackCreemLink,
  getTrackStemButtons,
  resolveTrackStemPreviewUrls,
} from '../config/creem';

interface AdminPanelProps {
  tracks: Track[];
  paymentConfig: PaymentConfig;
  orders: Order[];
  onUpdateTracks: (tracks: Track[]) => void;
  onUpdatePaymentConfig: (config: PaymentConfig) => void;
  onUpdateOrders: (orders: Order[]) => void;
  onExportBackup: () => void;
  onImportBackup: (json: string) => boolean;
  onResetData: () => void;
  onOpenStore: () => void;
}

type AdminTab = 'tracks' | 'payments' | 'orders' | 'deployment' | 'backup';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  tracks,
  paymentConfig,
  orders,
  onUpdateTracks,
  onUpdatePaymentConfig,
  onUpdateOrders,
  onExportBackup,
  onImportBackup,
  onResetData,
  onOpenStore,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return (
        sessionStorage.getItem('fallen75_admin_auth') === 'true' ||
        localStorage.getItem('fallen75_admin_auth') === 'true' ||
        Boolean(sessionStorage.getItem('fallen75_admin_token') || localStorage.getItem('fallen75_admin_token'))
      );
    } catch {
      return false;
    }
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [currentTab, setCurrentTab] = useState<AdminTab>('tracks');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [isSavingTrack, setIsSavingTrack] = useState<boolean>(false);

  // Upload States for Cloudflare R2 / Permanent Server Storage
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const [audioUploadProgress, setAudioUploadProgress] = useState<number>(0);
  const [isUploadingInstrAudio, setIsUploadingInstrAudio] = useState(false);
  const [isUploadingAcapAudio, setIsUploadingAcapAudio] = useState(false);
  const [isUploadingReleasedAudio, setIsUploadingReleasedAudio] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [coverUploadProgress, setCoverUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [audioStorageType, setAudioStorageType] = useState<'r2' | 'local' | null>(null);

  // Track Form State (for Add / Edit)
  const [isEditingTrack, setIsEditingTrack] = useState(false);
  const [editingTrackId, setEditingTrackId] = useState<string | null>(null);
  const [editNonce, setEditNonce] = useState<number>(0);
  const [confirmDeleteTrackId, setConfirmDeleteTrackId] = useState<string | null>(null);
  const editFormRef = useRef<HTMLDivElement | null>(null);
  const [trackForm, setTrackForm] = useState<Partial<Track>>({
    title: '',
    description: '',
    price: CREEM_CONFIG.products.releasedMp3.price,
    mp3Price: CREEM_CONFIG.products.releasedMp3.price,
    wavPrice: CREEM_CONFIG.products.unreleasedWav.price,
    currency: '$',
    bpm: 140,
    key: 'D Minor',
    tags: ['Trap', 'Dark'],
    coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    audioPreviewUrl: '',
    instrumentalPreviewUrl: '',
    acapellaPreviewUrl: '',
    releasedPreviewUrl: '',
    onlyInstrumental: false,
    audioPreset: 'drill_dark',
    downloadFileName: 'FALLEN75_Beat_Master_WAV.zip',
    featured: false,
  });

  // Local copy of Payment Config for editing (always sync when backend config arrives)
  const [editablePaymentConfig, setEditablePaymentConfig] = useState<PaymentConfig>(paymentConfig);
  useEffect(() => {
    setEditablePaymentConfig(paymentConfig);
  }, [paymentConfig]);

  // Persistent Cloudflare R2 (_admin/data.json) + D1 Backup Status
  const [persistenceStatus, setPersistenceStatus] = useState<PersistenceStatus | null>(null);
  const [isSyncingR2, setIsSyncingR2] = useState(false);
  const [isImportingDataJson, setIsImportingDataJson] = useState(false);

  const refreshPersistenceStatus = async () => {
    const status = await apiFetchPersistenceStatus();
    if (status) setPersistenceStatus(status);
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshPersistenceStatus();
    }
  }, [isAuthenticated, tracks.length]);

  const handleSyncAllToR2 = async () => {
    setIsSyncingR2(true);
    try {
      const res = await apiSyncAllToR2();
      if (res.success) {
        await refreshPersistenceStatus();
        triggerSuccessMessage(
          `✓ All ${res.totalTracks ?? tracks.length} tracks saved permanently to Cloudflare R2 (_admin/data.json) + D1!`
        );
      } else {
        setUploadError(res.error || 'Error syncing to R2.');
      }
    } finally {
      setIsSyncingR2(false);
    }
  };

  const handleImportDataJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsImportingDataJson(true);
    setUploadError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await apiImportDataJson(parsed);
      if (res.success) {
        const refreshed = await apiFetchTracks();
        onUpdateTracks(refreshed);
        await refreshPersistenceStatus();
        triggerSuccessMessage(
          `✓ Imported ${res.importedCount} tracks into persistent R2 (_admin/data.json) without deleting any live song!`
        );
      } else {
        setUploadError(res.error || 'Invalid data.json file.');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Could not parse JSON file.');
    } finally {
      setIsImportingDataJson(false);
    }
  };

  // Orders Filter
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'confirmed'>('all');
  const [orderSearch, setOrderSearch] = useState('');

  // Admin Tracks Filter & Search
  const [adminTrackFilter, setAdminTrackFilter] = useState<
    'all' | 'unreleased' | 'released' | 'instrumentals' | 'acapellas' | 'stems_midi' | StorefrontSectionId
  >('all');
  const [adminTrackSearch, setAdminTrackSearch] = useState('');

  // Authentication logic via secure backend API + client-side fallback
  const performLogin = async (pw: string) => {
    setAuthError('');
    const clean = (pw || '').trim();
    if (!clean) {
      setAuthError('Please enter the admin password.');
      return;
    }
    const result = await apiAdminLogin(clean);
    if (result.success) {
      setIsAuthenticated(true);
      sessionStorage.setItem('fallen75_admin_auth', 'true');
      localStorage.setItem('fallen75_admin_auth', 'true');
      triggerSuccessMessage('✓ Edit Mode connected.');
    } else {
      setAuthError(result.error || 'Incorrect password. Default password is FALLEN2026AA.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(passwordInput);
  };

  const handleLogout = () => {
    removeAdminToken();
    setIsAuthenticated(false);
    sessionStorage.removeItem('fallen75_admin_auth');
    localStorage.removeItem('fallen75_admin_auth');
  };

  const triggerSuccessMessage = (msg: string) => {
    setSaveSuccessMsg(msg);
    setTimeout(() => setSaveSuccessMsg(null), 5000);
  };

  // Track Management
  const handleOpenAddTrack = () => {
    setEditingTrackId(null);
    setEditNonce((n) => n + 1);
    setTrackForm({
      title: '',
      description: 'HQ Studio Master • 320kbps',
      status: 'released',
      category: 'francais',
      price: CREEM_CONFIG.products.releasedMp3.price,
      mp3Price: CREEM_CONFIG.products.releasedMp3.price,
      wavPrice: CREEM_CONFIG.products.unreleasedWav.price,
      currency: '$',
      bpm: 140,
      key: 'D Minor',
      tags: ['Studio Master'],
      coverImage: '',
      audioPreviewUrl: '',
      instrumentalPreviewUrl: '',
      acapellaPreviewUrl: '',
      releasedPreviewUrl: '',
      onlyInstrumental: false,
      audioPreset: 'drill_dark',
      downloadFileName: 'FALLEN75_NewTrack_Master.zip',
      creemUrl: '',
      creemInstrumentalUrl: '',
      creemAcapellaUrl: '',
      creemStemsMidiUrl: '',
      catalogSection: undefined,
      featured: false,
    });
    setAudioStorageType(null);
    setUploadError(null);
    setIsUploadingAudio(false);
    setIsUploadingInstrAudio(false);
    setIsUploadingAcapAudio(false);
    setIsUploadingReleasedAudio(false);
    setIsUploadingCover(false);
    setIsEditingTrack(true);
  };

  const handleOpenEditTrack = (track: Track) => {
    const latestTrack = tracks.find((t) => t.id === track.id) || track;
    setEditingTrackId(latestTrack.id);
    setEditNonce((n) => n + 1);
    const numPrice =
      latestTrack.price !== undefined && !Number.isNaN(Number(latestTrack.price))
        ? Number(latestTrack.price)
        : CREEM_CONFIG.products.releasedMp3.price;
    const computedStatus: 'released' | 'unreleased' =
      (latestTrack.status || '').toLowerCase() === 'unreleased'
        ? 'unreleased'
        : (latestTrack.status || '').toLowerCase() === 'released'
        ? 'released'
        : numPrice >= CREEM_CONFIG.products.unreleasedWav.price
        ? 'unreleased'
        : 'released';
    const validCategories = ['francais', 'anglais', 'instrumentale', 'accapella'];
    const existingCategory =
      latestTrack.category && validCategories.includes(latestTrack.category)
        ? latestTrack.category
        : 'anglais';
    const stemButtons = getTrackStemButtons(latestTrack);
    const stemPreviews = resolveTrackStemPreviewUrls(latestTrack);
    const chansonStem = stemButtons.find((s) => s.type === 'chanson');
    const instrStem = stemButtons.find((s) => s.type === 'instrumental');
    const acapStem = stemButtons.find((s) => s.type === 'acapella');
    const resolvedCreem =
      chansonStem?.url ||
      (stemButtons.length === 0 ? latestTrack.creemUrl || getTrackCreemLink(latestTrack)?.url || '' : '');
    setTrackForm({
      ...latestTrack,
      price: numPrice,
      status: computedStatus,
      category: existingCategory,
      creemUrl: resolvedCreem,
      creemInstrumentalUrl: instrStem?.url || latestTrack.creemInstrumentalUrl || '',
      creemAcapellaUrl: acapStem?.url || latestTrack.creemAcapellaUrl || '',
      creemStemsMidiUrl: latestTrack.creemStemsMidiUrl || '',
      catalogSection: sanitizeCatalogSection(latestTrack.catalogSection),
      instrumentalPreviewUrl: stemPreviews.instrumental || '',
      acapellaPreviewUrl: stemPreviews.acapella || '',
      releasedPreviewUrl:
        latestTrack.releasedPreviewUrl ||
        (computedStatus === 'released' ? latestTrack.audioPreviewUrl || '' : ''),
      onlyInstrumental: Boolean(latestTrack.onlyInstrumental),
      mp3Price:
        latestTrack.mp3Price !== undefined
          ? Number(latestTrack.mp3Price)
          : CREEM_CONFIG.products.releasedMp3.price,
      wavPrice:
        latestTrack.wavPrice !== undefined
          ? Number(latestTrack.wavPrice)
          : CREEM_CONFIG.products.unreleasedWav.price,
    });
    setAudioStorageType(
      latestTrack.audioPreviewUrl?.startsWith('https://') ||
        latestTrack.audioPreviewUrl?.startsWith('/api/media/')
        ? 'r2'
        : null
    );
    setUploadError(null);
    setIsUploadingAudio(false);
    setIsUploadingInstrAudio(false);
    setIsUploadingAcapAudio(false);
    setIsUploadingReleasedAudio(false);
    setIsUploadingCover(false);
    setIsEditingTrack(true);
  };

  // 1-Click Quick Switch between Unreleased ($15.00) and Released ($2.00)
  const handleQuickSwitchCase = async (track: Track, targetCase: 'released' | 'unreleased') => {
    const newPrice =
      targetCase === 'unreleased'
        ? CREEM_CONFIG.products.unreleasedWav.price
        : CREEM_CONFIG.products.releasedMp3.price;
    const validCategories = ['francais', 'anglais', 'instrumentale', 'accapella'];
    const preservedCategory =
      track.category && validCategories.includes(track.category)
        ? track.category
        : 'anglais';
    const updatedTrack: Track = {
      ...track,
      status: targetCase,
      category: preservedCategory,
      price: newPrice,
      mp3Price: CREEM_CONFIG.products.releasedMp3.price,
      wavPrice: CREEM_CONFIG.products.unreleasedWav.price,
      creemLabel: targetCase === 'unreleased' ? 'WAV License' : 'MP3 License',
      adminModified: true,
      priceVersion: 25,
    };

    const result = await apiSaveTrack(updatedTrack, true);
    const finalTrack = result.success && result.track ? result.track : updatedTrack;
    const updatedList = tracks.map((t) => (t.id === track.id ? finalTrack : t));
    onUpdateTracks(updatedList);
    if (isEditingTrack && editingTrackId === track.id) {
      setTrackForm((prev) => ({
        ...prev,
        status: targetCase,
        price: newPrice,
      }));
    }
    triggerSuccessMessage(
      `✓ Saved! "${track.title}" → ${targetCase === 'unreleased' ? 'Unreleased ($15.00)' : 'Released ($2.00)'}`
    );
  };

  // 1-Click Quick Change Storefront Section (persisted to R2 _admin/data.json + D1 + localStorage)
  const handleQuickChangeSection = async (track: Track, rawSection: string) => {
    const cleanSection = sanitizeCatalogSection(rawSection);
    const updatedTrack: Track = {
      ...track,
      catalogSection: (cleanSection ?? '') as any,
      adminModified: true,
      priceVersion: 25,
    };

    const result = await apiSaveTrack(updatedTrack, true);
    const mergedTrack: Track = {
      ...(result.success && result.track ? result.track : updatedTrack),
      catalogSection: cleanSection,
    };
    const updatedList = tracks.map((t) => (t.id === track.id ? mergedTrack : t));
    onUpdateTracks(updatedList);
    if (isEditingTrack && editingTrackId === track.id) {
      setTrackForm((prev) => ({
        ...prev,
        catalogSection: cleanSection,
      }));
    }
    const resolvedId = resolveTrackSection(mergedTrack);
    const sectionMeta = CATALOG_SECTIONS.find((s) => s.id === resolvedId);
    triggerSuccessMessage(
      `✓ Saved! "${track.title}" → ${sectionMeta ? sectionMeta.title : resolvedId}${cleanSection ? '' : ' (Auto)'}`
    );
  };

  const handleDeleteTrack = async (id: string, title?: string) => {
    const targetTrack = tracks.find((t) => t.id === id);
    const trackTitle = title || targetTrack?.title;
    const updated = tracks.filter((t) => t.id !== id);
    onUpdateTracks(updated);
    if (editingTrackId === id) {
      setIsEditingTrack(false);
      setEditingTrackId(null);
    }
    setConfirmDeleteTrackId(null);
    await apiDeleteTrack(id, trackTitle);
    triggerSuccessMessage(`✓ Saved! "${trackTitle || id}" permanently deleted.`);
  };

  const handleSaveTrackForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackForm.title?.trim()) {
      setUploadError('Please enter a song title.');
      return;
    }

    setIsSavingTrack(true);
    setUploadError(null);

    try {
      const isEdit = !!editingTrackId;
      const existingTrack = isEdit ? tracks.find((t) => t.id === editingTrackId) : undefined;
      const parsedPrice = Number(trackForm.price);
      const numPrice =
        !Number.isNaN(parsedPrice) && parsedPrice > 0
          ? parsedPrice
          : CREEM_CONFIG.products.releasedMp3.price;
      const targetStatus: 'released' | 'unreleased' =
        trackForm.status === 'unreleased'
          ? 'unreleased'
          : trackForm.status === 'released'
          ? 'released'
          : numPrice >= CREEM_CONFIG.products.unreleasedWav.price
          ? 'unreleased'
          : 'released';
      const validCategories = ['francais', 'anglais', 'instrumentale', 'accapella'];
      const targetCategory =
        trackForm.category && validCategories.includes(trackForm.category)
          ? trackForm.category
          : 'anglais';

      const cleanFormCover =
        trackForm.coverImage && !trackForm.coverImage.startsWith('blob:')
          ? trackForm.coverImage.trim()
          : existingTrack?.coverImage && !existingTrack.coverImage.startsWith('blob:')
          ? existingTrack.coverImage
          : 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80';

      const cleanFormAudio =
        trackForm.audioPreviewUrl !== undefined && !trackForm.audioPreviewUrl.startsWith('blob:')
          ? trackForm.audioPreviewUrl.trim()
          : '';

      const cleanInstrPreviewUrl =
        trackForm.instrumentalPreviewUrl !== undefined &&
        !trackForm.instrumentalPreviewUrl.startsWith('blob:')
          ? trackForm.instrumentalPreviewUrl.trim()
          : '';

      const cleanAcapPreviewUrl =
        trackForm.acapellaPreviewUrl !== undefined &&
        !trackForm.acapellaPreviewUrl.startsWith('blob:')
          ? trackForm.acapellaPreviewUrl.trim()
          : '';

      const cleanReleasedPreviewUrl =
        trackForm.releasedPreviewUrl !== undefined &&
        !trackForm.releasedPreviewUrl.startsWith('blob:')
          ? trackForm.releasedPreviewUrl.trim()
          : '';

      const cleanChansonUrl = trackForm.creemUrl !== undefined ? trackForm.creemUrl.trim() : '';
      const cleanInstrumentalUrl =
        trackForm.creemInstrumentalUrl !== undefined ? trackForm.creemInstrumentalUrl.trim() : '';
      const cleanAcapellaUrl =
        trackForm.creemAcapellaUrl !== undefined ? trackForm.creemAcapellaUrl.trim() : '';
      const cleanStemsMidiUrl =
        trackForm.creemStemsMidiUrl !== undefined ? trackForm.creemStemsMidiUrl.trim() : '';

      const customStems = [
        cleanChansonUrl.startsWith('https://')
          ? {
              type: 'chanson' as const,
              label: 'Song' as const,
              url: cleanChansonUrl,
              price: numPrice,
              status: targetStatus,
              audioPreviewUrl: cleanFormAudio || undefined,
            }
          : null,
        cleanInstrumentalUrl.startsWith('https://')
          ? {
              type: 'instrumental' as const,
              label: 'Instrumental' as const,
              url: cleanInstrumentalUrl,
              price: CREEM_CONFIG.products.instrumentalWav.price,
              status: targetStatus,
              audioPreviewUrl: cleanInstrPreviewUrl || undefined,
            }
          : null,
        cleanAcapellaUrl.startsWith('https://')
          ? {
              type: 'acapella' as const,
              label: 'Acapella' as const,
              url: cleanAcapellaUrl,
              price: CREEM_CONFIG.products.acapellaWav.price,
              status: targetStatus,
              audioPreviewUrl: cleanAcapPreviewUrl || undefined,
            }
          : null,
      ].filter(Boolean) as Track['stems'];

      const baseTags =
        Array.isArray(trackForm.tags) && trackForm.tags.length > 0
          ? [...trackForm.tags]
          : ['Studio Master'];
      if (cleanInstrumentalUrl && !baseTags.includes('Instrumental')) {
        baseTags.push('Instrumental');
      }
      if (cleanAcapellaUrl && !baseTags.includes('Acapella')) {
        baseTags.push('Acapella');
      }

      const cleanCatalogSection = sanitizeCatalogSection(trackForm.catalogSection);

      const trackToSave: Track = {
        ...(existingTrack || {}),
        id: editingTrackId || `track_${Date.now()}`,
        title: trackForm.title.trim(),
        description: trackForm.description || 'HQ Studio Master • 320kbps',
        status: targetStatus,
        category: targetCategory,
        catalogSection: (cleanCatalogSection ?? '') as any,
        price: numPrice,
        mp3Price: CREEM_CONFIG.products.releasedMp3.price,
        wavPrice: CREEM_CONFIG.products.unreleasedWav.price,
        currency: trackForm.currency || '$',
        bpm: Number(trackForm.bpm) || 140,
        key: trackForm.key || 'D Minor',
        tags: baseTags,
        coverImage: cleanFormCover,
        audioPreviewUrl: cleanFormAudio,
        instrumentalPreviewUrl: cleanInstrPreviewUrl,
        acapellaPreviewUrl: cleanAcapPreviewUrl,
        releasedPreviewUrl: cleanReleasedPreviewUrl,
        onlyInstrumental: Boolean(trackForm.onlyInstrumental),
        audioPreset: trackForm.audioPreset || 'drill_dark',
        downloadFileName:
          trackForm.downloadFileName || `${trackForm.title.trim().replace(/\s+/g, '_')}_Master.zip`,
        creemUrl: cleanChansonUrl,
        creemInstrumentalUrl: cleanInstrumentalUrl,
        creemAcapellaUrl: cleanAcapellaUrl,
        creemStemsMidiUrl: cleanStemsMidiUrl,
        creemLabel: targetStatus === 'unreleased' ? 'WAV License' : 'MP3 License',
        stems: customStems,
        featured: !!trackForm.featured,
        likes: existingTrack?.likes ?? 42,
        plays: existingTrack?.plays ?? 750,
        adminModified: true,
        priceVersion: 25,
      };

      const result = await apiSaveTrack(trackToSave, isEdit);
      const finalTrack: Track = {
        ...(result.track ? result.track : trackToSave),
        catalogSection: cleanCatalogSection,
      };

      if (isEdit) {
        const updated = tracks.map((t) => (t.id === editingTrackId ? finalTrack : t));
        onUpdateTracks(updated);
      } else {
        onUpdateTracks([finalTrack, ...tracks.filter((t) => t.id !== finalTrack.id)]);
      }

      triggerSuccessMessage(`✓ Saved! "${finalTrack.title}" updated ($${finalTrack.price.toFixed(2)}).`);
      setIsEditingTrack(false);
      setEditingTrackId(null);
    } finally {
      setIsSavingTrack(false);
    }
  };

  // Helper to compress an uploaded image file into a self-contained JPEG data URL fallback
  const fileToCompressedDataUrl = (file: File, maxDim = 500, quality = 0.8): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round((img.width || maxDim) * scale));
          const h = Math.max(1, Math.round((img.height || maxDim) * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(String(reader.result || ''));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => resolve(String(reader.result || ''));
        img.src = String(reader.result || '');
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  // Image Upload helper -> Sends directly to permanent storage (Cloudflare R2 public URL or /api/media/:key)
  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsUploadingCover(true);
    setCoverUploadProgress(20);

    try {
      const [result, inlineDataUrl] = await Promise.all([
        apiUploadMedia(file, (p) => setCoverUploadProgress(p)),
        fileToCompressedDataUrl(file, 500, 0.8).catch(() => ''),
      ]);
      const validServerUrl =
        result.success &&
        result.url &&
        !result.url.startsWith('blob:') &&
        (result.url.startsWith('https://') ||
          result.url.startsWith('/api/media/') ||
          result.url.startsWith('/covers/'))
          ? result.url
          : '';
      // Prefer real R2 public URL (https://pub-...) or server /api/media/:key URL over inline base64
      const permanentCoverUrl = validServerUrl || inlineDataUrl || (result.url && !result.url.startsWith('blob:') ? result.url : '');

      if (permanentCoverUrl) {
        setTrackForm((prev) => ({
          ...prev,
          coverImage: permanentCoverUrl,
        }));
        if (editingTrackId) {
          const existingTrack = tracks.find((t) => t.id === editingTrackId);
          if (existingTrack) {
            const updatedTrack: Track = {
              ...existingTrack,
              ...trackForm,
              id: editingTrackId,
              coverImage: permanentCoverUrl,
              adminModified: true,
            };
            const saveRes = await apiSaveTrack(updatedTrack, true);
            const finalTrack = saveRes.track ? saveRes.track : updatedTrack;
            onUpdateTracks(tracks.map((t) => (t.id === editingTrackId ? finalTrack : t)));
          }
        }
        triggerSuccessMessage('✓ Saved! R2 cover image uploaded and saved.');
      } else {
        setUploadError(result.error || 'Error uploading cover image.');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Error uploading cover image.');
    } finally {
      setIsUploadingCover(false);
    }
  };

  // Audio Upload helper -> Sends MP3/WAV directly to Cloudflare R2 / Server storage
  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsUploadingAudio(true);
    setAudioUploadProgress(15);

    try {
      const result = await apiUploadMedia(file, (p) => setAudioUploadProgress(p));
      if (result.success && result.url && !result.url.startsWith('blob:')) {
        setTrackForm((prev) => ({
          ...prev,
          audioPreviewUrl: result.url,
          downloadFileName: file.name,
        }));
        setAudioStorageType(result.storage || 'r2');
        if (editingTrackId) {
          const existingTrack = tracks.find((t) => t.id === editingTrackId);
          if (existingTrack) {
            const updatedTrack: Track = {
              ...existingTrack,
              ...trackForm,
              id: editingTrackId,
              audioPreviewUrl: result.url,
              downloadFileName: file.name,
              adminModified: true,
            };
            const saveRes = await apiSaveTrack(updatedTrack, true);
            const finalTrack = saveRes.track ? saveRes.track : updatedTrack;
            onUpdateTracks(tracks.map((t) => (t.id === editingTrackId ? finalTrack : t)));
          }
        }
        triggerSuccessMessage(`✓ Saved! MP3 file "${file.name}" uploaded and saved.`);
      } else {
        setUploadError(result.error || 'Error uploading MP3 file.');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Error uploading MP3 file.');
    } finally {
      setIsUploadingAudio(false);
    }
  };

  // Stem 30s MP3 Preview Upload helper (Instrumental / Acapella / Released -> Cloudflare R2)
  const handleStemAudioUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    stemType: 'instrumental' | 'acapella' | 'released'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (stemType === 'instrumental') setIsUploadingInstrAudio(true);
    else if (stemType === 'acapella') setIsUploadingAcapAudio(true);
    else setIsUploadingReleasedAudio(true);

    try {
      const result = await apiUploadMedia(file);
      if (result.success && result.url && !result.url.startsWith('blob:')) {
        const field =
          stemType === 'instrumental'
            ? 'instrumentalPreviewUrl'
            : stemType === 'acapella'
            ? 'acapellaPreviewUrl'
            : 'releasedPreviewUrl';
        setTrackForm((prev) => ({
          ...prev,
          [field]: result.url,
        }));
        if (editingTrackId) {
          const existingTrack = tracks.find((t) => t.id === editingTrackId);
          if (existingTrack) {
            const updatedTrack: Track = {
              ...existingTrack,
              ...trackForm,
              id: editingTrackId,
              [field]: result.url,
              adminModified: true,
            };
            const saveRes = await apiSaveTrack(updatedTrack, true);
            const finalTrack = saveRes.track ? saveRes.track : updatedTrack;
            onUpdateTracks(tracks.map((t) => (t.id === editingTrackId ? finalTrack : t)));
          }
        }
        const label =
          stemType === 'instrumental'
            ? 'Instrumental'
            : stemType === 'acapella'
            ? 'Acapella'
            : 'Released';
        triggerSuccessMessage(`✓ Saved! ${label} 30s MP3 uploaded to R2.`);
      } else {
        setUploadError(result.error || 'Error uploading stem MP3 file.');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Error uploading stem MP3 file.');
    } finally {
      if (stemType === 'instrumental') setIsUploadingInstrAudio(false);
      else if (stemType === 'acapella') setIsUploadingAcapAudio(false);
      else setIsUploadingReleasedAudio(false);
    }
  };

  // Payment Config Saving
  const handleSavePayments = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedConfig: PaymentConfig = {
      ...editablePaymentConfig,
      howToBuyText:
        editablePaymentConfig.howToBuyText && editablePaymentConfig.howToBuyText.trim()
          ? editablePaymentConfig.howToBuyText.trim()
          : DEFAULT_HOW_TO_BUY_TEXT,
      creemStoreUrl: resolveCreemStoreUrl(editablePaymentConfig.creemStoreUrl),
    };
    await apiSavePaymentConfig(cleanedConfig);
    setEditablePaymentConfig(cleanedConfig);
    onUpdatePaymentConfig(cleanedConfig);
    triggerSuccessMessage('✓ Settings saved permanently (PC, Mobile & Server)!');
  };

  // Order status actions
  const handleConfirmOrder = async (orderId: string) => {
    await apiUpdateOrderStatus(orderId, 'confirmed');
    const updated = orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            status: 'confirmed' as const,
            confirmedAt: new Date().toISOString(),
          }
        : o
    );
    onUpdateOrders(updated);
    triggerSuccessMessage(`✓ Payment confirmed for order ${orderId}! Download access is now unlocked.`);
  };

  const handleRejectOrder = async (orderId: string) => {
    await apiUpdateOrderStatus(orderId, 'rejected');
    const updated = orders.map((o) =>
      o.id === orderId ? { ...o, status: 'rejected' as const } : o
    );
    onUpdateOrders(updated);
    triggerSuccessMessage(`✕ Order ${orderId} marked as rejected.`);
  };

  const handleDeleteOrder = (orderId: string) => {
    if (window.confirm('Permanently delete this order?')) {
      const updated = orders.filter((o) => o.id !== orderId);
      onUpdateOrders(updated);
      triggerSuccessMessage(`Order ${orderId} deleted.`);
    }
  };

  // Filtered orders
  const filteredOrders = orders.filter((o) => {
    if (orderFilter !== 'all' && o.status !== orderFilter) return false;
    if (orderSearch.trim()) {
      const s = orderSearch.toLowerCase();
      return (
        o.id.toLowerCase().includes(s) ||
        o.clientEmail.toLowerCase().includes(s) ||
        o.trackTitle.toLowerCase().includes(s) ||
        o.txHashOrRef.toLowerCase().includes(s)
      );
    }
    return true;
  });

  // Calculate order stats
  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const confirmedCount = orders.filter((o) => o.status === 'confirmed').length;
  const totalRevenue = orders
    .filter((o) => o.status === 'confirmed')
    .reduce((sum, o) => sum + o.price, 0);

  // If not logged in, show Password Screen
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-[#0f111a] p-6 sm:p-8 shadow-2xl">
          <div className="text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Lock className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-black text-white">Administrator Portal</h2>
            <p className="text-xs text-neutral-400">
              FALLEN75 • fallen75.com Storefront Management
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {authError && (
              <div className="rounded-xl bg-red-500/20 border border-red-500/40 p-3 text-xs font-bold text-red-300">
                {authError}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-neutral-300">
                  Admin Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="flex items-center gap-1 text-[11px] text-amber-400 hover:text-amber-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter administrator password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-black hover:bg-amber-400 transition-all cursor-pointer shadow-lg shadow-amber-500/20"
            >
              Sign In to Console
            </button>

            <button
              type="button"
              onClick={onOpenStore}
              className="w-full text-center text-xs text-neutral-400 hover:text-white pt-2 block"
            >
              ← Return to public storefront
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div className="min-h-screen pb-24">
      {/* Top Admin Header */}
      <div className="border-b border-neutral-800 bg-[#0c0d14] px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-500/20 p-2 text-amber-400 border border-amber-500/30">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-white tracking-wide">
                  Admin Console
                </h1>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                  CONNECTED
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                FALLEN75 • fallen75.com • Cloudflare Ready
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenStore}
              className="flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-800/80 px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:bg-neutral-700 hover:text-white transition-all"
            >
              <span>View Storefront</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/20 transition-all cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="mx-auto mt-4 max-w-7xl">
          <div className="flex flex-wrap gap-1 rounded-xl bg-neutral-900/80 p-1 border border-neutral-800">
            <button
              onClick={() => setCurrentTab('tracks')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
                currentTab === 'tracks'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Music className="h-4 w-4" />
              <span>Tracks & Beats ({tracks.length})</span>
            </button>

            <button
              onClick={() => setCurrentTab('payments')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
                currentTab === 'payments'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Wallet className="h-4 w-4" />
              <span>Payment Methods & Wallets</span>
            </button>

            <button
              onClick={() => setCurrentTab('orders')}
              className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
                currentTab === 'orders'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <DollarSign className="h-4 w-4" />
              <span>Orders & Validations</span>
              {pendingCount > 0 && (
                <span className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                  currentTab === 'orders' ? 'bg-black text-amber-400' : 'bg-amber-500 text-black animate-pulse'
                }`}>
                  {pendingCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setCurrentTab('deployment')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
                currentTab === 'deployment'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <FileCode className="h-4 w-4" />
              <span>Cloudflare & GitHub Guide</span>
            </button>

            <button
              onClick={() => setCurrentTab('backup')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
                currentTab === 'backup'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Save className="h-4 w-4" />
              <span>Backup & System</span>
            </button>
          </div>
        </div>
      </div>

      {/* Floating Success Toast */}
      {saveSuccessMsg && (
        <div
          id="admin-save-toast"
          className="fixed top-20 right-4 z-[70] flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-sm font-black text-black shadow-2xl border-2 border-white/40"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* TAB CONTENT AREA */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* TAB 1: TRACKS MANAGEMENT */}
        {currentTab === 'tracks' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">Edit Mode — Catalog ({tracks.length} songs)</h2>
                <p className="text-xs text-neutral-400">
                  Add a track, edit any song in 1 click on &quot;Edit&quot;, or permanently delete a track. All changes are saved permanently.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="/FALLEN75_Official_Licenses_2026.pdf"
                  download="FALLEN75_Official_Licenses_2026.pdf"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-500/25 transition-all"
                  title="Download official 8-page English Licenses PDF (includes Stems + MIDI) for Creem Delivery"
                >
                  <Download className="h-4 w-4" />
                  <span>Licenses PDF (8p)</span>
                </a>
                <a
                  href="/FALLEN75_Additif_Stems_Midi_2026.pdf"
                  download="FALLEN75_Additif_Stems_Midi_2026.pdf"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-yellow-500/40 bg-yellow-500/15 px-3.5 py-2.5 text-xs font-bold text-yellow-300 hover:bg-yellow-500/25 transition-all"
                  title="Download standalone 1-page STEMS + MIDI Addendum PDF for Creem Delivery"
                >
                  <Download className="h-4 w-4" />
                  <span>Stems+MIDI Addendum PDF</span>
                </a>
                <a
                  href="/api/download/source-zip"
                  download="fallen75france-full-source.zip"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 transition-all"
                  title="Export complete updated GitHub / Cloudflare Workers source ZIP package"
                >
                  <Download className="h-4 w-4" />
                  <span>Export Site ZIP</span>
                </a>
                <button
                  type="button"
                  onClick={() => setCurrentTab('payments')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-500/25 transition-all cursor-pointer"
                  title="Edit HOW TO BUY text & SEE FULL STORE ON CREEM link"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  <span>Edit How To Buy &amp; Creem Store</span>
                </button>
                <button
                  type="button"
                  id="add-new-track-btn"
                  onClick={handleOpenAddTrack}
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs sm:text-sm font-black text-black hover:bg-amber-400 active:scale-95 transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>+ Add New Track</span>
                </button>
              </div>
            </div>

            {/* Deploy-Proof Persistent Cloud Backup Bar (Cloudflare R2 _admin/data.json + D1) */}
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Database className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-bold text-emerald-300">
                    Persistent Cloud Storage Active: Cloudflare R2 (<span className="font-mono">_admin/data.json</span>) + D1
                  </div>
                  <p className="text-[11px] text-neutral-300">
                    Every Edition change (songs, covers, Creem links, prices, STEMS) is saved outside the code bundle and stays intact after every deploy.
                    {persistenceStatus?.lastSavedAt
                      ? ` Last R2 save: ${new Date(persistenceStatus.lastSavedAt).toLocaleString()} (${persistenceStatus.totalTracks} tracks).`
                      : ''}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSyncAllToR2}
                  disabled={isSyncingR2}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 px-3 py-2 text-[11px] font-black text-black transition-all cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{isSyncingR2 ? 'Saving to R2...' : 'Save All to R2 Now'}</span>
                </button>
                <a
                  href="/api/admin/export-data"
                  download="fallen75-data-backup.json"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-2 text-[11px] font-bold text-emerald-200 transition-all"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download data.json</span>
                </a>
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-900 hover:border-amber-400/50 px-3 py-2 text-[11px] font-bold text-neutral-200 transition-all cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-amber-400" />
                  <span>{isImportingDataJson ? 'Importing...' : 'Import data.json'}</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportDataJsonFile}
                    disabled={isImportingDataJson}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Track Modal Editor & Track List */}
            {(() => {
              const visibleAdminTracks = tracks.filter((track) => {
                const isUnreleased = (track.status || '').toLowerCase() === 'unreleased';
                if (adminTrackFilter === 'unreleased' && (!isUnreleased || track.onlyInstrumental)) return false;
                if (adminTrackFilter === 'released' && (isUnreleased || track.onlyInstrumental)) return false;
                if (adminTrackFilter === 'instrumentals') {
                  const hasInstr =
                    Boolean(track.onlyInstrumental) ||
                    getTrackStemButtons(track).some((b) => b.type === 'instrumental');
                  if (!hasInstr) return false;
                }
                if (adminTrackFilter === 'acapellas') {
                  const hasAcap = getTrackStemButtons(track).some((b) => b.type === 'acapella');
                  if (!hasAcap) return false;
                }
                if (adminTrackFilter === 'stems_midi') {
                  const hasStems = Boolean(
                    track.creemStemsMidiUrl && track.creemStemsMidiUrl.trim().startsWith('https://')
                  );
                  if (!hasStems) return false;
                }
                if (
                  adminTrackFilter === 'complete_with_stems' ||
                  adminTrackFilter === 'songs' ||
                  adminTrackFilter === 'with_acapella_instrumental' ||
                  adminTrackFilter === 'released_2'
                ) {
                  if (resolveTrackSection(track) !== adminTrackFilter) return false;
                }
                if (adminTrackSearch.trim()) {
                  const q = adminTrackSearch.toLowerCase().trim();
                  return (
                    track.title.toLowerCase().includes(q) ||
                    (track.description || '').toLowerCase().includes(q) ||
                    (track.tags || []).some((tag) => tag.toLowerCase().includes(q))
                  );
                }
                return true;
              });

              const renderTrackEditorModal = () => (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
                  onClick={(e) => {
                    if (e.target === e.currentTarget) {
                      setIsEditingTrack(false);
                      setEditingTrackId(null);
                    }
                  }}
                >
                  <div
                    ref={editFormRef}
                    key={`${editingTrackId || 'new'}-${editNonce}`}
                    id="admin-track-editor-panel"
                    className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border-2 border-amber-500 bg-[#12141f] p-5 sm:p-6 shadow-2xl ring-4 ring-amber-500/20"
                  >
                    {/* Modal Header */}
                    <div className="flex items-center justify-between gap-3 border-b border-neutral-800 pb-4 mb-5">
                      <div className="flex items-center gap-3 min-w-0">
                        {trackForm.coverImage ? (
                          <img
                            src={trackForm.coverImage}
                            alt={trackForm.title || 'Track'}
                            className="h-14 w-14 rounded-xl object-cover border border-amber-500/50 shrink-0"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 shrink-0">
                            <Music className="h-6 w-6" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-black uppercase text-black">
                              {editingTrackId ? 'EDIT SONG' : 'NEW SONG'}
                            </span>
                            <h3 className="text-base sm:text-lg font-black text-white truncate">
                              {editingTrackId ? trackForm.title || 'Untitled' : 'Add a new track'}
                            </h3>
                          </div>
                          <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
                            {editingTrackId
                              ? `ID: ${editingTrackId} • Edit the fields below then click SAVE.`
                              : 'Fill in the fields below then click SAVE.'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingTrack(false);
                          setEditingTrackId(null);
                        }}
                        className="rounded-xl border border-red-500/40 bg-red-500/15 px-3.5 py-2 text-xs font-bold text-red-300 hover:bg-red-500/25 hover:text-white transition-all cursor-pointer shrink-0"
                      >
                        ✕ Close
                      </button>
                    </div>

                    <form onSubmit={handleSaveTrackForm} className="space-y-4">
                      {uploadError && (
                        <div className="rounded-xl border border-red-500/40 bg-red-500/15 p-3 text-xs font-bold text-red-300 flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>{uploadError}</span>
                        </div>
                      )}

                      {/* 1. TITLE & CATEGORY */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-white mb-1.5">
                            1. Song Title <span className="text-amber-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. What the road took"
                            value={trackForm.title || ''}
                            onChange={(e) => setTrackForm({ ...trackForm, title: e.target.value })}
                            className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-sm font-bold text-white focus:border-amber-400 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-white mb-1.5">
                            2. Category
                          </label>
                          <select
                            value={
                              trackForm.category &&
                              ['francais', 'anglais', 'instrumentale', 'accapella'].includes(trackForm.category)
                                ? trackForm.category
                                : 'anglais'
                            }
                            onChange={(e) =>
                              setTrackForm({
                                ...trackForm,
                                category: e.target.value as 'francais' | 'anglais' | 'instrumentale' | 'accapella',
                              })
                            }
                            className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-sm font-bold text-white focus:border-amber-400 focus:outline-none cursor-pointer"
                          >
                            <option value="francais">🇫🇷 French</option>
                            <option value="anglais">🇬🇧 English</option>
                            <option value="instrumentale">🎹 Instrumental</option>
                            <option value="accapella">🎙️ Acapella</option>
                          </select>
                        </div>
                      </div>

                      {/* STOREFRONT SECTION (4 SECTIONS) */}
                      <div className="rounded-2xl border border-amber-500/25 bg-[#0a0b12] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <label className="block text-xs font-bold text-white">
                            Storefront Section (4 Sections)
                          </label>
                          <span className="text-[11px] font-mono text-amber-300">
                            Active:{' '}
                            {CATALOG_SECTIONS.find(
                              (s) => s.id === resolveTrackSection(trackForm)
                            )?.title || 'SONGS'}
                          </span>
                        </div>
                        <select
                          value={sanitizeCatalogSection(trackForm.catalogSection) || ''}
                          onChange={(e) =>
                            setTrackForm({
                              ...trackForm,
                              catalogSection: sanitizeCatalogSection(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-sm font-bold text-white focus:border-amber-400 focus:outline-none cursor-pointer"
                        >
                          <option value="">
                            Auto —{' '}
                            {CATALOG_SECTIONS.find(
                              (s) =>
                                s.id ===
                                resolveTrackSection({ ...trackForm, catalogSection: undefined })
                            )?.title || 'SONGS'}
                          </option>
                          {CATALOG_SECTIONS.map((sec, idx) => (
                            <option key={sec.id} value={sec.id}>
                              {idx + 1}. {sec.title}
                            </option>
                          ))}
                        </select>
                        <p className="text-[11px] text-neutral-400 mt-1.5">
                          Auto puts tracks with STEMS in Section 1, Song-only in Section 2, Acapella/Instrumental in Section 3, and Released $2 in Section 4. Pick a section to move this song manually.
                        </p>
                      </div>

                      {/* 3. STATUS (RELEASED / UNRELEASED) & 4. PRICE ($2 / $15 / $60 / $100) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-neutral-800 bg-[#0a0b12] p-4">
                        <div>
                          <label className="block text-xs font-bold text-white mb-2">
                            3. Status (Released / Unreleased)
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setTrackForm((prev) => ({
                                  ...prev,
                                  status: 'released',
                                  price:
                                    prev.price === CREEM_CONFIG.products.unreleasedWav.price || !prev.price
                                      ? CREEM_CONFIG.products.releasedMp3.price
                                      : prev.price,
                                }))
                              }
                              className={`rounded-xl border px-3 py-2.5 text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                (trackForm.status || '').toLowerCase() !== 'unreleased'
                                  ? 'border-rose-400 bg-rose-500/25 text-white ring-2 ring-rose-400/40'
                                  : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white'
                              }`}
                            >
                              <span>🔴</span>
                              <span>Released (MP3)</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setTrackForm((prev) => ({
                                  ...prev,
                                  status: 'unreleased',
                                  price:
                                    prev.price === CREEM_CONFIG.products.releasedMp3.price || !prev.price
                                      ? CREEM_CONFIG.products.unreleasedWav.price
                                      : prev.price,
                                }))
                              }
                              className={`rounded-xl border px-3 py-2.5 text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                (trackForm.status || '').toLowerCase() === 'unreleased'
                                  ? 'border-emerald-400 bg-emerald-500/25 text-white ring-2 ring-emerald-400/40'
                                  : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white'
                              }`}
                            >
                              <span>🟢</span>
                              <span>Unreleased (WAV)</span>
                            </button>
                          </div>
                          <label className="mt-2.5 flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900/70 px-3 py-2 text-[11px] font-semibold text-neutral-300 cursor-pointer hover:border-amber-500/40">
                            <input
                              type="checkbox"
                              checked={Boolean(trackForm.onlyInstrumental)}
                              onChange={(e) =>
                                setTrackForm((prev) => ({
                                  ...prev,
                                  onlyInstrumental: e.target.checked,
                                }))
                              }
                              className="h-3.5 w-3.5 rounded accent-amber-500"
                            />
                            <span>Instrumental only (show only in Section 2 INSTRUMENTALS)</span>
                          </label>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-white mb-2">
                            4. Price ($ USD) — Quick preset or custom
                          </label>
                          <div className="flex items-center gap-2 mb-2">
                            {[
                              { label: '$2.00', val: 2.0, status: 'released' as const },
                              { label: '$15.00', val: 15.0, status: 'unreleased' as const },
                              { label: '$60.00', val: 60.0 },
                              { label: '$100.00', val: 100.0 },
                            ].map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() =>
                                  setTrackForm((prev) => ({
                                    ...prev,
                                    price: preset.val,
                                    status: preset.status ? preset.status : prev.status || 'released',
                                  }))
                                }
                                className={`flex-1 rounded-lg border py-1.5 text-xs font-mono font-black transition-all cursor-pointer ${
                                  Number(trackForm.price) === preset.val
                                    ? 'border-amber-400 bg-amber-500 text-black'
                                    : 'border-neutral-700 bg-neutral-900 text-neutral-300 hover:border-amber-400/50'
                                }`}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            value={trackForm.price ?? 2.0}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value);
                              setTrackForm((prev) => ({
                                ...prev,
                                price: Number.isNaN(val) ? 0 : val,
                              }));
                            }}
                            className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm font-mono font-bold text-amber-300 focus:border-amber-400 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* 5. CREEM LINKS (FULL SONG / INSTRUMENTAL / ACAPELLA / STEMS + MIDI) */}
                      <div className="rounded-2xl border border-amber-500/30 bg-[#0a0b12] p-4 space-y-3">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <label className="block text-xs font-black text-amber-400 uppercase tracking-wider">
                            5. Card Creem Links (Full Song / Instrumental / Acapella / Stems + MIDI)
                          </label>
                          <span className="text-[10px] font-mono text-neutral-400">
                            Only filled links appear as buttons on the card
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          <div>
                            <label className="block text-xs font-bold text-white mb-1">
                              🔗 1. Creem Link FULL SONG <span className="text-amber-300 font-mono">($15 WAV / $2 Released)</span>
                            </label>
                            <input
                              type="url"
                              placeholder="https://www.creem.io/payment/prod_... (Full song)"
                              value={trackForm.creemUrl || ''}
                              onChange={(e) => setTrackForm({ ...trackForm, creemUrl: e.target.value })}
                              className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs sm:text-sm text-emerald-300 font-mono focus:border-amber-400 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-white mb-1">
                              🔗 2. Creem Link INSTRUMENTAL <span className="text-amber-300 font-mono">($30 WAV)</span> <span className="text-neutral-400 font-normal">(optional)</span>
                            </label>
                            <input
                              type="url"
                              placeholder="https://www.creem.io/payment/prod_... (Instrumental only, no vocals)"
                              value={trackForm.creemInstrumentalUrl || ''}
                              onChange={(e) =>
                                setTrackForm({ ...trackForm, creemInstrumentalUrl: e.target.value })
                              }
                              className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs sm:text-sm text-emerald-300 font-mono focus:border-amber-400 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-white mb-1">
                              🔗 3. Creem Link ACAPELLA <span className="text-amber-300 font-mono">($5 WAV)</span> <span className="text-neutral-400 font-normal">(optional)</span>
                            </label>
                            <input
                              type="url"
                              placeholder="https://www.creem.io/payment/prod_... (Vocals only, no instrumental)"
                              value={trackForm.creemAcapellaUrl || ''}
                              onChange={(e) =>
                                setTrackForm({ ...trackForm, creemAcapellaUrl: e.target.value })
                              }
                              className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs sm:text-sm text-emerald-300 font-mono focus:border-amber-400 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-amber-300 mb-1">
                              🎛️ 4. Creem Link STEMS + MIDI PACK <span className="text-amber-200 font-mono">($50 WAV + MIDI)</span> <span className="text-neutral-400 font-normal">(shown only when filled)</span>
                            </label>
                            <input
                              type="url"
                              id="admin-creem-stems-midi-input"
                              placeholder="https://www.creem.io/payment/prod_... (10 Stems + MIDI + Instrumental)"
                              value={trackForm.creemStemsMidiUrl || ''}
                              onChange={(e) =>
                                setTrackForm({ ...trackForm, creemStemsMidiUrl: e.target.value })
                              }
                              className="w-full rounded-xl border border-amber-500/40 bg-neutral-900 px-3.5 py-2 text-xs sm:text-sm text-amber-200 font-mono focus:border-amber-400 focus:outline-none"
                            />
                          </div>
                        </div>

                        <p className="text-[11px] text-neutral-400">
                          Each filled link automatically displays its button in order (<strong className="text-amber-300">1. FULL SONG</strong>, <strong className="text-amber-300">2. INSTRUMENTAL - $30</strong>, <strong className="text-amber-300">3. ACAPELLA - $5</strong>, <strong className="text-amber-300">4. STEMS + MIDI PACK - $50</strong>). No empty buttons are ever shown.
                        </p>
                      </div>

                      {/* 6. COVER ART (R2 LINK OR R2 UPLOAD) */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center rounded-2xl border border-neutral-800 bg-[#0a0b12] p-4">
                        <div className="sm:col-span-2 space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs font-bold text-white">
                              6. Cover Art (Public R2 Link or R2 Upload)
                            </label>
                            <span className="text-[10px] font-mono text-emerald-400">Permanent R2</span>
                          </div>
                          <input
                            type="text"
                            placeholder="https://pub-...r2.dev/covers/..."
                            value={trackForm.coverImage || ''}
                            onChange={(e) => setTrackForm({ ...trackForm, coverImage: e.target.value })}
                            className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
                          />

                          {isUploadingCover ? (
                            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-300 flex items-center justify-between">
                              <span className="flex items-center gap-2 font-bold">
                                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                Uploading cover to R2...
                              </span>
                              <span>{coverUploadProgress}%</span>
                            </div>
                          ) : (
                            <label className="flex items-center justify-center gap-2 cursor-pointer rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/20 transition-all">
                              <Upload className="h-4 w-4" />
                              <span>Upload Cover Image (R2)</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleCoverUpload}
                                className="hidden"
                              />
                            </label>
                          )}
                        </div>

                        <div className="flex flex-col items-center justify-center">
                          {trackForm.coverImage ? (
                            <div className="text-center space-y-1">
                              <img
                                src={trackForm.coverImage}
                                alt="Cover preview"
                                className="h-24 w-24 rounded-xl object-cover border border-amber-500/50 shadow-lg mx-auto"
                              />
                              <span className="block text-[10px] text-emerald-400 font-bold">✓ Active cover</span>
                            </div>
                          ) : (
                            <div className="h-24 w-24 rounded-xl border border-dashed border-neutral-700 flex items-center justify-center text-[11px] text-neutral-500">
                              No image
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 7. 4 SEPARATE R2 PREVIEW URL FIELDS (SONG / INSTRUMENTAL / ACAPELLA / RELEASED) */}
                      <div className="rounded-2xl border border-amber-500/30 bg-[#0a0b12] p-4 space-y-4">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <label className="block text-xs font-black text-amber-400 uppercase tracking-wider">
                            7. R2 30s MP3 Preview URLs (4 separate fields — zero fallback)
                          </label>
                          <span className="text-[10px] font-mono text-emerald-400">
                            Direct R2 · Empty = no Preview button
                          </span>
                        </div>

                        {/* 7A. Song Preview R2 URL */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <label className="block text-xs font-bold text-white">
                              🎵 1. Song Preview R2 URL (Section 1 COMPLETE SONGS)
                            </label>
                            <span className="text-[10px] font-mono text-neutral-400">Full song 30s MP3</span>
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              id="admin-song-preview-input"
                              placeholder="https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/..."
                              value={trackForm.audioPreviewUrl || ''}
                              onChange={(e) => setTrackForm({ ...trackForm, audioPreviewUrl: e.target.value })}
                              className="flex-1 rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
                            />
                            {trackForm.audioPreviewUrl && (
                              <button
                                type="button"
                                onClick={() => setTrackForm({ ...trackForm, audioPreviewUrl: '' })}
                                className="rounded-xl border border-red-500/40 bg-red-500/10 px-2.5 py-2 text-[11px] font-bold text-red-300 hover:bg-red-500/20 cursor-pointer shrink-0"
                              >
                                Clear
                              </button>
                            )}
                          </div>

                          {isUploadingAudio ? (
                            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2 text-xs text-amber-300 flex items-center justify-between">
                              <span className="flex items-center gap-2 font-bold">
                                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                Uploading Song 30s MP3 to R2...
                              </span>
                              <span>{audioUploadProgress}%</span>
                            </div>
                          ) : (
                            <label className="flex items-center justify-center gap-2 cursor-pointer rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-[11px] font-bold text-amber-300 hover:bg-amber-500/20 transition-all">
                              <Upload className="h-3.5 w-3.5" />
                              <span>Upload Song 30s MP3 (R2)</span>
                              <input
                                type="file"
                                accept="audio/mp3,audio/mpeg"
                                onChange={handleAudioUpload}
                                className="hidden"
                              />
                            </label>
                          )}

                          {trackForm.audioPreviewUrl && (
                            <audio
                              controls
                              preload="none"
                              src={trackForm.audioPreviewUrl}
                              className="w-full h-8 rounded-lg"
                            />
                          )}
                        </div>

                        {/* 7B. Instrumental Preview R2 URL */}
                        <div className="pt-3 border-t border-neutral-800/80 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <label className="block text-xs font-bold text-amber-300">
                              🎹 2. Instrumental Preview R2 URL (Section 2 INSTRUMENTALS)
                            </label>
                            <span className="text-[10px] font-mono text-neutral-400">
                              Empty = BUY button only (no Preview)
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              id="admin-instr-preview-input"
                              placeholder="https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/..."
                              value={trackForm.instrumentalPreviewUrl || ''}
                              onChange={(e) =>
                                setTrackForm({ ...trackForm, instrumentalPreviewUrl: e.target.value })
                              }
                              className="flex-1 rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
                            />
                            {trackForm.instrumentalPreviewUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setTrackForm({ ...trackForm, instrumentalPreviewUrl: '' })
                                }
                                className="rounded-xl border border-red-500/40 bg-red-500/10 px-2.5 py-2 text-[11px] font-bold text-red-300 hover:bg-red-500/20 cursor-pointer shrink-0"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          {isUploadingInstrAudio ? (
                            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2 text-xs text-amber-300 flex items-center gap-2 font-bold">
                              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                              Uploading Instrumental 30s MP3 to R2...
                            </div>
                          ) : (
                            <label className="flex items-center justify-center gap-2 cursor-pointer rounded-xl border border-neutral-700 bg-neutral-900/80 px-3 py-1.5 text-[11px] font-bold text-amber-300 hover:border-amber-500/50 transition-all">
                              <Upload className="h-3.5 w-3.5" />
                              <span>Upload Instrumental 30s MP3 (R2)</span>
                              <input
                                type="file"
                                accept="audio/mp3,audio/mpeg"
                                onChange={(e) => handleStemAudioUpload(e, 'instrumental')}
                                className="hidden"
                              />
                            </label>
                          )}
                          {trackForm.instrumentalPreviewUrl && (
                            <audio
                              controls
                              preload="none"
                              src={trackForm.instrumentalPreviewUrl}
                              className="w-full h-8 rounded-lg"
                            />
                          )}
                        </div>

                        {/* 7C. Acapella Preview R2 URL */}
                        <div className="pt-3 border-t border-neutral-800/80 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <label className="block text-xs font-bold text-amber-300">
                              🎙️ 3. Acapella Preview R2 URL (Section 3 ACAPELLAS)
                            </label>
                            <span className="text-[10px] font-mono text-neutral-400">
                              Empty = BUY button only (no Preview)
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              id="admin-acap-preview-input"
                              placeholder="https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/..."
                              value={trackForm.acapellaPreviewUrl || ''}
                              onChange={(e) =>
                                setTrackForm({ ...trackForm, acapellaPreviewUrl: e.target.value })
                              }
                              className="flex-1 rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
                            />
                            {trackForm.acapellaPreviewUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setTrackForm({ ...trackForm, acapellaPreviewUrl: '' })
                                }
                                className="rounded-xl border border-red-500/40 bg-red-500/10 px-2.5 py-2 text-[11px] font-bold text-red-300 hover:bg-red-500/20 cursor-pointer shrink-0"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          {isUploadingAcapAudio ? (
                            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2 text-xs text-amber-300 flex items-center gap-2 font-bold">
                              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                              Uploading Acapella 30s MP3 to R2...
                            </div>
                          ) : (
                            <label className="flex items-center justify-center gap-2 cursor-pointer rounded-xl border border-neutral-700 bg-neutral-900/80 px-3 py-1.5 text-[11px] font-bold text-amber-300 hover:border-amber-500/50 transition-all">
                              <Upload className="h-3.5 w-3.5" />
                              <span>Upload Acapella 30s MP3 (R2)</span>
                              <input
                                type="file"
                                accept="audio/mp3,audio/mpeg"
                                onChange={(e) => handleStemAudioUpload(e, 'acapella')}
                                className="hidden"
                              />
                            </label>
                          )}
                          {trackForm.acapellaPreviewUrl && (
                            <audio
                              controls
                              preload="none"
                              src={trackForm.acapellaPreviewUrl}
                              className="w-full h-8 rounded-lg"
                            />
                          )}
                        </div>

                        {/* 7D. Released Preview R2 URL */}
                        <div className="pt-3 border-t border-neutral-800/80 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <label className="block text-xs font-bold text-rose-300">
                              💿 4. Released Preview R2 URL (Section 4 RELEASED $2)
                            </label>
                            <span className="text-[10px] font-mono text-neutral-400">
                              30s MP3 preview for Released $2 tracks
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              id="admin-released-preview-input"
                              placeholder="https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/..."
                              value={trackForm.releasedPreviewUrl || ''}
                              onChange={(e) =>
                                setTrackForm({ ...trackForm, releasedPreviewUrl: e.target.value })
                              }
                              className="flex-1 rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
                            />
                            {trackForm.releasedPreviewUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setTrackForm({ ...trackForm, releasedPreviewUrl: '' })
                                }
                                className="rounded-xl border border-red-500/40 bg-red-500/10 px-2.5 py-2 text-[11px] font-bold text-red-300 hover:bg-red-500/20 cursor-pointer shrink-0"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          {isUploadingReleasedAudio ? (
                            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-xs text-rose-300 flex items-center gap-2 font-bold">
                              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                              Uploading Released 30s MP3 to R2...
                            </div>
                          ) : (
                            <label className="flex items-center justify-center gap-2 cursor-pointer rounded-xl border border-neutral-700 bg-neutral-900/80 px-3 py-1.5 text-[11px] font-bold text-rose-300 hover:border-rose-500/50 transition-all">
                              <Upload className="h-3.5 w-3.5" />
                              <span>Upload Released 30s MP3 (R2)</span>
                              <input
                                type="file"
                                accept="audio/mp3,audio/mpeg"
                                onChange={(e) => handleStemAudioUpload(e, 'released')}
                                className="hidden"
                              />
                            </label>
                          )}
                          {trackForm.releasedPreviewUrl && (
                            <audio
                              controls
                              preload="none"
                              src={trackForm.releasedPreviewUrl}
                              className="w-full h-8 rounded-lg"
                            />
                          )}
                        </div>
                      </div>

                      {/* SINGLE MAIN SAVE BUTTON */}
                      <div className="flex items-center justify-between gap-3 pt-4 border-t border-neutral-800">
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingTrack(false);
                            setEditingTrackId(null);
                          }}
                          className="rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-3 text-xs font-bold text-neutral-300 hover:bg-neutral-700 cursor-pointer"
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          id="save-track-submit-btn"
                          disabled={isSavingTrack}
                          className="flex-1 sm:flex-initial flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-8 py-3 text-sm font-black text-black hover:bg-emerald-400 active:scale-95 transition-all shadow-lg shadow-emerald-500/25 cursor-pointer disabled:opacity-50"
                        >
                          <Save className="h-4 w-4" />
                          <span>{isSavingTrack ? 'Saving...' : 'SAVE'}</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              );

              return (
                <>
                  {isEditingTrack && renderTrackEditorModal()}

                  {/* Track Filter Tabs & Search Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0a0b12] p-4 rounded-2xl border border-neutral-800">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAdminTrackFilter('all')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          adminTrackFilter === 'all'
                            ? 'bg-amber-500 text-black shadow-md'
                            : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                        }`}
                      >
                        All ({tracks.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdminTrackFilter('unreleased')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          adminTrackFilter === 'unreleased'
                            ? 'bg-emerald-500 text-black shadow-md'
                            : 'bg-neutral-900 text-emerald-400 hover:bg-neutral-800 border border-emerald-500/30'
                        }`}
                      >
                        1. Complete Songs ({tracks.filter((t) => (t.status || '').toLowerCase() === 'unreleased' && !t.onlyInstrumental).length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdminTrackFilter('instrumentals')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          adminTrackFilter === 'instrumentals'
                            ? 'bg-amber-400 text-black shadow-md'
                            : 'bg-neutral-900 text-amber-300 hover:bg-neutral-800 border border-amber-500/30'
                        }`}
                      >
                        2. Instrumentals ({tracks.filter((t) => Boolean(t.onlyInstrumental) || getTrackStemButtons(t).some((b) => b.type === 'instrumental')).length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdminTrackFilter('acapellas')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          adminTrackFilter === 'acapellas'
                            ? 'bg-amber-400 text-black shadow-md'
                            : 'bg-neutral-900 text-amber-300 hover:bg-neutral-800 border border-amber-500/30'
                        }`}
                      >
                        3. Acapellas ({tracks.filter((t) => getTrackStemButtons(t).some((b) => b.type === 'acapella')).length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdminTrackFilter('released')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          adminTrackFilter === 'released'
                            ? 'bg-rose-500 text-white shadow-md'
                            : 'bg-neutral-900 text-rose-400 hover:bg-neutral-800 border border-rose-500/30'
                        }`}
                      >
                        4. Released $2 ({tracks.filter((t) => (t.status || '').toLowerCase() !== 'unreleased' && !t.onlyInstrumental).length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdminTrackFilter('stems_midi')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          adminTrackFilter === 'stems_midi'
                            ? 'bg-amber-400 text-black shadow-md'
                            : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800 hover:border-amber-500/40'
                        }`}
                      >
                        5. Stems + MIDI ({tracks.filter((t) => Boolean(t.creemStemsMidiUrl && t.creemStemsMidiUrl.trim().startsWith('https://'))).length})
                      </button>
                    </div>

                    <div className="w-full sm:w-72">
                      <input
                        type="text"
                        placeholder="Search for a song..."
                        value={adminTrackSearch}
                        onChange={(e) => setAdminTrackSearch(e.target.value)}
                        className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* List of existing tracks in admin */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visibleAdminTracks.map((track) => {
                      const isUnreleased = (track.status || '').toLowerCase() === 'unreleased';
                      const isBeingEdited = isEditingTrack && editingTrackId === track.id;

                      return (
                        <div
                          key={track.id}
                          id={`admin-track-card-${track.id}`}
                          className={`flex flex-col justify-between rounded-2xl border p-4 transition-all ${
                            isBeingEdited
                              ? 'border-amber-400 bg-[#1a1812] ring-2 ring-amber-400/60 shadow-xl shadow-amber-500/10'
                              : isUnreleased
                              ? 'border-emerald-500/30 bg-[#0c1318] hover:border-emerald-500/60'
                              : 'border-rose-500/20 bg-[#120f14] hover:border-rose-500/50'
                          }`}
                        >
                          <div>
                            {/* Status Badge Header */}
                            <div className="flex items-center justify-between gap-2 mb-2.5 pb-2 border-b border-white/5">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                                    isUnreleased
                                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                      : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                  }`}
                                >
                                  <span>{isUnreleased ? '🟢' : '🔴'}</span>
                                  <span>{isUnreleased ? 'UNRELEASED' : 'RELEASED'}</span>
                                </span>
                              </div>

                              <span className="font-mono font-black text-amber-300 text-sm">
                                ${(Number(track.price) || CREEM_CONFIG.products.releasedMp3.price).toFixed(2)} {track.currency || '$'}
                              </span>
                            </div>

                            <div className="flex gap-3">
                              <img
                                src={track.coverImage}
                                alt={track.title}
                                className="h-16 w-16 rounded-xl object-cover border border-neutral-700 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <h4 className="font-bold text-white truncate text-sm">
                                  {track.title}
                                </h4>
                                <p className="text-xs text-neutral-400 mt-1 truncate">
                                  Category: {track.category || 'english'}
                                </p>
                                <div className="mt-1.5 flex items-center gap-1.5">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 shrink-0">
                                    Section:
                                  </span>
                                  <select
                                    aria-label={`Section for ${track.title}`}
                                    value={sanitizeCatalogSection(track.catalogSection) || ''}
                                    onChange={(e) => handleQuickChangeSection(track, e.target.value)}
                                    className="min-w-0 flex-1 rounded-lg border border-neutral-700 bg-neutral-900/90 px-2 py-1 text-[11px] font-bold text-amber-200 focus:border-amber-400 focus:outline-none cursor-pointer"
                                  >
                                    <option value="">
                                      Auto ({CATALOG_SECTIONS.find((s) => s.id === resolveTrackSection({ ...track, catalogSection: undefined }))?.title})
                                    </option>
                                    {CATALOG_SECTIONS.map((sec, idx) => (
                                      <option key={sec.id} value={sec.id}>
                                        {idx + 1}. {sec.title}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-1.5">
                                  {(() => {
                                    const activeStems = getTrackStemButtons(track);
                                    const hasStemsMidi = Boolean(
                                      track.creemStemsMidiUrl &&
                                        track.creemStemsMidiUrl.trim().startsWith('https://')
                                    );
                                    if (activeStems.length === 0 && !hasStemsMidi) {
                                      return (
                                        <span className="text-[11px] text-neutral-500 font-mono">
                                          ⏳ No Creem link
                                        </span>
                                      );
                                    }
                                    return (
                                      <>
                                        {activeStems.map((st) => (
                                          <span
                                            key={st.type}
                                            className="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[10px] font-mono font-bold text-emerald-300"
                                          >
                                            ✓ {st.type === 'chanson' ? 'Full Song' : st.label} ${Number.isInteger(st.price) ? st.price : st.price.toFixed(2)}
                                          </span>
                                        ))}
                                        {hasStemsMidi && (
                                          <span className="rounded-md bg-amber-500/15 border border-amber-500/40 px-1.5 py-0.5 text-[10px] font-mono font-bold text-amber-300">
                                            ✓ Stems + MIDI $50
                                          </span>
                                        )}
                                        {(() => {
                                          const previews = resolveTrackStemPreviewUrls(track);
                                          const hasInstrCreem = activeStems.some((s) => s.type === 'instrumental');
                                          const hasAcapCreem = activeStems.some((s) => s.type === 'acapella');
                                          return (
                                            <>
                                              {hasInstrCreem && (
                                                <span
                                                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-mono ${
                                                    previews.instrumental
                                                      ? 'bg-sky-500/15 border border-sky-500/30 text-sky-300'
                                                      : 'bg-neutral-900 border border-neutral-700 text-neutral-400'
                                                  }`}
                                                >
                                                  {previews.instrumental ? '▶ MP3 Instr R2' : 'No MP3 Instr'}
                                                </span>
                                              )}
                                              {hasAcapCreem && (
                                                <span
                                                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-mono ${
                                                    previews.acapella
                                                      ? 'bg-sky-500/15 border border-sky-500/30 text-sky-300'
                                                      : 'bg-neutral-900 border border-neutral-700 text-neutral-400'
                                                  }`}
                                                >
                                                  {previews.acapella ? '▶ MP3 Acap R2' : 'No MP3 Acap'}
                                                </span>
                                              )}
                                            </>
                                          );
                                        })()}
                                      </>
                                    );
                                  })()}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-col gap-2 border-t border-neutral-800/80 pt-3">
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                id={`edit-track-btn-${track.id}`}
                                onClick={() => handleOpenEditTrack(track)}
                                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-amber-400 bg-amber-500 px-3 py-2 text-xs font-black text-black hover:bg-amber-400 transition-all cursor-pointer shadow-sm"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </button>

                              {confirmDeleteTrackId === track.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTrack(track.id, track.title)}
                                    className="rounded-xl bg-red-600 px-3 py-2 text-xs font-black text-white hover:bg-red-500 cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteTrackId(null)}
                                    className="rounded-xl bg-neutral-800 px-2.5 py-2 text-xs font-semibold text-neutral-300 hover:bg-neutral-700 cursor-pointer"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteTrackId(track.id)}
                                  className="flex items-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20 transition-all cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* TAB 2: CREEM PAYMENTS & CONTACT */}
        {currentTab === 'payments' && (
          <form onSubmit={handleSavePayments} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Creem Payment Links &amp; Store Contact
                </h2>
                <p className="text-xs text-neutral-400">
                  All 3 Creem prices and payment links are managed in one config (<code className="text-amber-400">src/config/creem.ts</code>).
                </p>
              </div>

              <button
                type="submit"
                id="save-payments-btn"
                className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs sm:text-sm font-bold text-black hover:bg-amber-400 shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>Save Settings</span>
              </button>
            </div>

            {/* STOREFRONT HOW TO BUY TEXT & SEE FULL STORE ON CREEM BUTTON */}
            <div className="rounded-2xl border border-amber-500/40 bg-[#0f111a] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-sm font-black text-amber-400 uppercase tracking-wider">
                  <Sparkles className="h-5 w-5" />
                  <span>Top of Page: &quot;HOW TO BUY&quot; &amp; &quot;SEE FULL STORE ON CREEM&quot;</span>
                </div>
                <span className="rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-bold px-2 py-0.5 border border-emerald-500/30">
                  Saved to Server (PC &amp; Mobile)
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="block text-xs font-bold text-white">
                      1. &quot;HOW TO BUY&quot; Text (shown at top of catalog above songs)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setEditablePaymentConfig({
                          ...editablePaymentConfig,
                          howToBuyText: DEFAULT_HOW_TO_BUY_TEXT,
                        })
                      }
                      className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 underline cursor-pointer"
                    >
                      Reset default text
                    </button>
                  </div>
                  <textarea
                    id="admin-how-to-buy-textarea"
                    rows={5}
                    value={editablePaymentConfig.howToBuyText ?? DEFAULT_HOW_TO_BUY_TEXT}
                    onChange={(e) =>
                      setEditablePaymentConfig({
                        ...editablePaymentConfig,
                        howToBuyText: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-neutral-700 bg-black/60 px-3.5 py-2.5 text-xs sm:text-sm text-white font-mono leading-relaxed focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1.5">
                    2. &quot;SEE FULL STORE ON CREEM - VOIR TOUTE LA BOUTIQUE&quot; Button URL (Your full Creem Storefront / Vitrine)
                  </label>
                  <input
                    id="admin-creem-store-url-input"
                    type="url"
                    placeholder="https://creem.io/stores/fallen75"
                    value={editablePaymentConfig.creemStoreUrl ?? DEFAULT_CREEM_STORE_URL}
                    onChange={(e) =>
                      setEditablePaymentConfig({
                        ...editablePaymentConfig,
                        creemStoreUrl: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-amber-500/40 bg-black/60 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-300 font-mono focus:border-amber-400 focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-neutral-400">
                    Paste your full Creem Storefront (Vitrine) link here, then click <strong className="text-amber-300">Save Settings</strong>. Opens in a new tab.
                  </p>
                </div>
              </div>
            </div>

            {/* Active Creem Payment Links */}
            <div className="rounded-2xl border border-neutral-800 bg-[#0f111a] p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-400 uppercase tracking-wider">
                  <CreditCard className="h-5 w-5" />
                  <span>Creem Checkout Products (fallen75.com)</span>
                </div>
                <span className="rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-bold px-2 py-0.5 border border-emerald-500/30">
                  Active
                </span>
              </div>

              <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white text-xs">Per-Track Direct Creem Store Links</span>
                  <span className="font-mono font-black text-emerald-400 text-xs">
                    {Object.keys(TRACK_CREEM_LINKS).length} tracks linked • {Math.max(0, tracks.length - Object.keys(TRACK_CREEM_LINKS).length)} Coming Soon
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  {CREEM_CONFIG.checkoutNote}
                </p>
              </div>

              {/* STUDIO CONTACT INFORMATION & SOCIAL MEDIA */}
              <div className="rounded-2xl border border-neutral-800 bg-[#0f111a] p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 text-amber-400">
                  <MapPin className="h-5 w-5" />
                  <h3 className="text-base font-bold text-white">Studio Contact Information</h3>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  These details are displayed on the public storefront footer, hero section, and contact modal.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Official Studio Address
                    </label>
                    <input
                      type="text"
                      value={editablePaymentConfig.contactAddress || ''}
                      onChange={(e) =>
                        setEditablePaymentConfig({
                          ...editablePaymentConfig,
                          contactAddress: e.target.value,
                        })
                      }
                      placeholder="75 Rue de Paris, 75000 Paris, France"
                      className="w-full rounded-xl border border-neutral-700 bg-black/60 px-3.5 py-2.5 text-xs sm:text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Official Studio Email
                    </label>
                    <input
                      type="email"
                      value={editablePaymentConfig.contactEmail || ''}
                      onChange={(e) =>
                        setEditablePaymentConfig({
                          ...editablePaymentConfig,
                          contactEmail: e.target.value,
                        })
                      }
                      placeholder="lawofice66@gmail.com"
                      className="w-full rounded-xl border border-neutral-700 bg-black/60 px-3.5 py-2.5 text-xs sm:text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Studio Phone / WhatsApp (Optional)
                    </label>
                    <input
                      type="text"
                      value={editablePaymentConfig.contactPhone || ''}
                      onChange={(e) =>
                        setEditablePaymentConfig({
                          ...editablePaymentConfig,
                          contactPhone: e.target.value,
                        })
                      }
                      placeholder="+33 1 40 00 00 00"
                      className="w-full rounded-xl border border-neutral-700 bg-black/60 px-3.5 py-2.5 text-xs sm:text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-800/80">
                  <div className="flex items-center gap-2 text-amber-400 mb-3">
                    <Share2 className="h-4 w-4" />
                    <h4 className="text-sm font-bold text-white">Social Media & Streaming Channels</h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                        YouTube Channel
                      </label>
                      <input
                        type="url"
                        value={editablePaymentConfig.socialLinks?.youtube || ''}
                        onChange={(e) =>
                          setEditablePaymentConfig({
                            ...editablePaymentConfig,
                            socialLinks: {
                              ...editablePaymentConfig.socialLinks,
                              youtube: e.target.value,
                            },
                          })
                        }
                        placeholder="https://youtube.com/@fallen75"
                        className="w-full rounded-xl border border-neutral-700 bg-black/60 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                        Instagram Profile
                      </label>
                      <input
                        type="url"
                        value={editablePaymentConfig.socialLinks?.instagram || ''}
                        onChange={(e) =>
                          setEditablePaymentConfig({
                            ...editablePaymentConfig,
                            socialLinks: {
                              ...editablePaymentConfig.socialLinks,
                              instagram: e.target.value,
                            },
                          })
                        }
                        placeholder="https://instagram.com/fallen75"
                        className="w-full rounded-xl border border-neutral-700 bg-black/60 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                        X / Twitter Profile
                      </label>
                      <input
                        type="url"
                        value={editablePaymentConfig.socialLinks?.twitter || ''}
                        onChange={(e) =>
                          setEditablePaymentConfig({
                            ...editablePaymentConfig,
                            socialLinks: {
                              ...editablePaymentConfig.socialLinks,
                              twitter: e.target.value,
                            },
                          })
                        }
                        placeholder="https://x.com/fallen75"
                        className="w-full rounded-xl border border-neutral-700 bg-black/60 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                        SoundCloud Profile
                      </label>
                      <input
                        type="url"
                        value={editablePaymentConfig.socialLinks?.soundcloud || ''}
                        onChange={(e) =>
                          setEditablePaymentConfig({
                            ...editablePaymentConfig,
                            socialLinks: {
                              ...editablePaymentConfig.socialLinks,
                              soundcloud: e.target.value,
                            },
                          })
                        }
                        placeholder="https://soundcloud.com/fallen75"
                        className="w-full rounded-xl border border-neutral-700 bg-black/60 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                        Spotify Artist
                      </label>
                      <input
                        type="url"
                        value={editablePaymentConfig.socialLinks?.spotify || ''}
                        onChange={(e) =>
                          setEditablePaymentConfig({
                            ...editablePaymentConfig,
                            socialLinks: {
                              ...editablePaymentConfig.socialLinks,
                              spotify: e.target.value,
                            },
                          })
                        }
                        placeholder="https://open.spotify.com/artist/fallen75"
                        className="w-full rounded-xl border border-neutral-700 bg-black/60 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                        Telegram Channel / Contact
                      </label>
                      <input
                        type="url"
                        value={editablePaymentConfig.socialLinks?.telegram || ''}
                        onChange={(e) =>
                          setEditablePaymentConfig({
                            ...editablePaymentConfig,
                            socialLinks: {
                              ...editablePaymentConfig.socialLinks,
                              telegram: e.target.value,
                            },
                          })
                        }
                        placeholder="https://t.me/fallen75"
                        className="w-full rounded-xl border border-neutral-700 bg-black/60 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-black hover:bg-amber-400 shadow-xl shadow-amber-500/20 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>Save Payment Settings</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: ORDERS MANAGEMENT & VALIDATION */}
        {currentTab === 'orders' && (
          <div className="space-y-6">
            {/* Header & Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-neutral-800 bg-[#0f111a] p-4">
                <span className="text-xs font-mono text-neutral-400 block">TOTAL ORDERS</span>
                <span className="text-2xl font-black text-white font-mono mt-1 block">
                  {orders.length}
                </span>
              </div>

              <div className="rounded-2xl border border-amber-500/30 bg-amber-950/10 p-4">
                <span className="text-xs font-mono text-amber-400 block">PENDING VERIFICATION</span>
                <span className="text-2xl font-black text-amber-400 font-mono mt-1 block">
                  {pendingCount}
                </span>
              </div>

              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/10 p-4">
                <span className="text-xs font-mono text-emerald-400 block">CONFIRMED REVENUE</span>
                <span className="text-2xl font-black text-emerald-400 font-mono mt-1 block">
                  ${totalRevenue}
                </span>
              </div>
            </div>

            {/* Filter controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex rounded-xl bg-neutral-900 p-1 border border-neutral-800">
                <button
                  onClick={() => setOrderFilter('all')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    orderFilter === 'all' ? 'bg-amber-500 text-black' : 'text-neutral-400'
                  }`}
                >
                  All ({orders.length})
                </button>
                <button
                  onClick={() => setOrderFilter('pending')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    orderFilter === 'pending' ? 'bg-amber-500 text-black' : 'text-neutral-400'
                  }`}
                >
                  Pending ({pendingCount})
                </button>
                <button
                  onClick={() => setOrderFilter('confirmed')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    orderFilter === 'confirmed' ? 'bg-amber-500 text-black' : 'text-neutral-400'
                  }`}
                >
                  Confirmed ({confirmedCount})
                </button>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search by ID, email, TxID..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full sm:w-64 rounded-xl border border-neutral-800 bg-neutral-900/90 pl-8 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Orders Table */}
            <div className="overflow-x-auto rounded-2xl border border-neutral-800 bg-[#0f111a]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#141724] text-neutral-400 uppercase font-mono text-[10px] border-b border-neutral-800">
                  <tr>
                    <th className="p-3.5">Order ID</th>
                    <th className="p-3.5">Date</th>
                    <th className="p-3.5">Client</th>
                    <th className="p-3.5">Track</th>
                    <th className="p-3.5">Method & TxHash</th>
                    <th className="p-3.5">Amount</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Verification Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60 font-mono">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-neutral-500 font-sans">
                        No orders matching the criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const isPending = order.status === 'pending';
                      const isConfirmed = order.status === 'confirmed';

                      return (
                        <tr
                          key={order.id}
                          className={`hover:bg-neutral-900/40 transition-colors ${
                            isPending ? 'bg-amber-500/5' : ''
                          }`}
                        >
                          <td className="p-3.5 font-bold text-amber-400">{order.id}</td>
                          <td className="p-3.5 text-neutral-400">
                            {new Date(order.createdAt).toLocaleDateString('en-US', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="p-3.5 font-sans">
                            <span className="font-semibold text-white block">{order.clientEmail}</span>
                            {order.clientNotes && (
                              <span className="text-[10px] text-neutral-400 italic block">
                                "{order.clientNotes}"
                              </span>
                            )}
                          </td>
                          <td className="p-3.5 font-sans font-bold text-white">
                            {order.trackTitle}
                          </td>
                          <td className="p-3.5 max-w-[200px]">
                            <span className="font-bold text-amber-300 block">{order.paymentMethod}</span>
                            <span className="text-[10px] text-neutral-400 truncate block font-mono" title={order.txHashOrRef}>
                              {order.txHashOrRef}
                            </span>
                          </td>
                          <td className="p-3.5 font-bold text-white">
                            {order.price} {order.currency}
                          </td>
                          <td className="p-3.5 font-sans">
                            {isConfirmed && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                                <CheckCircle2 className="h-3 w-3" />
                                Verified (Download active)
                              </span>
                            )}
                            {isPending && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/30 animate-pulse">
                                <Clock className="h-3 w-3" />
                                Pending
                              </span>
                            )}
                            {order.status === 'rejected' && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400 border border-red-500/30">
                                <XCircle className="h-3 w-3" />
                                Rejected
                              </span>
                            )}
                          </td>
                          <td className="p-3.5 text-right font-sans">
                            <div className="flex items-center justify-end gap-1.5">
                              {isPending && (
                                <button
                                  onClick={() => handleConfirmOrder(order.id)}
                                  className="flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-bold text-black hover:bg-emerald-400 transition-all cursor-pointer shadow"
                                  title="Confirm payment and authorize download"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span>Verify payment</span>
                                </button>
                              )}

                              {isConfirmed && (
                                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Active Link
                                </span>
                              )}

                              {isPending && (
                                <button
                                  onClick={() => handleRejectOrder(order.id)}
                                  className="rounded-lg border border-neutral-700 bg-neutral-800 p-1 text-neutral-400 hover:text-red-400"
                                  title="Reject"
                                >
                                  <XCircle className="h-4 w-4" />
                                </button>
                              )}

                              <button
                                onClick={() => handleDeleteOrder(order.id)}
                                className="rounded-lg p-1 text-neutral-500 hover:text-red-400"
                                title="Delete"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: DEPLOYMENT GUIDE (CLOUDFLARE PAGES, R2 & D1) */}
        {currentTab === 'deployment' && (
          <div className="space-y-6">
            {/* Cloudflare Architecture Banner */}
            <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#0f111a] to-[#141824] p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-amber-500/20 p-2.5 text-amber-400 border border-amber-500/30">
                  <Cloud className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-white">
                    Cloudflare Architecture: Pages + Workers + R2 + D1
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Permanent storage for your audio files, cover art, and global SQL database.
                  </p>
                </div>
              </div>

              {/* Architecture 4-pillar diagram */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                <div className="rounded-xl border border-neutral-800 bg-neutral-900/80 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
                    <Cloud className="h-4 w-4" />
                    <span>Cloudflare Pages</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    Ultra-fast public storefront hosting with worldwide CDN and automated SSL certificate.
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-800 bg-neutral-900/80 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
                    <FileCode className="h-4 w-4" />
                    <span>Cloudflare Functions</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    Secure API in <code className="text-amber-300">/functions/api</code> managing uploads and orders.
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-800 bg-neutral-900/80 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
                    <HardDrive className="h-4 w-4" />
                    <span>Cloudflare R2</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    Permanent storage for all your MP3 audio files and artworks with zero egress bandwidth fees.
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-800 bg-neutral-900/80 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
                    <Database className="h-4 w-4" />
                    <span>Cloudflare D1</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    Persistent relational SQL database to store tracks, prices, and orders.
                  </p>
                </div>
              </div>

              {/* Step by step deployment */}
              <div className="space-y-4 pt-4">
                {/* Step 1 */}
                <div className="rounded-xl border border-neutral-800 bg-[#090a0f] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-black text-xs font-black">
                      1
                    </span>
                    <span>Create D1 Database and R2 Bucket on Cloudflare</span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    In your terminal using Cloudflare Wrangler:
                  </p>
                  <div className="rounded-lg bg-black/80 p-3 font-mono text-xs text-amber-300 select-all overflow-x-auto space-y-1">
                    <div className="text-neutral-500"># 1. Configured D1 Database: fallen75-db (ID: 812c3d47-fcbe-44fa-91ab-e5514cc5c7e5)</div>
                    <div className="text-neutral-500 pt-1"># 2. Initialize SQL tables on your production database:</div>
                    <div className="text-white">npx wrangler d1 execute fallen75-db --remote --file=./schema.sql</div>
                    <div className="text-neutral-500 pt-1"># 3. Configured R2 audio storage bucket:</div>
                    <div className="text-emerald-400">music-2026</div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="rounded-xl border border-neutral-800 bg-[#090a0f] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-black text-xs font-black">
                      2
                    </span>
                    <span>Deploy with Cloudflare Pages</span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Deploy your storefront in a single command or via GitHub:
                  </p>
                  <div className="rounded-lg bg-black/80 p-3 font-mono text-xs text-amber-300 select-all overflow-x-auto space-y-1">
                    <div>npm run build</div>
                    <div>npx wrangler pages deploy dist --project-name fallen75-france</div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="rounded-xl border border-neutral-800 bg-[#090a0f] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-black text-xs font-black">
                      3
                    </span>
                    <span>Bind variables in Cloudflare Dashboard</span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    On <strong>dash.cloudflare.com</strong> &gt; Your Pages project &gt; <strong>Settings</strong> &gt; <strong>Functions</strong>:
                  </p>
                  <ul className="list-disc list-inside text-xs text-neutral-300 space-y-1 font-mono">
                    <li><strong className="text-amber-300">D1 Database bindings</strong>: Variable = <code className="text-white">DB</code>, Database = <code className="text-white">fallen75-db</code></li>
                    <li><strong className="text-amber-300">R2 Bucket bindings</strong>: Variable = <code className="text-white">R2_BUCKET</code>, Bucket = <code className="text-white">music-2026</code></li>
                    <li><strong className="text-amber-300">Environment variable</strong>: <code className="text-white">ADMIN_PASSWORD</code> = <code className="text-emerald-400">fallen75</code> (Secret)</li>
                    <li><strong className="text-amber-300">R2 Public URL</strong>: <code className="text-sky-400 text-[11px]">https://fallen-music-store.lawofice66.workers.dev</code></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: BACKUP & SYSTEM SETTINGS */}
        {currentTab === 'backup' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="rounded-2xl border border-neutral-800 bg-[#0f111a] p-6 space-y-4">
              <h3 className="text-lg font-bold text-white">Backup & Data Export</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Export all your tracks, crypto wallet addresses, and order history into a JSON file to prevent any data loss and easily transfer your store across devices.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={onExportBackup}
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-black hover:bg-amber-400 cursor-pointer shadow"
                >
                  <Download className="h-4 w-4" />
                  <span>Export Backup (.JSON)</span>
                </button>

                <label className="flex items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-neutral-700 cursor-pointer">
                  <Upload className="h-4 w-4" />
                  <span>Restore a Backup</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          const content = event.target?.result as string;
                          if (content && onImportBackup(content)) {
                            triggerSuccessMessage('✓ Data restored successfully!');
                          } else {
                            alert('Invalid JSON file.');
                          }
                        };
                        reader.readAsText(file);
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Reset to defaults */}
            <div className="rounded-2xl border border-red-500/20 bg-red-950/10 p-6 space-y-3">
              <h3 className="text-sm font-bold text-red-400">Factory Reset</h3>
              <p className="text-xs text-neutral-400">
                Restore the original catalog of beats and initial crypto wallet addresses (TGCFdvC4qCJNUJpt31TyxuVCM1doERyJAe, 0x983d..., Hkxr...).
              </p>
              <button
                onClick={() => {
                  if (window.confirm('Do you want to reset all data to default values?')) {
                    onResetData();
                    triggerSuccessMessage('✓ Catalog and wallets reset to default values.');
                  }
                }}
                className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/20 px-4 py-2 text-xs font-bold text-red-300 hover:bg-red-500/30 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Reset to default data</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
