/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ExternalLink,
  GripVertical,
  Play,
  Plus,
  Search,
  Settings,
  Trash2,
  Tv,
  Pause,
  X,
} from 'lucide-react';
import { CommandPalette } from './components/CommandPalette';
import { DrawerPanel } from './components/DrawerPanel';
import { EditStudioView } from './components/EditStudioView';
import { MaskStudioView } from './components/MaskStudioView';
import { OutputWindow } from './components/OutputWindow';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { RightMonitors } from './components/RightMonitors';
import { SettingsModal } from './components/SettingsModal';
import { SlideCanvas } from './components/SlideCanvas';
import { SlideEditorModal } from './components/SlideEditorModal';
import { StageControlView } from './components/StageControlView';
import { StageWindow } from './components/StageWindow';
import { formatReference, searchScripture, SCRIPTURE_BOOKS, type ScriptureVerse } from './data/scripture';
import { INITIAL_MASKS, INITIAL_SNAPSHOT } from './data/seeds';
import type {
  ConsoleTab,
  DrawerTab,
  LiveOutputState,
  MediaAsset,
  OutputMask,
  OverlayPreset,
  ShowItem,
  SlideItem,
  SlideStyle,
  StageConfig,
  StrobeConfig,
  StudioSnapshot,
  TransitionEasing,
  TransitionType,
} from './types';
import { GROUP_COLORS, uid } from './utils/lyrics';
import { transposeKeyName } from './utils/chords';
import { deleteMediaBlob, saveMediaBlob } from './utils/mediaDb';
import {
  getViewUrl,
  loadStudioSnapshot,
  pingOutputStatus,
  publishLiveState,
  publishOutputCommand,
  saveStudioSnapshot,
  subscribeOutputAlive,
  subscribeSyncRequests,
} from './utils/sync';

function getInitialViewMode(): 'console' | 'output' | 'stage' {
  if (typeof window === 'undefined') return 'console';
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');
  if (view === 'output' || window.location.hash === '#output') return 'output';
  if (view === 'stage' || window.location.hash === '#stage') return 'stage';
  return 'console';
}

export default function App() {
  const viewMode = useMemo(() => getInitialViewMode(), []);
  if (viewMode === 'output') return <OutputWindow />;
  if (viewMode === 'stage') return <StageWindow />;
  return <OperatorConsole />;
}

function loadHydratedSnapshot(): StudioSnapshot {
  const saved = loadStudioSnapshot();
  if (!saved) return INITIAL_SNAPSHOT;
  // Backfill new chords & Tagalog translation fields onto matching seed demo slides if missing
  const seedDawn = INITIAL_SNAPSHOT.shows.find((s) => s.id === 'show-song-dawn');
  const hydratedShows = (saved.shows || INITIAL_SNAPSHOT.shows).map((sh) => {
    if (sh.id !== 'show-song-dawn' || !seedDawn) return sh;
    return {
      ...sh,
      slides: sh.slides.map((sl) => {
        const match = seedDawn.slides.find((x) => x.id === sl.id);
        if (!match) return sl;
        return {
          ...sl,
          translation: sl.translation ?? match.translation,
          chords: sl.chords ?? match.chords,
        };
      }),
    };
  });
  // One-time backfill for newly added multicolor galaxy & purple starlight backgrounds
  const mediaBackfills: Array<{ flag: string; ids: string[] }> = [
    {
      flag: 'stagedeck_galaxy_media_v1',
      ids: ['img-prism-galaxy', 'img-aurora-nebula', 'motion-galaxy-prism'],
    },
    {
      flag: 'stagedeck_purple_starlight_v1',
      ids: ['img-purple-starlight', 'motion-purple-starlight'],
    },
  ];
  let hydratedMedia = saved.media || INITIAL_SNAPSHOT.media;
  try {
    for (const batch of mediaBackfills) {
      if (!localStorage.getItem(batch.flag)) {
        const batchSet = new Set(batch.ids);
        const existingIds = new Set(hydratedMedia.map((m) => m.id));
        const additions = INITIAL_SNAPSHOT.media.filter(
          (m) => batchSet.has(m.id) && !existingIds.has(m.id)
        );
        if (additions.length > 0) {
          hydratedMedia = [...additions, ...hydratedMedia];
        }
        localStorage.setItem(batch.flag, '1');
      }
    }
  } catch {
    // Ignore storage quota/access issues
  }
  return {
    ...INITIAL_SNAPSHOT,
    ...saved,
    shows: hydratedShows,
    media: hydratedMedia,
    masks: Array.isArray(saved.masks) && saved.masks.length > 0 ? saved.masks : INITIAL_MASKS,
    activeMaskId: saved.activeMaskId ?? INITIAL_MASKS[0].id,
    maskEnabled: Boolean(saved.maskEnabled),
    showTranslation: saved.showTranslation !== undefined ? Boolean(saved.showTranslation) : true,
    strobe: saved.strobe || INITIAL_SNAPSHOT.strobe,
    transitionEasing: saved.transitionEasing || 'smooth',
  };
}

function OperatorConsole() {
  const [studio, setStudio] = useState<StudioSnapshot>(() => loadHydratedSnapshot());
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('show');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('shows');
  const [selectedShowId, setSelectedShowId] = useState<string>(
    () => loadHydratedSnapshot().shows[0]?.id || ''
  );
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [newShowModalOpen, setNewShowModalOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [autoAdvancePaused, setAutoAdvancePaused] = useState(false);
  const [fullscreenMode, setFullscreenMode] = useState<'output' | 'stage' | null>(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [outputTabOpen, setOutputTabOpen] = useState(false);
  const lastOutputAliveRef = useRef<number>(0);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(() => Date.now());
  const [toast, setToast] = useState<string | null>(null);
  const [creatingLineup, setCreatingLineup] = useState(false);
  const [newLineupName, setNewLineupName] = useState('');
  const [dragCueId, setDragCueId] = useState<string | null>(null);
  const [dragOverCueId, setDragOverCueId] = useState<string | null>(null);
  const [addCueShowId, setAddCueShowId] = useState('');

  // Full Scripture workspace view filters
  const [scriptureBook, setScriptureBook] = useState('Psalms');
  const [scriptureChapter, setScriptureChapter] = useState(23);
  const [scriptureQuery, setScriptureQuery] = useState('');

  // Live output state (mirrored instantaneously to pop-out windows)
  const [live, setLive] = useState<LiveOutputState>(() => {
    const snap = loadHydratedSnapshot();
    const firstShow = snap.shows[1] || snap.shows[0];
    const firstSlide = firstShow?.slides[1] || firstShow?.slides[0] || null;
    const secondSlide =
      firstShow && firstSlide
        ? firstShow.slides[firstShow.slides.findIndex((s) => s.id === firstSlide.id) + 1] || null
        : null;
    const theme = snap.themes.find((t) => t.id === firstShow?.themeId) || snap.themes[0];
    const activeMask = snap.masks.find((m) => m.id === snap.activeMaskId) || snap.masks[0] || null;
    return {
      activeShowId: firstShow?.id || null,
      activeSlideId: firstSlide?.id || null,
      activeSlide: firstSlide,
      nextSlide: secondSlide,
      activeShowTitle: firstShow?.title || '',
      activeShowSubtitle: firstShow?.subtitle || '',
      activeTranspose: firstShow?.transpose || 0,
      showTranslation: snap.showTranslation,
      strobe: snap.strobe,
      blinderPulseId: 0,
      activeBackground:
        firstSlide?.background ||
        firstShow?.defaultBackground || { kind: 'motion', value: 'midnight-pulse' },
      activeStyle: { ...theme.style, ...(firstSlide?.styleOverride || {}) },
      transition: snap.transition,
      transitionDurationMs: snap.transitionDurationMs,
      transitionEasing: snap.transitionEasing,
      activeMask,
      maskEnabled: snap.maskEnabled,
      blackout: false,
      clearText: false,
      clearMedia: false,
      logoVisible: false,
      logoText: snap.logoText,
      logoSubtext: snap.logoSubtext,
      frozen: false,
      activeOverlay: null,
      activeTimer: snap.timers[0] || null,
      stageConfig: snap.stageConfig,
      slideIndex: firstShow && firstSlide ? Math.max(0, firstShow.slides.indexOf(firstSlide)) : 0,
      slideCount: firstShow?.slides.length || 0,
      revision: 1,
      publishedAt: Date.now(),
    };
  });

  const liveRef = useRef(live);
  liveRef.current = live;

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist studio snapshot offline
  useEffect(() => {
    saveStudioSnapshot(studio);
    setLastSavedAt(Date.now());
  }, [studio]);

  // Broadcast live state to Audience Output & Stage Monitor windows
  useEffect(() => {
    publishLiveState(live);
  }, [live]);

  // Reply whenever a newly popped-out window requests initial sync
  useEffect(() => {
    return subscribeSyncRequests(() => {
      publishLiveState(liveRef.current);
    });
  }, []);

  // Track whether the separate Audience Output tab is currently open
  useEffect(() => {
    const unsubscribe = subscribeOutputAlive((alive, ts) => {
      if (alive) {
        lastOutputAliveRef.current = ts || Date.now();
        setOutputTabOpen(true);
      } else {
        lastOutputAliveRef.current = 0;
        setOutputTabOpen(false);
      }
    });
    pingOutputStatus();
    const watchdog = window.setInterval(() => {
      if (lastOutputAliveRef.current > 0 && Date.now() - lastOutputAliveRef.current > 15000) {
        lastOutputAliveRef.current = 0;
        setOutputTabOpen(false);
      }
    }, 3000);
    return () => {
      unsubscribe();
      window.clearInterval(watchdog);
    };
  }, []);

  // Keep live timer/stageConfig/logo/transition/mask synced when studio config changes
  useEffect(() => {
    const pinnedTimer = studio.timers.find((t) => t.showOnOutput) || studio.timers.find((t) => t.running) || studio.timers[0] || null;
    const activeMask = studio.masks.find((m) => m.id === studio.activeMaskId) || studio.masks[0] || null;
    setLive((prev) => ({
      ...prev,
      activeTimer: pinnedTimer,
      stageConfig: studio.stageConfig,
      logoText: studio.logoText,
      logoSubtext: studio.logoSubtext,
      transition: studio.transition,
      transitionDurationMs: studio.transitionDurationMs,
      transitionEasing: studio.transitionEasing,
      activeMask,
      maskEnabled: studio.maskEnabled,
      showTranslation: studio.showTranslation,
      strobe: studio.strobe,
      publishedAt: Date.now(),
    }));
  }, [
    studio.timers,
    studio.stageConfig,
    studio.logoText,
    studio.logoSubtext,
    studio.transition,
    studio.transitionDurationMs,
    studio.transitionEasing,
    studio.masks,
    studio.activeMaskId,
    studio.maskEnabled,
    studio.showTranslation,
    studio.strobe,
  ]);

  const activeProject = useMemo(
    () => studio.projects.find((p) => p.id === studio.activeProjectId) || studio.projects[0],
    [studio.projects, studio.activeProjectId]
  );

  const selectedShow = useMemo(
    () => studio.shows.find((s) => s.id === selectedShowId) || studio.shows[0],
    [studio.shows, selectedShowId]
  );

  const selectedTheme = useMemo(
    () => studio.themes.find((t) => t.id === selectedShow?.themeId) || studio.themes[0],
    [studio.themes, selectedShow?.themeId]
  );

  const fireSlide = useCallback(
    (show: ShowItem, slide: SlideItem) => {
      const idx = show.slides.findIndex((s) => s.id === slide.id);
      const next = idx >= 0 && idx < show.slides.length - 1 ? show.slides[idx + 1] : null;
      const theme = studio.themes.find((t) => t.id === show.themeId) || studio.themes[0];
      setLive((prev) => ({
        ...prev,
        activeShowId: show.id,
        activeSlideId: slide.id,
        activeSlide: slide,
        nextSlide: next,
        activeShowTitle: show.title,
        activeShowSubtitle: show.subtitle || '',
        activeTranspose: show.transpose || 0,
        activeBackground:
          slide.background || show.defaultBackground || prev.activeBackground,
        activeStyle: { ...theme.style, ...(slide.styleOverride || {}) },
        transition: slide.transitionOverride || studio.transition,
        blackout: false,
        clearText: false,
        logoVisible: false,
        slideIndex: Math.max(0, idx),
        slideCount: show.slides.length,
        revision: prev.revision + 1,
        publishedAt: Date.now(),
      }));
    },
    [studio.themes, studio.transition]
  );

  const stepSlide = useCallback(
    (delta: -1 | 1) => {
      const currentShow =
        studio.shows.find((s) => s.id === liveRef.current.activeShowId) || selectedShow;
      if (!currentShow || currentShow.slides.length === 0) return;
      const curIdx = currentShow.slides.findIndex((s) => s.id === liveRef.current.activeSlideId);
      const targetIdx =
        curIdx === -1
          ? 0
          : currentShow.loop && delta === 1 && curIdx === currentShow.slides.length - 1
          ? 0
          : Math.max(0, Math.min(currentShow.slides.length - 1, curIdx + delta));
      fireSlide(currentShow, currentShow.slides[targetIdx]);
    },
    [studio.shows, selectedShow, fireSlide]
  );

  // Auto-advance timer when active show configures autoAdvanceSec > 0
  useEffect(() => {
    const activeShow = studio.shows.find((s) => s.id === live.activeShowId);
    const sec = activeShow?.autoAdvanceSec || 0;
    if (!activeShow || sec <= 0 || autoAdvancePaused || live.blackout || live.frozen) return;
    const id = window.setInterval(() => {
      stepSlide(1);
    }, sec * 1000);
    return () => window.clearInterval(id);
  }, [studio.shows, live.activeShowId, live.blackout, live.frozen, autoAdvancePaused, stepSlide]);

  // Global keyboard shortcuts (disabled while typing in inputs/textareas)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setNewShowModalOpen(false);
        setSettingsModalOpen(false);
        setFullscreenMode(null);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        newShowModalOpen ||
        paletteOpen ||
        settingsModalOpen
      ) {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        stepSlide(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepSlide(-1);
      } else if (e.key.toLowerCase() === 'b') {
        setLive((p) => ({ ...p, blackout: !p.blackout, revision: p.revision + 1 }));
      } else if (e.key.toLowerCase() === 'c') {
        setLive((p) => ({ ...p, clearText: !p.clearText, revision: p.revision + 1 }));
      } else if (e.key.toLowerCase() === 'l') {
        setLive((p) => ({ ...p, logoVisible: !p.logoVisible, blackout: false, revision: p.revision + 1 }));
      } else if (e.key.toLowerCase() === 'f') {
        setLive((p) => ({ ...p, frozen: !p.frozen }));
      } else if (e.key.toLowerCase() === 'm') {
        setStudio((p) => ({ ...p, maskEnabled: !p.maskEnabled }));
      } else if (e.key.toLowerCase() === 'x') {
        setLive((p) => ({ ...p, blinderPulseId: p.blinderPulseId + 1 }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepSlide, newShowModalOpen, paletteOpen, settingsModalOpen, notify]);

  // Publish fresh live state right before a dedicated Audience Output / Stage Monitor tab opens
  const syncBeforePopOut = useCallback(() => {
    publishLiveState(liveRef.current);
    publishOutputCommand('OPEN_OUTPUT');
  }, []);

  const handleCloseOutputTab = useCallback(() => {
    publishOutputCommand('CLOSE_OUTPUT');
    lastOutputAliveRef.current = 0;
    setOutputTabOpen(false);
    notify('Output tab closed');
  }, [notify]);

  const openOutputWindow = useCallback(() => {
    setFullscreenMode('output');
  }, []);

  const openStageWindow = useCallback(() => {
    setFullscreenMode('stage');
  }, []);

  // Studio Mutations
  const handleCreateShow = (show: ShowItem, addToService: boolean) => {
    setStudio((prev) => ({
      ...prev,
      shows: [show, ...prev.shows],
      projects: addToService
        ? prev.projects.map((p) =>
            p.id === prev.activeProjectId
              ? { ...p, items: [...p.items, { id: uid('pi'), showId: show.id }] }
              : p
          )
        : prev.projects,
    }));
    setSelectedShowId(show.id);
    setConsoleTab('show');
    notify(`Created “${show.title}” (${show.slides.length} slides)`);
  };

  const handleAddShowToService = (showId: string) => {
    const show = studio.shows.find((s) => s.id === showId);
    setStudio((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === prev.activeProjectId
          ? { ...p, items: [...p.items, { id: uid('pi'), showId }] }
          : p
      ),
    }));
    if (show) notify(`Added “${show.title}” to service order.`);
  };

  const handleRemoveServiceItem = (itemId: string) => {
    setStudio((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === prev.activeProjectId
          ? { ...p, items: p.items.filter((i) => i.id !== itemId) }
          : p
      ),
    }));
  };

  const handleMoveServiceItem = (itemId: string, dir: -1 | 1) => {
    setStudio((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== prev.activeProjectId) return p;
        const idx = p.items.findIndex((i) => i.id === itemId);
        const nextIdx = idx + dir;
        if (idx === -1 || nextIdx < 0 || nextIdx >= p.items.length) return p;
        const items = [...p.items];
        const [moved] = items.splice(idx, 1);
        items.splice(nextIdx, 0, moved);
        return { ...p, items };
      }),
    }));
  };

  const handleReorderServiceItem = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    setStudio((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== prev.activeProjectId) return p;
        const fromIdx = p.items.findIndex((i) => i.id === fromId);
        const toIdx = p.items.findIndex((i) => i.id === toId);
        if (fromIdx === -1 || toIdx === -1) return p;
        const items = [...p.items];
        const [moved] = items.splice(fromIdx, 1);
        items.splice(toIdx, 0, moved);
        return { ...p, items };
      }),
    }));
  };

  const handleCreateLineup = () => {
    const clean = newLineupName.trim();
    if (!clean) return;
    const newId = uid('proj');
    const dateLabel = new Date().toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    setStudio((prev) => ({
      ...prev,
      activeProjectId: newId,
      projects: [...prev.projects, { id: newId, name: clean, dateLabel, items: [] }],
    }));
    setNewLineupName('');
    setCreatingLineup(false);
    notify(`Lineup “${clean}” created.`);
  };

  const handleDeleteActiveLineup = () => {
    if (studio.projects.length <= 1) return;
    const remaining = studio.projects.filter((p) => p.id !== studio.activeProjectId);
    setStudio((prev) => ({
      ...prev,
      activeProjectId: remaining[0].id,
      projects: remaining,
    }));
    notify('Lineup deleted.');
  };

  const handleApplyMediaBackground = (asset: MediaAsset) => {
    const bg = { kind: asset.kind, value: asset.src };
    setLive((prev) => ({
      ...prev,
      activeBackground: bg,
      clearMedia: false,
      blackout: false,
      revision: prev.revision + 1,
    }));
    if (selectedShow) {
      setStudio((prev) => ({
        ...prev,
        shows: prev.shows.map((s) =>
          s.id === selectedShow.id ? { ...s, defaultBackground: bg, updatedAt: Date.now() } : s
        ),
      }));
    }
    notify(`Applied “${asset.name}” background.`);
  };

  const handleUploadMediaFiles = async (files: FileList) => {
    const added: MediaAsset[] = [];
    for (const file of Array.from(files)) {
      const id = uid('up');
      await saveMediaBlob(id, file);
      const isVideo = file.type.startsWith('video/');
      added.push({
        id,
        name: file.name.replace(/\.[^.]+$/, ''),
        kind: isVideo ? 'video' : 'image',
        src: `idb://${id}`,
        mimeType: file.type,
        category: 'Uploads',
        isUserUpload: true,
      });
    }
    if (added.length > 0) {
      setStudio((prev) => ({ ...prev, media: [...added, ...prev.media] }));
      notify(`Imported ${added.length} media file${added.length > 1 ? 's' : ''} offline.`);
    }
  };

  const handleDeleteMedia = async (assetId: string) => {
    const target = studio.media.find((m) => m.id === assetId);
    if (target?.isUserUpload) {
      await deleteMediaBlob(assetId);
    }
    setStudio((prev) => ({ ...prev, media: prev.media.filter((m) => m.id !== assetId) }));
    notify(target ? `Deleted “${target.name}”` : 'Media deleted');
  };

  const handleDeleteShow = (showId: string) => {
    const target = studio.shows.find((s) => s.id === showId);
    const remainingShows = studio.shows.filter((s) => s.id !== showId);
    setStudio((prev) => ({
      ...prev,
      shows: prev.shows.filter((s) => s.id !== showId),
      projects: prev.projects.map((p) => ({
        ...p,
        items: p.items.filter((i) => i.showId !== showId),
      })),
    }));
    if (selectedShowId === showId) {
      setSelectedShowId(remainingShows[0]?.id || '');
    }
    if (live.activeShowId === showId) {
      setLive((prev) => ({
        ...prev,
        activeShowId: null,
        activeSlideId: null,
        activeSlide: null,
        nextSlide: null,
        slideIndex: 0,
        slideCount: 0,
      }));
    }
    notify(target ? `Deleted “${target.title}”` : 'Show deleted');
  };

  const handleDeleteTimer = (timerId: string) => {
    const target = studio.timers.find((t) => t.id === timerId);
    setStudio((prev) => ({
      ...prev,
      timers: prev.timers.filter((t) => t.id !== timerId),
    }));
    setLive((prev) =>
      prev.activeTimer?.id === timerId ? { ...prev, activeTimer: null } : prev
    );
    notify(target ? `Deleted “${target.name}”` : 'Timer deleted');
  };

  const handleGoLiveScripture = (verses: ScriptureVerse[]) => {
    if (verses.length === 0) return;
    const ref = formatReference(verses);
    const body = verses.map((v) => v.text).join(' ');
    const serifTheme =
      studio.themes.find((t) => t.id === 'theme-editorial-serif') || studio.themes[0];
    const virtualSlide: SlideItem = {
      id: uid('scr'),
      group: 'Scripture',
      label: ref,
      text: body,
      subtext: `${ref} (KJV)`,
    };
    setLive((prev) => ({
      ...prev,
      activeShowId: null,
      activeSlideId: virtualSlide.id,
      activeSlide: virtualSlide,
      nextSlide: null,
      activeShowTitle: ref,
      activeShowSubtitle: 'King James Version',
      activeStyle: serifTheme.style,
      blackout: false,
      clearText: false,
      logoVisible: false,
      slideIndex: 0,
      slideCount: 1,
      revision: prev.revision + 1,
      publishedAt: Date.now(),
    }));
    notify(`Scripture live: ${ref}`);
  };

  const handleAddScriptureToService = (verses: ScriptureVerse[]) => {
    if (verses.length === 0) return;
    const ref = formatReference(verses);
    const slides: SlideItem[] = verses.map((v) => ({
      id: uid('sl'),
      group: 'Scripture',
      label: `v.${v.verse}`,
      text: v.text,
      subtext: `${v.book} ${v.chapter}:${v.verse} (KJV)`,
    }));
    handleCreateShow(
      {
        id: uid('show'),
        title: ref,
        subtitle: 'King James Version',
        category: 'scripture',
        themeId: 'theme-editorial-serif',
        defaultBackground: selectedShow?.defaultBackground || {
          kind: 'image',
          value: INITIAL_SNAPSHOT.media[2].src,
        },
        slides,
        updatedAt: Date.now(),
      },
      true
    );
  };

  const handleApplyThemeToShow = (themeId: string) => {
    const theme = studio.themes.find((t) => t.id === themeId);
    if (!theme) return;
    if (selectedShow) {
      setStudio((prev) => ({
        ...prev,
        shows: prev.shows.map((s) =>
          s.id === selectedShow.id ? { ...s, themeId, updatedAt: Date.now() } : s
        ),
      }));
    }
    setLive((prev) => ({
      ...prev,
      activeStyle: theme.style,
      revision: prev.revision + 1,
    }));
    notify(`Theme set to “${theme.name}”`);
  };

  const handleUpdateThemeStyle = (themeId: string, patch: Partial<SlideStyle>) => {
    setStudio((prev) => ({
      ...prev,
      themes: prev.themes.map((t) =>
        t.id === themeId ? { ...t, style: { ...t.style, ...patch } } : t
      ),
    }));
    setLive((prev) => ({
      ...prev,
      activeStyle: { ...prev.activeStyle, ...patch },
      publishedAt: Date.now(),
    }));
  };

  const handleResetThemeStyle = (themeId: string) => {
    const seed = INITIAL_SNAPSHOT.themes.find((t) => t.id === themeId);
    if (!seed) return;
    setStudio((prev) => ({
      ...prev,
      themes: prev.themes.map((t) =>
        t.id === themeId ? { ...t, style: { ...seed.style } } : t
      ),
    }));
    setLive((prev) => ({
      ...prev,
      activeStyle: { ...seed.style },
      publishedAt: Date.now(),
    }));
    notify(`Reset “${seed.name}” text & color`);
  };

  const handleUpdateSlide = (slideId: string, patch: Partial<SlideItem>) => {
    if (!selectedShow) return;
    setStudio((prev) => ({
      ...prev,
      shows: prev.shows.map((s) =>
        s.id !== selectedShow.id
          ? s
          : {
              ...s,
              updatedAt: Date.now(),
              slides: s.slides.map((sl) => (sl.id === slideId ? { ...sl, ...patch } : sl)),
            }
      ),
    }));
    if (live.activeSlideId === slideId) {
      setLive((prev) => ({
        ...prev,
        activeSlide: prev.activeSlide ? { ...prev.activeSlide, ...patch } : prev.activeSlide,
        activeBackground: patch.background || prev.activeBackground,
      }));
    }
  };

  const handleUpdateSlideStyle = (slideId: string, stylePatch: Partial<SlideStyle>) => {
    if (!selectedShow) return;
    const target = selectedShow.slides.find((s) => s.id === slideId);
    const mergedOverride = { ...(target?.styleOverride || {}), ...stylePatch };
    handleUpdateSlide(slideId, { styleOverride: mergedOverride });
    if (live.activeSlideId === slideId) {
      setLive((prev) => ({
        ...prev,
        activeStyle: { ...prev.activeStyle, ...stylePatch },
      }));
    }
  };

  const handleAddSlide = () => {
    if (!selectedShow) return;
    const newSlide: SlideItem = {
      id: uid('sl'),
      group: 'Point',
      label: `Slide ${selectedShow.slides.length + 1}`,
      text: 'New slide text',
    };
    setStudio((prev) => ({
      ...prev,
      shows: prev.shows.map((s) =>
        s.id === selectedShow.id ? { ...s, slides: [...s.slides, newSlide] } : s
      ),
    }));
    setEditingSlideId(newSlide.id);
  };

  const handleDuplicateSlide = (slideId: string) => {
    if (!selectedShow) return;
    const idx = selectedShow.slides.findIndex((s) => s.id === slideId);
    if (idx === -1) return;
    const copy: SlideItem = {
      ...selectedShow.slides[idx],
      id: uid('sl'),
      label: `${selectedShow.slides[idx].label} copy`,
    };
    const nextSlides = [...selectedShow.slides];
    nextSlides.splice(idx + 1, 0, copy);
    setStudio((prev) => ({
      ...prev,
      shows: prev.shows.map((s) =>
        s.id === selectedShow.id ? { ...s, slides: nextSlides } : s
      ),
    }));
    setEditingSlideId(copy.id);
  };

  const handleDeleteSlide = (slideId: string) => {
    if (!selectedShow || selectedShow.slides.length <= 1) return;
    const remaining = selectedShow.slides.filter((s) => s.id !== slideId);
    setStudio((prev) => ({
      ...prev,
      shows: prev.shows.map((s) =>
        s.id === selectedShow.id ? { ...s, slides: remaining } : s
      ),
    }));
    if (editingSlideId === slideId) setEditingSlideId(remaining[0]?.id || null);
  };

  const handleMoveSlide = (slideId: string, dir: -1 | 1) => {
    if (!selectedShow) return;
    const idx = selectedShow.slides.findIndex((s) => s.id === slideId);
    const nextIdx = idx + dir;
    if (idx === -1 || nextIdx < 0 || nextIdx >= selectedShow.slides.length) return;
    const nextSlides = [...selectedShow.slides];
    const [moved] = nextSlides.splice(idx, 1);
    nextSlides.splice(nextIdx, 0, moved);
    setStudio((prev) => ({
      ...prev,
      shows: prev.shows.map((s) =>
        s.id === selectedShow.id ? { ...s, slides: nextSlides } : s
      ),
    }));
  };

  const handleToggleTimer = (timerId: string) => {
    setStudio((prev) => ({
      ...prev,
      timers: prev.timers.map((tm) => {
        if (tm.id !== timerId) return tm;
        if (tm.running) {
          const delta = tm.startedAt ? (Date.now() - tm.startedAt) / 1000 : 0;
          return {
            ...tm,
            running: false,
            startedAt: null,
            elapsedBeforePauseSec: tm.elapsedBeforePauseSec + delta,
          };
        }
        return { ...tm, running: true, startedAt: Date.now() };
      }),
    }));
  };

  const handleResetTimer = (timerId: string) => {
    setStudio((prev) => ({
      ...prev,
      timers: prev.timers.map((tm) =>
        tm.id === timerId
          ? { ...tm, running: false, startedAt: null, elapsedBeforePauseSec: 0 }
          : tm
      ),
    }));
  };

  const handleToggleTimerOutput = (timerId: string) => {
    setStudio((prev) => ({
      ...prev,
      timers: prev.timers.map((tm) => ({
        ...tm,
        showOnOutput: tm.id === timerId ? !tm.showOnOutput : false,
      })),
    }));
  };

  const handleSaveNow = () => {
    saveStudioSnapshot(studio);
    publishLiveState(liveRef.current);
    setLastSavedAt(Date.now());
    notify('All settings & shows saved.');
  };

  const handleResetDefaults = () => {
    setStudio(INITIAL_SNAPSHOT);
    setSelectedShowId(INITIAL_SNAPSHOT.shows[0]?.id || '');
    saveStudioSnapshot(INITIAL_SNAPSHOT);
    setLastSavedAt(Date.now());
    notify('Settings restored to defaults.');
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(studio, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stagedeck-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Service backup downloaded.');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as StudioSnapshot;
      if (!Array.isArray(parsed.shows) || !Array.isArray(parsed.projects)) {
        notify('Invalid backup file format.');
        return;
      }
      setStudio(parsed);
      setSelectedShowId(parsed.shows[0]?.id || '');
      notify('Backup restored successfully.');
    } catch {
      notify('Could not read backup JSON.');
    }
  };

  const scriptureMatches = useMemo(() => {
    if (scriptureQuery.trim()) return searchScripture(scriptureQuery);
    return searchScripture('', scriptureBook, scriptureChapter);
  }, [scriptureQuery, scriptureBook, scriptureChapter]);

  const activeScriptureBook =
    SCRIPTURE_BOOKS.find((b) => b.book === scriptureBook) || SCRIPTURE_BOOKS[0];

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0B0D11] text-[#E6E9EF]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="h-12 shrink-0 flex items-center justify-between gap-8 px-4 border-b border-white/[0.08] bg-[#0D1016]">
        {/* Zone 1: Single text element wordmark */}
        <span className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
          StageDeck
        </span>

        {/* Zone 2: 5 clean single-line navigation tabs */}
        <nav className="flex items-center gap-6 text-xs font-medium">
          {(
            [
              ['show', 'Show'],
              ['edit', 'Edit'],
              ['scripture', 'Scripture'],
              ['masks', 'Masks'],
              ['stage', 'Stage'],
            ] as [ConsoleTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setConsoleTab(id)}
              className={`h-12 px-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                consoleTab === id
                  ? 'border-[#E5A00D] text-white'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Install offline + Save/Settings + primary Output action */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          <button
            onClick={() => setSettingsModalOpen(true)}
            title="Save & Settings"
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-md bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.1] text-xs font-medium text-neutral-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Settings className="h-3.5 w-3.5 text-[#E5A00D]" />
            <span className="hidden sm:inline">Save</span>
          </button>
          {outputTabOpen ? (
            <button
              onClick={handleCloseOutputTab}
              title="Close the separate Audience Output tab"
              className="flex items-center gap-1.5 h-8 px-3.5 rounded-md bg-[#E5484D] hover:bg-[#DC3D43] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
              Close Output
            </button>
          ) : (
            <a
              href={getViewUrl('output')}
              target="stagedeck_output"
              onClick={syncBeforePopOut}
              title="Open separate Audience Output tab (no operator UI)"
              className="flex items-center gap-1.5 h-8 px-3.5 rounded-md bg-[#E5A00D] hover:bg-[#F0AF24] text-[#0B0D11] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Tv className="h-3.5 w-3.5" />
              Output
            </a>
          )}
        </div>
      </header>

      {/* Main 3-Column Studio Body */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Sidebar: Organized Lineup / Run of Show */}
        <aside className="w-[262px] shrink-0 hidden md:flex flex-col border-r border-white/[0.07] bg-[#11141A]">
          <div className="p-3 border-b border-white/[0.07] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Lineup
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCreatingLineup((v) => !v)}
                  className="flex items-center gap-1 h-6 px-2 rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.09] text-[10px] font-medium text-[#F6C453] transition-colors"
                  title="Create new lineup"
                >
                  <Plus className="h-3 w-3" />
                  New
                </button>
                {studio.projects.length > 1 && (
                  <button
                    onClick={handleDeleteActiveLineup}
                    className="h-6 w-6 flex items-center justify-center rounded bg-[#171B23] hover:bg-[#E5484D]/20 border border-white/[0.09] text-neutral-500 hover:text-[#FF8589] transition-colors"
                    title="Delete current lineup"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {creatingLineup ? (
              <div className="flex items-center gap-1.5">
                <input
                  value={newLineupName}
                  onChange={(e) => setNewLineupName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateLineup();
                    if (e.key === 'Escape') {
                      setCreatingLineup(false);
                      setNewLineupName('');
                    }
                  }}
                  autoFocus
                  placeholder="e.g. Sunday AM Worship"
                  className="flex-1 min-w-0 h-8 rounded bg-[#0B0D11] border border-[#E5A00D]/60 px-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none"
                />
                <button
                  onClick={handleCreateLineup}
                  className="h-8 px-2.5 rounded bg-[#E5A00D] text-[#0B0D11] text-[11px] font-semibold shrink-0"
                >
                  Add
                </button>
              </div>
            ) : (
              <select
                value={studio.activeProjectId}
                onChange={(e) => setStudio((p) => ({ ...p, activeProjectId: e.target.value }))}
                aria-label="Select lineup"
                className="w-full h-8 rounded bg-[#171B23] border border-white/[0.09] px-2 text-xs font-medium text-white focus:outline-none focus:border-[#E5A00D]"
              >
                {studio.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}

            <div className="flex items-center justify-between text-[11px] text-neutral-500">
              <span className="truncate">{activeProject?.dateLabel}</span>
              <span className="font-mono tabular-nums shrink-0">
                {activeProject?.items.length || 0} in lineup
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {(!activeProject || activeProject.items.length === 0) && (
              <div className="rounded-md border border-dashed border-white/[0.1] p-4 text-center text-[11px] text-neutral-500 leading-relaxed">
                Empty lineup. Add a song, scripture, or presentation below to organize your slides.
              </div>
            )}

            {activeProject?.items.map((ref, idx) => {
              const show = studio.shows.find((s) => s.id === ref.showId);
              if (!show) return null;
              const isSelected = selectedShow?.id === show.id;
              const isLiveShow = live.activeShowId === show.id;
              const isDragTarget = dragOverCueId === ref.id && dragCueId !== ref.id;
              return (
                <div
                  key={ref.id}
                  draggable
                  onDragStart={() => setDragCueId(ref.id)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverCueId !== ref.id) setDragOverCueId(ref.id);
                  }}
                  onDragLeave={() => {
                    if (dragOverCueId === ref.id) setDragOverCueId(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragCueId) handleReorderServiceItem(dragCueId, ref.id);
                    setDragCueId(null);
                    setDragOverCueId(null);
                  }}
                  onDragEnd={() => {
                    setDragCueId(null);
                    setDragOverCueId(null);
                  }}
                  onClick={() => {
                    setSelectedShowId(show.id);
                    if (consoleTab !== 'edit') setConsoleTab('show');
                  }}
                  onDoubleClick={() => {
                    setSelectedShowId(show.id);
                    if (show.slides[0]) fireSlide(show, show.slides[0]);
                  }}
                  className={`group rounded-md px-2 py-2 cursor-pointer border transition-colors ${
                    isDragTarget
                      ? 'border-[#E5A00D] bg-[#E5A00D]/10'
                      : isSelected
                      ? 'bg-[#1B202B] border-white/[0.15]'
                      : isLiveShow
                      ? 'bg-[#1D1517] border-[#E5484D]/40'
                      : 'border-transparent hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="flex items-start gap-1 min-w-0">
                      <GripVertical className="h-3.5 w-3.5 mt-0.5 text-neutral-600 group-hover:text-neutral-400 shrink-0 cursor-grab active:cursor-grabbing" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] text-[#E5A00D]/80 tabular-nums w-4 shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-xs font-medium text-white truncate">
                            {show.title}
                          </span>
                        </div>
                        <div className="pl-[22px] text-[11px] text-neutral-500 truncate mt-0.5 tabular-nums">
                          {isLiveShow ? 'Live · ' : ''}
                          {show.category} · {show.slides.length} slides
                          {show.key ? ` · ${show.key}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedShowId(show.id);
                          if (show.slides[0]) fireSlide(show, show.slides[0]);
                        }}
                        className="p-0.5 text-[#E5A00D] hover:text-[#F6C453]"
                        title="Go live (first slide)"
                      >
                        <Play className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveServiceItem(ref.id, -1);
                        }}
                        className="p-0.5 text-neutral-500 hover:text-white"
                        title="Move up"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveServiceItem(ref.id, 1);
                        }}
                        className="p-0.5 text-neutral-500 hover:text-white"
                        title="Move down"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveServiceItem(ref.id);
                        }}
                        className="p-0.5 text-neutral-500 hover:text-[#E5484D]"
                        title="Remove from lineup"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-2.5 border-t border-white/[0.07] space-y-1.5">
            {/* Quick Add existing show/song/scripture into active Lineup */}
            <div className="flex items-center gap-1.5">
              <select
                value={addCueShowId}
                onChange={(e) => setAddCueShowId(e.target.value)}
                aria-label="Choose cue to add to lineup"
                className="flex-1 min-w-0 h-8 rounded-md bg-[#0B0D11] border border-white/[0.09] px-2 text-[11px] text-neutral-200 focus:outline-none focus:border-[#E5A00D]"
              >
                <option value="">+ Add to lineup…</option>
                {studio.shows.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  if (!addCueShowId) return;
                  handleAddShowToService(addCueShowId);
                  setAddCueShowId('');
                }}
                disabled={!addCueShowId}
                className="h-8 px-2.5 rounded-md bg-[#E5A00D] disabled:opacity-40 text-[#0B0D11] text-[11px] font-semibold shrink-0 transition-opacity"
              >
                Add
              </button>
            </div>
            <button
              onClick={() => setNewShowModalOpen(true)}
              className="w-full flex items-center justify-center gap-1.5 h-8 rounded-md bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.09] text-xs font-medium text-neutral-200 transition-colors"
            >
              <Plus className="h-3.5 w-3.5 text-[#E5A00D]" />
              New Show / Lyrics
            </button>
            <button
              onClick={() => setPaletteOpen(true)}
              className="w-full flex items-center justify-between h-8 px-2.5 rounded-md bg-[#0B0D11] hover:bg-[#151821] border border-white/[0.07] text-xs text-neutral-400 transition-colors"
            >
              <span className="flex items-center gap-1.5">
                <Search className="h-3 w-3" />
                Quick Jump…
              </span>
              <kbd className="font-mono text-[10px] text-neutral-500">⌘K</kbd>
            </button>
          </div>
        </aside>

        {/* Center Workspace */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden bg-[#0B0D11]">
          {/* SHOW MODE: Live Slide Grid */}
          {consoleTab === 'show' && selectedShow && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-white/[0.07] bg-[#0F1218] shrink-0">
                <div className="min-w-0">
                  <h1 className="font-display text-sm font-semibold text-white truncate">
                    {selectedShow.title}
                  </h1>
                  <p className="text-[11px] text-neutral-400 truncate mt-0.5 tabular-nums">
                    {selectedShow.subtitle || selectedShow.category}
                    {selectedShow.key ? ` · Key ${selectedShow.key}` : ''}
                    {selectedShow.tempo ? ` · ${selectedShow.tempo} BPM` : ''}
                    {` · ${selectedShow.slides.length} slides`}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                  {selectedShow.category === 'song' && (
                    <>
                      <button
                        onClick={() =>
                          setStudio((p) => ({ ...p, showTranslation: !p.showTranslation }))
                        }
                        className={`h-7 px-2.5 rounded text-xs font-medium border transition-colors whitespace-nowrap ${
                          studio.showTranslation
                            ? 'bg-[#E5A00D]/20 text-[#F6C453] border-[#E5A00D]/50'
                            : 'bg-[#171B23] text-neutral-400 border-white/[0.08] hover:text-white'
                        }`}
                      >
                        Dual Lyrics
                      </button>
                      {selectedShow.key && (
                        <div className="flex items-center rounded bg-[#171B23] border border-white/[0.08] overflow-hidden h-7">
                          <button
                            onClick={() => {
                              const next = (selectedShow.transpose || 0) - 1;
                              setStudio((p) => ({
                                ...p,
                                shows: p.shows.map((s) =>
                                  s.id === selectedShow.id ? { ...s, transpose: next } : s
                                ),
                              }));
                              if (live.activeShowId === selectedShow.id) {
                                setLive((p) => ({ ...p, activeTranspose: next }));
                              }
                            }}
                            title="Transpose down 1 semitone (Stage Monitor chords)"
                            className="px-2 h-full text-xs text-neutral-300 hover:bg-white/10"
                          >
                            −
                          </button>
                          <span className="px-2 font-mono text-[11px] text-[#F6C453] tabular-nums whitespace-nowrap">
                            Key {transposeKeyName(selectedShow.key, selectedShow.transpose || 0)}
                          </span>
                          <button
                            onClick={() => {
                              const next = (selectedShow.transpose || 0) + 1;
                              setStudio((p) => ({
                                ...p,
                                shows: p.shows.map((s) =>
                                  s.id === selectedShow.id ? { ...s, transpose: next } : s
                                ),
                              }));
                              if (live.activeShowId === selectedShow.id) {
                                setLive((p) => ({ ...p, activeTranspose: next }));
                              }
                            }}
                            title="Transpose up 1 semitone (Stage Monitor chords)"
                            className="px-2 h-full text-xs text-neutral-300 hover:bg-white/10"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </>
                  )}
                  {(selectedShow.autoAdvanceSec || 0) > 0 && (
                    <button
                      onClick={() => setAutoAdvancePaused((v) => !v)}
                      className="flex items-center gap-1.5 h-7 px-2.5 rounded bg-white/[0.07] hover:bg-white/[0.12] text-xs text-neutral-200 whitespace-nowrap"
                    >
                      {autoAdvancePaused ? (
                        <Play className="h-3 w-3" />
                      ) : (
                        <Pause className="h-3 w-3" />
                      )}
                      {autoAdvancePaused
                        ? 'Resume Loop'
                        : `Auto ${selectedShow.autoAdvanceSec}s`}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setEditingSlideId(selectedShow.slides[0]?.id || null);
                      setConsoleTab('edit');
                    }}
                    className="h-7 px-3 rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.09] text-xs font-medium text-neutral-200 transition-colors whitespace-nowrap"
                  >
                    Edit Slides
                  </button>
                  <button
                    onClick={() => {
                      if (selectedShow.slides[0]) fireSlide(selectedShow, selectedShow.slides[0]);
                    }}
                    className="h-7 px-3 rounded bg-[#E5484D] hover:bg-[#F0575C] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Start Show
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {selectedShow.slides.map((slide, idx) => {
                    const isLive =
                      live.activeShowId === selectedShow.id &&
                      live.activeSlideId === slide.id &&
                      !live.blackout;
                    const bg =
                      slide.background ||
                      selectedShow.defaultBackground || {
                        kind: 'motion',
                        value: 'midnight-pulse',
                      };
                    const style: SlideStyle = {
                      ...selectedTheme.style,
                      ...(slide.styleOverride || {}),
                    };
                    return (
                      <button
                        key={slide.id}
                        onClick={() => fireSlide(selectedShow, slide)}
                        className={`group text-left rounded-md overflow-hidden border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A00D] ${
                          isLive
                            ? 'border-[#E5484D] ring-1 ring-[#E5484D]/50 bg-[#1B1417]'
                            : 'border-white/[0.08] hover:border-[#E5A00D]/70 bg-[#13161E]'
                        }`}
                      >
                        <div className="relative">
                          <SlideCanvas
                            text={slide.text}
                            translation={slide.translation}
                            showTranslation={studio.showTranslation}
                            subtext={slide.subtext}
                            background={bg}
                            style={style}
                            activeMask={live.activeMask}
                            maskEnabled={live.maskEnabled}
                            animateMotion={false}
                            isThumbnail
                          />
                          {isLive && (
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#E5484D] text-white">
                              Live
                            </span>
                          )}
                        </div>
                        <div className="px-2.5 py-1.5 flex items-center justify-between gap-2 border-t border-white/[0.06]">
                          <span
                            className="text-[11px] font-semibold truncate"
                            style={{ color: GROUP_COLORS[slide.group] }}
                          >
                            {slide.label}
                          </span>
                          <span className="font-mono text-[10px] text-neutral-500 tabular-nums shrink-0">
                            {idx + 1}
                          </span>
                        </div>
                      </button>
                    );
                  })}

                  <button
                    onClick={() => {
                      handleAddSlide();
                      setConsoleTab('edit');
                    }}
                    className="aspect-[16/11] rounded-md border border-dashed border-white/[0.14] hover:border-[#E5A00D]/70 bg-[#0F1218] hover:bg-[#141821] flex flex-col items-center justify-center gap-1.5 text-neutral-500 hover:text-neutral-200 transition-colors"
                  >
                    <Plus className="h-5 w-5" />
                    <span className="text-xs font-medium">Add Slide</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* EDIT MODE */}
          {consoleTab === 'edit' && selectedShow && (
            <EditStudioView
              show={selectedShow}
              selectedSlideId={editingSlideId}
              theme={selectedTheme}
              media={studio.media}
              onSelectSlide={setEditingSlideId}
              onUpdateSlide={handleUpdateSlide}
              onUpdateSlideStyle={handleUpdateSlideStyle}
              onAddSlide={handleAddSlide}
              onDuplicateSlide={handleDuplicateSlide}
              onDeleteSlide={handleDeleteSlide}
              onMoveSlide={handleMoveSlide}
              onUpdateShowMeta={(patch) =>
                setStudio((prev) => ({
                  ...prev,
                  shows: prev.shows.map((s) =>
                    s.id === selectedShow.id ? { ...s, ...patch, updatedAt: Date.now() } : s
                  ),
                }))
              }
            />
          )}

          {/* SCRIPTURE WORKSPACE MODE */}
          {consoleTab === 'scripture' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.07] bg-[#0F1218] flex flex-wrap items-center gap-2.5 shrink-0">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    value={scriptureQuery}
                    onChange={(e) => setScriptureQuery(e.target.value)}
                    placeholder="Search reference or word (e.g. Isaiah 41, rest)…"
                    className="h-8 w-64 rounded bg-[#171B23] border border-white/[0.09] pl-8 pr-2.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E5A00D]"
                  />
                </div>
                <select
                  value={scriptureBook}
                  onChange={(e) => {
                    const b = SCRIPTURE_BOOKS.find((x) => x.book === e.target.value);
                    setScriptureBook(e.target.value);
                    setScriptureChapter(b?.chapters[0] || 1);
                    setScriptureQuery('');
                  }}
                  aria-label="Bible book"
                  className="h-8 rounded bg-[#171B23] border border-white/[0.09] px-2.5 text-xs text-white"
                >
                  {SCRIPTURE_BOOKS.map((b) => (
                    <option key={b.book} value={b.book}>
                      {b.book}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1">
                  {activeScriptureBook.chapters.map((ch) => (
                    <button
                      key={ch}
                      onClick={() => {
                        setScriptureChapter(ch);
                        setScriptureQuery('');
                      }}
                      className={`h-8 min-w-8 px-2 rounded text-xs font-mono tabular-nums transition-colors ${
                        !scriptureQuery && scriptureChapter === ch
                          ? 'bg-[#E5A00D] text-[#0B0D11] font-semibold'
                          : 'bg-[#171B23] text-neutral-300 border border-white/[0.07] hover:bg-[#1E232E]'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
                {scriptureMatches.length > 0 && (
                  <button
                    onClick={() => handleAddScriptureToService(scriptureMatches)}
                    className="ml-auto h-8 px-3 rounded bg-white/[0.08] hover:bg-white/[0.15] text-xs font-medium text-white whitespace-nowrap"
                  >
                    + Save {formatReference(scriptureMatches)} to Service
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 lg:grid-cols-2 gap-2.5 content-start">
                {scriptureMatches.map((v) => (
                  <button
                    key={`${v.book}-${v.chapter}-${v.verse}`}
                    onClick={() => handleGoLiveScripture([v])}
                    className="text-left p-3.5 rounded-md bg-[#131720] hover:bg-[#1A1F2B] border border-white/[0.08] hover:border-[#E5A00D]/70 transition-colors flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#E5A00D] tabular-nums flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5" />
                        {v.book} {v.chapter}:{v.verse}
                      </span>
                      <span className="text-[11px] text-neutral-500">Click to project live</span>
                    </div>
                    <p className="text-sm text-neutral-200 leading-relaxed">{v.text}</p>
                  </button>
                ))}
                {scriptureMatches.length === 0 && (
                  <div className="col-span-full py-12 text-center text-sm text-neutral-500">
                    No verses match “{scriptureQuery}”. Try searching “John 3”, “Psalms 23”, or “faith”.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MASKS STUDIO MODE */}
          {consoleTab === 'masks' && (
            <MaskStudioView
              masks={studio.masks}
              activeMaskId={studio.activeMaskId}
              maskEnabled={studio.maskEnabled}
              live={live}
              onSelectMask={(maskId) => setStudio((p) => ({ ...p, activeMaskId: maskId }))}
              onToggleMaskEnabled={(enabled) => setStudio((p) => ({ ...p, maskEnabled: enabled }))}
              onUpdateMask={(maskId, patch: Partial<OutputMask>) =>
                setStudio((p) => ({
                  ...p,
                  masks: p.masks.map((m) => (m.id === maskId ? { ...m, ...patch } : m)),
                }))
              }
              onAddMask={(mask: OutputMask) =>
                setStudio((p) => ({
                  ...p,
                  masks: [...p.masks, mask],
                  activeMaskId: mask.id,
                  maskEnabled: true,
                }))
              }
              onDeleteMask={(maskId) =>
                setStudio((p) => {
                  const next = p.masks.filter((m) => m.id !== maskId);
                  return {
                    ...p,
                    masks: next,
                    activeMaskId:
                      p.activeMaskId === maskId ? next[0]?.id || null : p.activeMaskId,
                  };
                })
              }
            />
          )}

          {/* STAGE CONTROL MODE */}
          {consoleTab === 'stage' && (
            <StageControlView
              live={live}
              stageConfig={studio.stageConfig}
              logoText={studio.logoText}
              logoSubtext={studio.logoSubtext}
              lastSavedAt={lastSavedAt}
              onSaveNow={handleSaveNow}
              onUpdateStageConfig={(patch: Partial<StageConfig>) =>
                setStudio((p) => ({ ...p, stageConfig: { ...p.stageConfig, ...patch } }))
              }
              onUpdateLogo={(logoText, logoSubtext) =>
                setStudio((p) => ({ ...p, logoText, logoSubtext }))
              }
              onOpenStageWindow={syncBeforePopOut}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
            />
          )}
        </main>

        {/* Right Broadcast Monitor Rack */}
        <RightMonitors
          live={live}
          previewSlide={live.nextSlide}
          previewStyle={live.activeStyle}
          previewBackground={live.nextSlide?.background || live.activeBackground}
          safeAreaVisible={studio.safeAreaVisible}
          masks={studio.masks}
          activeMaskId={studio.activeMaskId}
          onPrev={() => stepSlide(-1)}
          onNext={() => stepSlide(1)}
          onToggleBlackout={() =>
            setLive((p) => ({ ...p, blackout: !p.blackout, revision: p.revision + 1 }))
          }
          onToggleClearText={() =>
            setLive((p) => ({ ...p, clearText: !p.clearText, revision: p.revision + 1 }))
          }
          onToggleClearMedia={() =>
            setLive((p) => ({ ...p, clearMedia: !p.clearMedia, revision: p.revision + 1 }))
          }
          onToggleLogo={() =>
            setLive((p) => ({
              ...p,
              logoVisible: !p.logoVisible,
              blackout: false,
              revision: p.revision + 1,
            }))
          }
          onToggleFreeze={() => setLive((p) => ({ ...p, frozen: !p.frozen }))}
          onToggleMask={() => setStudio((p) => ({ ...p, maskEnabled: !p.maskEnabled }))}
          onSelectMask={(maskId) =>
            setStudio((p) => ({ ...p, activeMaskId: maskId, maskEnabled: true }))
          }
          onOpenMaskStudio={() => setConsoleTab('masks')}
          onClearAll={() =>
            setLive((p) => ({
              ...p,
              clearText: true,
              clearMedia: true,
              activeOverlay: null,
              logoVisible: false,
              revision: p.revision + 1,
            }))
          }
          onClearOverlay={() =>
            setLive((p) => ({ ...p, activeOverlay: null, revision: p.revision + 1 }))
          }
          onToggleSafeArea={() =>
            setStudio((p) => ({ ...p, safeAreaVisible: !p.safeAreaVisible }))
          }
          onSetTransition={(t: TransitionType) => {
            setStudio((p) => ({ ...p, transition: t }));
            setLive((p) => ({ ...p, transition: t, revision: p.revision + 1 }));
          }}
          onSetTransitionDuration={(ms: number) =>
            setStudio((p) => ({ ...p, transitionDurationMs: ms }))
          }
          onSetTransitionEasing={(ez: TransitionEasing) => {
            setStudio((p) => ({ ...p, transitionEasing: ez }));
            setLive((p) => ({ ...p, transitionEasing: ez, revision: p.revision + 1 }));
          }}
          onReplayTransition={() =>
            setLive((p) => ({ ...p, blackout: false, revision: p.revision + 1 }))
          }
          onUpdateStrobe={(patch: Partial<StrobeConfig>) =>
            setStudio((p) => ({ ...p, strobe: { ...p.strobe, ...patch } }))
          }
          onTriggerBlinder={() =>
            setLive((p) => ({ ...p, blinderPulseId: p.blinderPulseId + 1 }))
          }
          onOpenFxTab={() => {
            setDrawerTab('fx');
            setDrawerOpen(true);
          }}
          outputTabOpen={outputTabOpen}
          onOpenOutputWindow={syncBeforePopOut}
          onCloseOutputWindow={handleCloseOutputTab}
          onOpenStageWindow={syncBeforePopOut}
        />
      </div>

      {/* Collapsible Bottom Resource Drawer */}
      <DrawerPanel
        open={drawerOpen}
        onToggleOpen={() => setDrawerOpen((v) => !v)}
        activeTab={drawerTab}
        onChangeTab={setDrawerTab}
        shows={studio.shows}
        media={studio.media}
        overlays={studio.overlays}
        timers={studio.timers}
        themes={studio.themes}
        activeOverlayId={live.activeOverlay?.id || null}
        activeShowThemeId={selectedShow?.themeId || null}
        onSelectShow={(id) => {
          setSelectedShowId(id);
          setConsoleTab('show');
        }}
        onAddShowToService={handleAddShowToService}
        onDeleteShow={handleDeleteShow}
        onOpenNewShowModal={() => setNewShowModalOpen(true)}
        onApplyMediaBackground={handleApplyMediaBackground}
        onUploadMediaFiles={handleUploadMediaFiles}
        onDeleteMedia={handleDeleteMedia}
        onTriggerOverlay={(ov: OverlayPreset | null) =>
          setLive((p) => ({ ...p, activeOverlay: ov, blackout: false, revision: p.revision + 1 }))
        }
        onAddOverlay={(ov: OverlayPreset) =>
          setStudio((p) => ({ ...p, overlays: [...p.overlays, ov] }))
        }
        onDeleteOverlay={(id: string) => {
          setStudio((p) => ({ ...p, overlays: p.overlays.filter((o) => o.id !== id) }));
          setLive((p) => (p.activeOverlay?.id === id ? { ...p, activeOverlay: null } : p));
        }}
        onToggleTimer={handleToggleTimer}
        onResetTimer={handleResetTimer}
        onToggleTimerOutput={handleToggleTimerOutput}
        onAddTimer={(name, mode, minutes) =>
          setStudio((p) => ({
            ...p,
            timers: [
              ...p.timers,
              {
                id: uid('tm'),
                name,
                mode,
                durationSec: minutes * 60,
                running: false,
                startedAt: null,
                elapsedBeforePauseSec: 0,
                showOnOutput: false,
              },
            ],
          }))
        }
        onDeleteTimer={handleDeleteTimer}
        onApplyThemeToShow={handleApplyThemeToShow}
        onUpdateThemeStyle={handleUpdateThemeStyle}
        onResetThemeStyle={handleResetThemeStyle}
        onGoLiveScripture={handleGoLiveScripture}
        onAddScriptureToService={handleAddScriptureToService}
        strobe={studio.strobe}
        onUpdateStrobe={(patch: Partial<StrobeConfig>) =>
          setStudio((p) => ({ ...p, strobe: { ...p.strobe, ...patch } }))
        }
        onTriggerBlinder={() =>
          setLive((p) => ({ ...p, blinderPulseId: p.blinderPulseId + 1 }))
        }
      />

      {/* Modals */}
      <SettingsModal
        open={settingsModalOpen}
        studio={studio}
        lastSavedAt={lastSavedAt}
        onClose={() => setSettingsModalOpen(false)}
        onUpdateStudio={(patch) => setStudio((p) => ({ ...p, ...patch }))}
        onSaveNow={handleSaveNow}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetDefaults={handleResetDefaults}
      />

      <SlideEditorModal
        open={newShowModalOpen}
        themes={studio.themes}
        defaultBackground={studio.media[0] ? { kind: studio.media[0].kind, value: studio.media[0].src } : undefined}
        onClose={() => setNewShowModalOpen(false)}
        onCreateShow={handleCreateShow}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        shows={studio.shows}
        onSelectShow={(id) => {
          setSelectedShowId(id);
          setConsoleTab('show');
        }}
        onGoLiveScripture={handleGoLiveScripture}
        onOpenOutput={openOutputWindow}
        onOpenStage={openStageWindow}
        onToggleBlackout={() =>
          setLive((p) => ({ ...p, blackout: !p.blackout, revision: p.revision + 1 }))
        }
        onClearText={() =>
          setLive((p) => ({ ...p, clearText: !p.clearText, revision: p.revision + 1 }))
        }
        onToggleLogo={() =>
          setLive((p) => ({ ...p, logoVisible: !p.logoVisible, blackout: false, revision: p.revision + 1 }))
        }
        onOpenNewShow={() => setNewShowModalOpen(true)}
      />

      {/* In-App Fullscreen Audience Output / Stage Monitor */}
      {fullscreenMode && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="absolute top-3 right-3 z-50 flex items-center gap-2 opacity-80 hover:opacity-100 transition-opacity">
            <a
              href={`?view=${fullscreenMode}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 h-8 px-3 rounded bg-black/80 hover:bg-[#1E232E] border border-white/20 text-xs font-medium text-white backdrop-blur-sm"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open in Second Screen Tab
            </a>
            <button
              onClick={() => setFullscreenMode(null)}
              className="flex items-center gap-1 h-8 px-3 rounded bg-black/80 hover:bg-[#E5484D] border border-white/20 text-xs font-medium text-white backdrop-blur-sm"
            >
              <X className="h-3.5 w-3.5" />
              Exit (Esc)
            </button>
          </div>
          {fullscreenMode === 'output' ? (
            <OutputWindow overrideLive={live} embedded />
          ) : (
            <StageWindow overrideLive={live} embedded />
          )}
        </div>
      )}

      {/* Subtle Transient Toast */}
      {toast && (
        <div className="pointer-events-none fixed bottom-12 right-6 z-50 rounded-md bg-[#1D222D] border border-white/15 px-3.5 py-2 text-xs font-medium text-white shadow-xl">
          {toast}
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
