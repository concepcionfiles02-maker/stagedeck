import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Film,
  Layers,
  Palette,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Type,
  Upload,
  FileText,
  Radio,
  Zap,
} from 'lucide-react';
import {
  SCRIPTURE_BOOKS,
  formatReference,
  searchScripture,
  type ScriptureVerse,
} from '../data/scripture';
import type {
  DrawerTab,
  FontFamilyChoice,
  MediaAsset,
  OverlayPreset,
  ShowItem,
  SlideStyle,
  StrobeConfig,
  StrobeMode,
  StudioTimer,
  ThemePreset,
} from '../types';
import { formatClock, getTimerDisplaySeconds, uid } from '../utils/lyrics';
import { MotionBackground } from './MotionBackground';

interface DrawerPanelProps {
  open: boolean;
  onToggleOpen: () => void;
  activeTab: DrawerTab;
  onChangeTab: (tab: DrawerTab) => void;
  shows: ShowItem[];
  media: MediaAsset[];
  overlays: OverlayPreset[];
  timers: StudioTimer[];
  themes: ThemePreset[];
  activeOverlayId: string | null;
  activeShowThemeId: string | null;
  onSelectShow: (showId: string) => void;
  onAddShowToService: (showId: string) => void;
  onDeleteShow: (showId: string) => void;
  onOpenNewShowModal: () => void;
  onApplyMediaBackground: (asset: MediaAsset) => void;
  onUploadMediaFiles: (files: FileList) => void;
  onDeleteMedia: (assetId: string) => void;
  onTriggerOverlay: (overlay: OverlayPreset | null) => void;
  onAddOverlay: (overlay: OverlayPreset) => void;
  onDeleteOverlay: (overlayId: string) => void;
  onToggleTimer: (timerId: string) => void;
  onResetTimer: (timerId: string) => void;
  onToggleTimerOutput: (timerId: string) => void;
  onAddTimer: (name: string, mode: 'countdown' | 'countup', minutes: number) => void;
  onDeleteTimer: (timerId: string) => void;
  onApplyThemeToShow: (themeId: string) => void;
  onUpdateThemeStyle: (themeId: string, patch: Partial<SlideStyle>) => void;
  onResetThemeStyle: (themeId: string) => void;
  onGoLiveScripture: (verses: ScriptureVerse[]) => void;
  onAddScriptureToService: (verses: ScriptureVerse[]) => void;
  strobe: StrobeConfig;
  onUpdateStrobe: (patch: Partial<StrobeConfig>) => void;
  onTriggerBlinder: () => void;
}

const FX_PADS: { id: StrobeMode; label: string; desc: string }[] = [
  { id: 'off', label: 'Off', desc: 'Clean stage output' },
  { id: 'strobe', label: 'White Strobe', desc: 'Rhythmic full white hit' },
  { id: 'pulse', label: 'Soft Pulse', desc: 'Worship breathing glow' },
  { id: 'double', label: 'Double Flash', desc: 'Concert 1–2 burst' },
  { id: 'beams', label: 'White Beams', desc: 'Sweeping searchlights' },
  { id: 'quad', label: 'Quad Matrix', desc: 'Alternating corner LEDs' },
  { id: 'burst', label: 'Center Burst', desc: 'Radial explosion flare' },
  { id: 'rim', label: 'Stage Rim', desc: 'White border strobe' },
];

const TABS: { id: DrawerTab; label: string; icon: React.ReactNode }[] = [
  { id: 'shows', label: 'Shows', icon: <FileText className="h-3.5 w-3.5" /> },
  { id: 'scripture', label: 'Scripture', icon: <BookOpen className="h-3.5 w-3.5" /> },
  { id: 'media', label: 'Media', icon: <Film className="h-3.5 w-3.5" /> },
  { id: 'fx', label: 'Strobe FX', icon: <Zap className="h-3.5 w-3.5" /> },
  { id: 'overlays', label: 'Overlays', icon: <Layers className="h-3.5 w-3.5" /> },
  { id: 'timers', label: 'Timers', icon: <Clock className="h-3.5 w-3.5" /> },
  { id: 'themes', label: 'Themes', icon: <Palette className="h-3.5 w-3.5" /> },
];

const THEME_FONTS: { id: FontFamilyChoice; label: string }[] = [
  { id: 'display', label: 'Display' },
  { id: 'sans', label: 'Sans' },
  { id: 'serif', label: 'Serif' },
  { id: 'mono', label: 'Mono' },
];

const FONT_PREVIEW_MAP: Record<FontFamilyChoice, string> = {
  display: '"Plus Jakarta Sans", system-ui, sans-serif',
  sans: '"DM Sans", system-ui, sans-serif',
  serif: '"Fraunces", Georgia, serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
};

const TEXT_COLOR_SWATCHES: { hex: string; label: string }[] = [
  { hex: '#FFFFFF', label: 'Pure White' },
  { hex: '#F6EEDD', label: 'Warm Gold' },
  { hex: '#FACC15', label: 'Bright Amber' },
  { hex: '#93C5FD', label: 'Sky Blue' },
  { hex: '#E9D5FF', label: 'Lavender' },
  { hex: '#A7F3D0', label: 'Soft Mint' },
  { hex: '#FBCFE8', label: 'Rose Pink' },
  { hex: '#FCA5A5', label: 'Warm Coral' },
];

export const DrawerPanel: React.FC<DrawerPanelProps> = ({
  open,
  onToggleOpen,
  activeTab,
  onChangeTab,
  shows,
  media,
  overlays,
  timers,
  themes,
  activeOverlayId,
  activeShowThemeId,
  onSelectShow,
  onAddShowToService,
  onDeleteShow,
  onOpenNewShowModal,
  onApplyMediaBackground,
  onUploadMediaFiles,
  onDeleteMedia,
  onTriggerOverlay,
  onAddOverlay,
  onDeleteOverlay,
  onToggleTimer,
  onResetTimer,
  onToggleTimerOutput,
  onAddTimer,
  onDeleteTimer,
  onApplyThemeToShow,
  onUpdateThemeStyle,
  onResetThemeStyle,
  onGoLiveScripture,
  onAddScriptureToService,
  strobe,
  onUpdateStrobe,
  onTriggerBlinder,
}) => {
  const [search, setSearch] = useState('');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'Stills' | 'Motion' | 'Uploads'>('all');
  const [selectedBook, setSelectedBook] = useState<string>('Psalms');
  const [selectedChapter, setSelectedChapter] = useState<number>(23);
  const [scriptureQuery, setScriptureQuery] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [newOverlayTitle, setNewOverlayTitle] = useState('');
  const [newOverlaySub, setNewOverlaySub] = useState('');
  const [newOverlayKind, setNewOverlayKind] = useState<'lower-third' | 'banner' | 'alert'>('lower-third');
  const [newTimerName, setNewTimerName] = useState('');
  const [newTimerMin, setNewTimerMin] = useState(5);
  const [confirmDeleteShowId, setConfirmDeleteShowId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!confirmDeleteShowId) return;
    const t = window.setTimeout(() => setConfirmDeleteShowId(null), 3000);
    return () => window.clearTimeout(t);
  }, [confirmDeleteShowId]);

  const anyTimerRunning = timers.some((t) => t.running);
  useEffect(() => {
    if (!open || activeTab !== 'timers' || !anyTimerRunning) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [open, activeTab, anyTimerRunning]);

  const filteredShows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return shows;
    return shows.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.subtitle || '').toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [shows, search]);

  const filteredMedia = useMemo(() => {
    return media.filter((m) => {
      if (mediaFilter !== 'all' && m.category !== mediaFilter) return false;
      if (search.trim() && !m.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [media, mediaFilter, search]);

  const matchingVerses = useMemo(() => {
    if (scriptureQuery.trim()) return searchScripture(scriptureQuery);
    return searchScripture('', selectedBook, selectedChapter);
  }, [scriptureQuery, selectedBook, selectedChapter]);

  const bookInfo = SCRIPTURE_BOOKS.find((b) => b.book === selectedBook) || SCRIPTURE_BOOKS[0];

  const handleCreateOverlay = () => {
    if (!newOverlayTitle.trim()) return;
    onAddOverlay({
      id: uid('ov'),
      name: newOverlayTitle.trim(),
      kind: newOverlayKind,
      title: newOverlayTitle.trim(),
      subtitle: newOverlaySub.trim() || undefined,
      accentColor:
        newOverlayKind === 'alert' ? '#E5484D' : newOverlayKind === 'banner' ? '#3B82F6' : '#E5A00D',
    });
    setNewOverlayTitle('');
    setNewOverlaySub('');
  };

  const handleCreateTimer = () => {
    if (!newTimerName.trim()) return;
    onAddTimer(newTimerName.trim(), 'countdown', Math.max(1, newTimerMin));
    setNewTimerName('');
  };

  return (
    <section className="shrink-0 border-t border-white/[0.08] bg-[#11141A] flex flex-col">
      {/* Drawer Tab Bar */}
      <div className="h-10 px-3 flex items-center justify-between gap-4 border-b border-white/[0.06] bg-[#0E1117]">
        <div className="flex items-center gap-1 overflow-x-auto">
          {TABS.map((t) => {
            const active = open && activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  onChangeTab(t.id);
                  if (!open) onToggleOpen();
                }}
                className={`flex items-center gap-1.5 h-7 px-3 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1D222D] text-white border border-white/10'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.04]'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {open && (activeTab === 'shows' || activeTab === 'media') && (
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-neutral-500 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Filter ${activeTab}…`}
                className="h-7 w-44 rounded bg-[#171B23] border border-white/[0.08] pl-7 pr-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E5A00D]/60"
              />
            </div>
          )}
          <button
            onClick={onToggleOpen}
            className="flex items-center gap-1 h-7 px-2 rounded text-xs text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-colors whitespace-nowrap"
          >
            {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {open ? 'Hide' : 'Library'}
          </button>
        </div>
      </div>

      {/* Drawer Body */}
      {open && (
        <div className="h-[228px] overflow-y-auto p-3.5">
          {/* SHOWS TAB */}
          {activeTab === 'shows' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-neutral-400 tabular-nums">
                  {filteredShows.length} saved items · Click to view, or add to active service
                </span>
                <button
                  onClick={onOpenNewShowModal}
                  className="flex items-center gap-1.5 h-7 px-3 rounded bg-[#E5A00D] hover:bg-[#F0AF24] text-[#0B0D11] text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New Show / Import Lyrics
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                {filteredShows.map((show) => {
                  const armed = confirmDeleteShowId === show.id;
                  return (
                    <div
                      key={show.id}
                      className="group flex items-center justify-between gap-1.5 p-2.5 rounded-md bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.07] transition-colors"
                    >
                      <button
                        onClick={() => onSelectShow(show.id)}
                        className="flex-1 min-w-0 text-left"
                      >
                        <div className="text-xs font-semibold text-white truncate">{show.title}</div>
                        <div className="text-[11px] text-neutral-400 truncate mt-0.5 tabular-nums">
                          {show.category} · {show.slides.length} slides
                          {show.key ? ` · Key ${show.key}` : ''}
                        </div>
                      </button>
                      <button
                        onClick={() => onAddShowToService(show.id)}
                        title="Add to active lineup"
                        className="h-7 px-2 rounded bg-white/[0.06] hover:bg-[#E5A00D] hover:text-[#0B0D11] text-[11px] font-medium text-neutral-300 transition-colors shrink-0"
                      >
                        + Cue
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (armed) {
                            onDeleteShow(show.id);
                            setConfirmDeleteShowId(null);
                          } else {
                            setConfirmDeleteShowId(show.id);
                          }
                        }}
                        title={armed ? 'Click again to delete permanently' : `Delete “${show.title}”`}
                        aria-label={`Delete ${show.title}`}
                        className={`h-7 px-1.5 rounded flex items-center justify-center transition-colors shrink-0 ${
                          armed
                            ? 'bg-[#E5484D] text-white text-[10px] font-semibold px-2'
                            : 'text-neutral-500 hover:text-[#E5484D] hover:bg-white/[0.06]'
                        }`}
                      >
                        {armed ? 'Del?' : <Trash2 className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SCRIPTURE TAB */}
          {activeTab === 'scripture' && (
            <div className="flex flex-col gap-2.5 h-full">
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-neutral-500 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    value={scriptureQuery}
                    onChange={(e) => setScriptureQuery(e.target.value)}
                    placeholder="Search verse or keyword (e.g. John 3:16, peace)…"
                    className="h-7 w-64 rounded bg-[#171B23] border border-white/[0.08] pl-7 pr-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E5A00D]/60"
                  />
                </div>
                <select
                  value={selectedBook}
                  onChange={(e) => {
                    const b = SCRIPTURE_BOOKS.find((x) => x.book === e.target.value);
                    setSelectedBook(e.target.value);
                    setSelectedChapter(b?.chapters[0] || 1);
                    setScriptureQuery('');
                  }}
                  aria-label="Select Bible book"
                  className="h-7 rounded bg-[#171B23] border border-white/[0.08] px-2 text-xs text-white focus:outline-none focus:border-[#E5A00D]/60"
                >
                  {SCRIPTURE_BOOKS.map((b) => (
                    <option key={b.book} value={b.book}>
                      {b.book}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1">
                  {bookInfo.chapters.map((ch) => (
                    <button
                      key={ch}
                      onClick={() => {
                        setSelectedChapter(ch);
                        setScriptureQuery('');
                      }}
                      className={`h-7 min-w-7 px-2 rounded text-xs font-mono tabular-nums transition-colors ${
                        !scriptureQuery && selectedChapter === ch
                          ? 'bg-[#E5A00D] text-[#0B0D11] font-semibold'
                          : 'bg-[#171B23] text-neutral-300 hover:bg-[#1E232E] border border-white/[0.07]'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
                {matchingVerses.length > 0 && (
                  <button
                    onClick={() => onAddScriptureToService(matchingVerses)}
                    className="ml-auto h-7 px-2.5 rounded bg-white/[0.07] hover:bg-white/[0.14] text-xs font-medium text-neutral-200 whitespace-nowrap"
                  >
                    + Add {formatReference(matchingVerses)}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 overflow-y-auto pr-1">
                {matchingVerses.map((v) => (
                  <button
                    key={`${v.book}-${v.chapter}-${v.verse}`}
                    onClick={() => onGoLiveScripture([v])}
                    className="text-left p-2.5 rounded-md bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.07] hover:border-[#E5A00D]/60 transition-colors group"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-[#E5A00D] tabular-nums">
                        {v.book} {v.chapter}:{v.verse}
                      </span>
                      <span className="text-[10px] text-neutral-500 group-hover:text-white flex items-center gap-1">
                        <Radio className="h-3 w-3" />
                        Go Live
                      </span>
                    </div>
                    <p className="text-xs text-neutral-300 line-clamp-2 leading-relaxed">{v.text}</p>
                  </button>
                ))}
                {matchingVerses.length === 0 && (
                  <div className="col-span-full py-6 text-center text-xs text-neutral-500">
                    No matching verses in the offline KJV starter pack. Try searching “Psalm”, “John 3”, or “peace”.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MEDIA TAB */}
          {activeTab === 'media' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-0.5 rounded bg-[#0B0D11] border border-white/[0.07]">
                  {(['all', 'Stills', 'Motion', 'Uploads'] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setMediaFilter(cat)}
                      className={`h-6 px-2.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                        mediaFilter === cat
                          ? 'bg-[#1E232E] text-white'
                          : 'text-neutral-500 hover:text-neutral-200'
                      }`}
                    >
                      {cat === 'all' ? 'All Media' : cat}
                    </button>
                  ))}
                </div>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        onUploadMediaFiles(e.target.files);
                        e.target.value = '';
                      }
                    }}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 h-7 px-3 rounded bg-[#1D222D] hover:bg-[#272D3B] border border-white/[0.1] text-xs font-medium text-white transition-colors whitespace-nowrap"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Import Image / Video
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-6 gap-2.5">
                {filteredMedia.map((asset) => (
                  <div key={asset.id} className="group relative">
                    <button
                      onClick={() => onApplyMediaBackground(asset)}
                      className="w-full text-left rounded-md overflow-hidden border border-white/[0.08] hover:border-[#E5A00D] bg-black transition-colors"
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-[#0E1117]">
                        {asset.kind === 'motion' && (
                          <MotionBackground preset={asset.src} animate={false} />
                        )}
                        {asset.kind === 'image' && (
                          <img
                            src={asset.src}
                            alt={asset.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        {asset.kind === 'video' && (
                          <div className="flex h-full w-full items-center justify-center bg-[#171B23] text-neutral-400">
                            <Film className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="px-2 py-1.5 bg-[#171B23] flex items-center justify-between gap-1">
                        <span className="text-[11px] font-medium text-neutral-200 truncate">
                          {asset.name}
                        </span>
                        <span className="text-[10px] text-neutral-500 shrink-0">
                          {asset.kind === 'motion' ? 'Loop' : asset.kind === 'video' ? 'Vid' : 'Still'}
                        </span>
                      </div>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteMedia(asset.id);
                      }}
                      title={`Delete “${asset.name}”`}
                      aria-label={`Delete ${asset.name}`}
                      className="absolute top-1.5 right-1.5 p-1 rounded bg-black/75 text-neutral-300 hover:bg-[#E5484D] hover:text-white opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* OVERLAYS TAB */}
          {activeTab === 'overlays' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={newOverlayKind}
                  onChange={(e) => setNewOverlayKind(e.target.value as 'lower-third' | 'banner' | 'alert')}
                  aria-label="Overlay type"
                  className="h-7 rounded bg-[#171B23] border border-white/[0.08] px-2 text-xs text-white"
                >
                  <option value="lower-third">Lower Third</option>
                  <option value="banner">Banner</option>
                  <option value="alert">Alert</option>
                </select>
                <input
                  value={newOverlayTitle}
                  onChange={(e) => setNewOverlayTitle(e.target.value)}
                  placeholder="Title or alert message…"
                  className="h-7 w-56 rounded bg-[#171B23] border border-white/[0.08] px-2.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E5A00D]/60"
                />
                <input
                  value={newOverlaySub}
                  onChange={(e) => setNewOverlaySub(e.target.value)}
                  placeholder="Subtitle (optional)…"
                  className="h-7 w-44 rounded bg-[#171B23] border border-white/[0.08] px-2.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E5A00D]/60"
                />
                <button
                  onClick={handleCreateOverlay}
                  className="h-7 px-3 rounded bg-[#E5A00D] text-[#0B0D11] text-xs font-semibold whitespace-nowrap"
                >
                  Save Overlay
                </button>
                {activeOverlayId && (
                  <button
                    onClick={() => onTriggerOverlay(null)}
                    className="ml-auto h-7 px-3 rounded bg-[#E5484D] text-white text-xs font-medium whitespace-nowrap"
                  >
                    Hide Active Overlay
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {overlays.map((ov) => {
                  const isActive = activeOverlayId === ov.id;
                  return (
                    <div
                      key={ov.id}
                      className={`p-3 rounded-md border transition-colors ${
                        isActive
                          ? 'bg-[#E5A00D]/12 border-[#E5A00D]'
                          : 'bg-[#171B23] border-white/[0.07] hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] text-neutral-400">
                            {ov.kind === 'lower-third'
                              ? 'Lower Third'
                              : ov.kind === 'alert'
                              ? 'Alert'
                              : 'Banner'}
                          </div>
                          <div className="text-xs font-semibold text-white truncate mt-0.5">
                            {ov.title}
                          </div>
                          {ov.subtitle && (
                            <div className="text-[11px] text-neutral-400 truncate mt-0.5">
                              {ov.subtitle}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => onDeleteOverlay(ov.id)}
                          className="text-neutral-600 hover:text-[#E5484D] p-1"
                          title="Delete overlay"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        onClick={() => onTriggerOverlay(isActive ? null : ov)}
                        className={`mt-2.5 w-full h-7 rounded text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-[#E5484D] text-white'
                            : 'bg-white/[0.07] hover:bg-[#E5A00D] hover:text-[#0B0D11] text-neutral-200'
                        }`}
                      >
                        {isActive ? 'Hide Overlay' : 'Show Live'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TIMERS TAB */}
          {activeTab === 'timers' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={newTimerName}
                  onChange={(e) => setNewTimerName(e.target.value)}
                  placeholder="New countdown name…"
                  className="h-7 w-52 rounded bg-[#171B23] border border-white/[0.08] px-2.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E5A00D]/60"
                />
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={newTimerMin}
                  onChange={(e) => setNewTimerMin(Number(e.target.value))}
                  aria-label="Duration minutes"
                  className="h-7 w-20 rounded bg-[#171B23] border border-white/[0.08] px-2 text-xs text-white font-mono tabular-nums"
                />
                <span className="text-xs text-neutral-400">min</span>
                <button
                  onClick={handleCreateTimer}
                  className="h-7 px-3 rounded bg-[#E5A00D] text-[#0B0D11] text-xs font-semibold whitespace-nowrap"
                >
                  Add Countdown
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {timers.map((tm) => {
                  const sec = getTimerDisplaySeconds(tm, nowMs);
                  return (
                    <div
                      key={tm.id}
                      className="p-3 rounded-md bg-[#171B23] border border-white/[0.08] flex flex-col gap-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">{tm.name}</div>
                          <div className="text-[11px] text-neutral-400">
                            {tm.mode === 'countdown' ? 'Countdown' : 'Elapsed'}
                            {tm.showOnOutput ? ' · On Audience Output' : ' · Stage Only'}
                          </div>
                        </div>
                        <div
                          className={`font-mono text-2xl font-semibold tabular-nums ${
                            tm.running ? 'text-[#E5A00D]' : 'text-neutral-200'
                          }`}
                        >
                          {formatClock(sec)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onToggleTimer(tm.id)}
                          className={`flex-1 flex items-center justify-center gap-1.5 h-7 rounded text-xs font-medium transition-colors ${
                            tm.running
                              ? 'bg-[#E5A00D] text-[#0B0D11]'
                              : 'bg-white/[0.08] hover:bg-white/[0.14] text-white'
                          }`}
                        >
                          {tm.running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                          {tm.running ? 'Pause' : 'Start'}
                        </button>
                        <button
                          onClick={() => onResetTimer(tm.id)}
                          title="Reset timer"
                          className="h-7 w-7 flex items-center justify-center rounded bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => onToggleTimerOutput(tm.id)}
                          className={`h-7 px-2.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                            tm.showOnOutput
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300'
                          }`}
                        >
                          {tm.showOnOutput ? 'On Screen' : 'Pin Output'}
                        </button>
                        <button
                          onClick={() => onDeleteTimer(tm.id)}
                          title={`Delete “${tm.name}”`}
                          aria-label={`Delete ${tm.name}`}
                          className="h-7 w-7 flex items-center justify-center rounded bg-white/[0.06] hover:bg-[#E5484D]/20 text-neutral-400 hover:text-[#E5484D] transition-colors shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* THEMES TAB */}
          {activeTab === 'themes' && (() => {
            const activeTheme =
              themes.find((t) => t.id === activeShowThemeId) || themes[0];
            return (
              <div className="space-y-3">
                {/* Two quick customization panels: Text & Color */}
                {activeTheme && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                    {/* TEXT PANEL */}
                    <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-md bg-[#171B23] border border-white/[0.08]">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#E5A00D] shrink-0 pr-1">
                        <Type className="h-3.5 w-3.5" />
                        <span>Text</span>
                      </div>

                      <div className="flex items-center gap-0.5 p-0.5 rounded bg-[#0B0D11] border border-white/[0.07]">
                        {THEME_FONTS.map((f) => (
                          <button
                            key={f.id}
                            onClick={() =>
                              onUpdateThemeStyle(activeTheme.id, { fontFamily: f.id })
                            }
                            className={`h-6 px-2 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                              activeTheme.style.fontFamily === f.id
                                ? 'bg-[#1E232E] text-white'
                                : 'text-neutral-500 hover:text-neutral-200'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-0.5 p-0.5 rounded bg-[#0B0D11] border border-white/[0.07]">
                        {([400, 600, 700] as const).map((w) => (
                          <button
                            key={w}
                            onClick={() =>
                              onUpdateThemeStyle(activeTheme.id, { fontWeight: w })
                            }
                            className={`h-6 px-1.5 rounded text-[11px] transition-colors ${
                              activeTheme.style.fontWeight === w
                                ? 'bg-[#1E232E] text-white font-semibold'
                                : 'text-neutral-500 hover:text-neutral-200'
                            }`}
                          >
                            {w === 400 ? 'Reg' : w === 600 ? 'Semi' : 'Bold'}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-0.5 p-0.5 rounded bg-[#0B0D11] border border-white/[0.07]">
                        {(
                          [
                            { id: 'left', icon: <AlignLeft className="h-3 w-3" /> },
                            { id: 'center', icon: <AlignCenter className="h-3 w-3" /> },
                            { id: 'right', icon: <AlignRight className="h-3 w-3" /> },
                          ] as const
                        ).map((a) => (
                          <button
                            key={a.id}
                            onClick={() =>
                              onUpdateThemeStyle(activeTheme.id, { textAlign: a.id })
                            }
                            title={`Align ${a.id}`}
                            className={`h-6 w-6 flex items-center justify-center rounded transition-colors ${
                              activeTheme.style.textAlign === a.id
                                ? 'bg-[#1E232E] text-white'
                                : 'text-neutral-500 hover:text-neutral-200'
                            }`}
                          >
                            {a.icon}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                        <input
                          type="range"
                          min={40}
                          max={120}
                          step={2}
                          value={activeTheme.style.fontSize}
                          onChange={(e) =>
                            onUpdateThemeStyle(activeTheme.id, {
                              fontSize: Number(e.target.value),
                            })
                          }
                          aria-label="Font size"
                          className="w-16 accent-[#E5A00D] h-1 bg-white/15 rounded cursor-pointer"
                        />
                        <span className="font-mono tabular-nums text-neutral-200 w-7 text-right">
                          {activeTheme.style.fontSize}
                        </span>
                      </div>

                      <button
                        onClick={() =>
                          onUpdateThemeStyle(activeTheme.id, {
                            textShadow: !activeTheme.style.textShadow,
                          })
                        }
                        className={`h-6 px-2 rounded text-[11px] font-medium border transition-colors ${
                          activeTheme.style.textShadow
                            ? 'bg-white/10 border-white/20 text-white'
                            : 'bg-transparent border-white/[0.07] text-neutral-500 hover:text-neutral-300'
                        }`}
                      >
                        Shadow
                      </button>

                      <button
                        onClick={() =>
                          onUpdateThemeStyle(activeTheme.id, {
                            textOutline: !activeTheme.style.textOutline,
                          })
                        }
                        className={`h-6 px-2 rounded text-[11px] font-medium border transition-colors ${
                          activeTheme.style.textOutline
                            ? 'bg-white/10 border-white/20 text-white'
                            : 'bg-transparent border-white/[0.07] text-neutral-500 hover:text-neutral-300'
                        }`}
                      >
                        Outline
                      </button>
                    </div>

                    {/* COLOR PANEL */}
                    <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-md bg-[#171B23] border border-white/[0.08]">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#E5A00D] shrink-0 pr-1">
                        <Palette className="h-3.5 w-3.5" />
                        <span>Color</span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {TEXT_COLOR_SWATCHES.map((sw) => {
                          const selected =
                            activeTheme.style.color.toLowerCase() === sw.hex.toLowerCase();
                          return (
                            <button
                              key={sw.hex}
                              onClick={() =>
                                onUpdateThemeStyle(activeTheme.id, { color: sw.hex })
                              }
                              title={sw.label}
                              aria-label={`Set text color to ${sw.label}`}
                              className={`h-6 w-6 rounded-full border transition-transform ${
                                selected
                                  ? 'scale-110 border-[#E5A00D] ring-2 ring-[#E5A00D]/50'
                                  : 'border-white/20 hover:scale-105'
                              }`}
                              style={{ backgroundColor: sw.hex }}
                            />
                          );
                        })}

                        <label
                          title="Custom text color"
                          className="relative h-6 w-6 rounded-full overflow-hidden border border-white/25 cursor-pointer hover:scale-105 transition-transform shrink-0"
                          style={{
                            background:
                              'conic-gradient(#f43f5e, #f59e0b, #22c55e, #3b82f6, #a855f7, #f43f5e)',
                          }}
                        >
                          <input
                            type="color"
                            value={activeTheme.style.color}
                            onChange={(e) =>
                              onUpdateThemeStyle(activeTheme.id, {
                                color: e.target.value.toUpperCase(),
                              })
                            }
                            aria-label="Custom text color picker"
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          />
                        </label>
                      </div>

                      <span className="font-mono text-[11px] text-neutral-300 uppercase tabular-nums px-1.5 py-0.5 rounded bg-[#0B0D11] border border-white/[0.07]">
                        {activeTheme.style.color}
                      </span>

                      <button
                        onClick={() => onResetThemeStyle(activeTheme.id)}
                        title={`Reset “${activeTheme.name}” text & color`}
                        className="ml-auto flex items-center gap-1 h-6 px-2 rounded bg-white/[0.05] hover:bg-white/[0.12] text-[11px] text-neutral-300 transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reset
                      </button>
                    </div>
                  </div>
                )}

                {/* Theme Presets Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  {themes.map((theme) => {
                    const isActive = activeShowThemeId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        onClick={() => onApplyThemeToShow(theme.id)}
                        className={`text-left p-2.5 rounded-md border transition-colors flex flex-col justify-between ${
                          isActive
                            ? 'bg-[#E5A00D]/12 border-[#E5A00D]'
                            : 'bg-[#171B23] border-white/[0.08] hover:border-white/25'
                        }`}
                      >
                        <div
                          className="h-14 w-full rounded bg-gradient-to-br from-[#1C2130] to-[#0B0D11] border border-white/[0.06] flex px-3 py-1.5 mb-2"
                          style={{
                            alignItems:
                              theme.style.verticalAlign === 'bottom'
                                ? 'flex-end'
                                : theme.style.verticalAlign === 'top'
                                ? 'flex-start'
                                : 'center',
                            justifyContent:
                              theme.style.textAlign === 'left'
                                ? 'flex-start'
                                : theme.style.textAlign === 'right'
                                ? 'flex-end'
                                : 'center',
                          }}
                        >
                          <span
                            className="text-sm leading-tight"
                            style={{
                              fontFamily: FONT_PREVIEW_MAP[theme.style.fontFamily],
                              fontWeight: theme.style.fontWeight,
                              color: theme.style.color,
                              textShadow: theme.style.textShadow
                                ? '0 2px 8px rgba(0,0,0,0.85)'
                                : undefined,
                            }}
                          >
                            Abc Lyric
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-semibold text-white truncate">
                            {theme.name}
                          </div>
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-white/25 shrink-0"
                            style={{ backgroundColor: theme.style.color }}
                          />
                        </div>
                        <div className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5 leading-snug">
                          {theme.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* CONCERT WHITE STROBES FX TAB */}
          {activeTab === 'fx' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={onTriggerBlinder}
                  className="flex items-center gap-1.5 h-8 px-4 rounded-md bg-white hover:bg-neutral-200 text-[#0B0D11] text-xs font-bold transition-colors whitespace-nowrap"
                >
                  <Zap className="h-3.5 w-3.5" />
                  Hit White Blinder (X)
                </button>

                <div className="flex items-center gap-2 text-[11px] text-neutral-300">
                  <span>Speed</span>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    step={0.5}
                    value={strobe.speedHz}
                    onChange={(e) => onUpdateStrobe({ speedHz: Number(e.target.value) })}
                    className="w-24 accent-white h-1 bg-white/15 rounded cursor-pointer"
                  />
                  <span className="font-mono tabular-nums w-12">{strobe.speedHz.toFixed(1)} Hz</span>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-neutral-300">
                  <span>Power</span>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={strobe.intensity}
                    onChange={(e) => onUpdateStrobe({ intensity: Number(e.target.value) })}
                    className="w-24 accent-white h-1 bg-white/15 rounded cursor-pointer"
                  />
                  <span className="font-mono tabular-nums w-9">
                    {Math.round(strobe.intensity * 100)}%
                  </span>
                </div>

                <button
                  onClick={() =>
                    onUpdateStrobe({ target: strobe.target === 'media' ? 'all' : 'media' })
                  }
                  className="h-7 px-2.5 rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.09] text-[11px] text-neutral-200 whitespace-nowrap"
                >
                  Layer: {strobe.target === 'media' ? 'Behind Text' : 'Full Wall'}
                </button>

                <button
                  onClick={() =>
                    onUpdateStrobe({ blend: strobe.blend === 'screen' ? 'normal' : 'screen' })
                  }
                  className="h-7 px-2.5 rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.09] text-[11px] text-neutral-200 whitespace-nowrap"
                >
                  Blend: {strobe.blend === 'screen' ? 'Screen' : 'Hard'}
                </button>

                {strobe.mode === 'strobe' && strobe.speedHz >= 5 && (
                  <span className="text-[11px] text-[#F6C453]">
                    Photosensitive caution ({strobe.speedHz.toFixed(1)} Hz)
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {FX_PADS.map((pad) => {
                  const active = strobe.mode === pad.id;
                  return (
                    <button
                      key={pad.id}
                      onClick={() => onUpdateStrobe({ mode: pad.id })}
                      className={`text-left p-3 rounded-md border transition-colors ${
                        active
                          ? pad.id === 'off'
                            ? 'bg-[#1D222D] border-white/25 text-white'
                            : 'bg-white text-[#0B0D11] border-white'
                          : 'bg-[#171B23] hover:bg-[#1E232E] border-white/[0.08] text-neutral-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{pad.label}</span>
                        {active && pad.id !== 'off' && (
                          <span className="text-[10px] font-bold uppercase tracking-wider">On</span>
                        )}
                      </div>
                      <div
                        className={`text-[11px] mt-1 ${
                          active && pad.id !== 'off' ? 'text-neutral-700' : 'text-neutral-400'
                        }`}
                      >
                        {pad.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
