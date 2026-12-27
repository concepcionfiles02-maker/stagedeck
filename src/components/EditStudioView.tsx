import React from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Copy,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import type {
  FontFamilyChoice,
  MediaAsset,
  ShowItem,
  SlideGroup,
  SlideItem,
  SlideStyle,
  ThemePreset,
  TransitionType,
} from '../types';
import { GROUP_COLORS } from '../utils/lyrics';
import { TRANSITION_OPTIONS } from '../utils/transitions';
import { SlideCanvas } from './SlideCanvas';

interface EditStudioViewProps {
  show: ShowItem;
  selectedSlideId: string | null;
  theme: ThemePreset;
  media: MediaAsset[];
  onSelectSlide: (slideId: string) => void;
  onUpdateSlide: (slideId: string, patch: Partial<SlideItem>) => void;
  onUpdateSlideStyle: (slideId: string, stylePatch: Partial<SlideStyle>) => void;
  onAddSlide: () => void;
  onDuplicateSlide: (slideId: string) => void;
  onDeleteSlide: (slideId: string) => void;
  onMoveSlide: (slideId: string, dir: -1 | 1) => void;
  onUpdateShowMeta: (patch: Partial<ShowItem>) => void;
}

const GROUPS: SlideGroup[] = [
  'Intro',
  'Verse',
  'Pre-Chorus',
  'Chorus',
  'Bridge',
  'Tag',
  'Outro',
  'Scripture',
  'Point',
  'Blank',
];

export const EditStudioView: React.FC<EditStudioViewProps> = ({
  show,
  selectedSlideId,
  theme,
  media,
  onSelectSlide,
  onUpdateSlide,
  onUpdateSlideStyle,
  onAddSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onMoveSlide,
  onUpdateShowMeta,
}) => {
  const slide = show.slides.find((s) => s.id === selectedSlideId) || show.slides[0] || null;
  if (!slide) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <p className="text-sm text-neutral-400">This show has no slides yet.</p>
        <button
          onClick={onAddSlide}
          className="mt-3 h-9 px-4 rounded-md bg-[#E5A00D] text-[#0B0D11] text-xs font-semibold"
        >
          Add First Slide
        </button>
      </div>
    );
  }

  const effectiveStyle: SlideStyle = {
    ...theme.style,
    ...(slide.styleOverride || {}),
  };

  const effectiveBg = slide.background || show.defaultBackground || { kind: 'motion', value: 'midnight-pulse' };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      {/* Compact Show Meta Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-white/[0.07] bg-[#0F1218] shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <input
            value={show.title}
            onChange={(e) => onUpdateShowMeta({ title: e.target.value })}
            aria-label="Show title"
            className="h-8 bg-transparent font-display text-sm font-semibold text-white border border-transparent hover:border-white/10 focus:border-[#E5A00D] rounded px-2 focus:outline-none min-w-[180px]"
          />
          <input
            value={show.subtitle || ''}
            onChange={(e) => onUpdateShowMeta({ subtitle: e.target.value })}
            placeholder="Artist, speaker, or reference…"
            aria-label="Show subtitle"
            className="h-8 bg-transparent text-xs text-neutral-400 border border-transparent hover:border-white/10 focus:border-[#E5A00D] rounded px-2 focus:outline-none flex-1 max-w-xs"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label className="flex items-center gap-1.5 text-[11px] text-neutral-400">
            Auto-advance
            <input
              type="number"
              min={0}
              max={120}
              value={show.autoAdvanceSec || 0}
              onChange={(e) => onUpdateShowMeta({ autoAdvanceSec: Math.max(0, Number(e.target.value)) })}
              className="h-7 w-14 rounded bg-[#171B23] border border-white/[0.08] px-1.5 text-center font-mono text-xs text-white tabular-nums"
            />
            sec
          </label>
          <button
            onClick={onAddSlide}
            className="flex items-center gap-1.5 h-7 px-3 rounded bg-[#E5A00D] hover:bg-[#F0AF24] text-[#0B0D11] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Slide
          </button>
        </div>
      </div>

      {/* Main Split Editor */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Slide List Rail */}
        <div className="w-44 shrink-0 border-r border-white/[0.07] bg-[#0E1116] overflow-y-auto p-2 space-y-1.5">
          {show.slides.map((s, idx) => {
            const active = s.id === slide.id;
            return (
              <div
                key={s.id}
                onClick={() => onSelectSlide(s.id)}
                className={`group rounded-md p-2 cursor-pointer border transition-colors ${
                  active
                    ? 'bg-[#1B202B] border-[#E5A00D]/80'
                    : 'bg-[#141820] border-white/[0.06] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] mb-1">
                  <span className="font-semibold truncate" style={{ color: GROUP_COLORS[s.group] }}>
                    {s.label}
                  </span>
                  <span className="font-mono text-neutral-500 tabular-nums">{idx + 1}</span>
                </div>
                <div className="text-[11px] text-neutral-300 line-clamp-2 whitespace-pre-line leading-snug">
                  {s.text || '(Blank slide)'}
                </div>
                <div className="mt-1.5 flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveSlide(s.id, -1);
                    }}
                    className="p-0.5 text-neutral-400 hover:text-white"
                    title="Move up"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveSlide(s.id, 1);
                    }}
                    className="p-0.5 text-neutral-400 hover:text-white"
                    title="Move down"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateSlide(s.id);
                    }}
                    className="p-0.5 text-neutral-400 hover:text-white"
                    title="Duplicate slide"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  {show.slides.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSlide(s.id);
                      }}
                      className="p-0.5 text-neutral-400 hover:text-[#E5484D]"
                      title="Delete slide"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Center WYSIWYG Canvas + Text Inputs */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="max-w-2xl mx-auto rounded-md overflow-hidden border border-white/[0.12] shadow-lg">
            <SlideCanvas
              text={slide.text}
              translation={slide.translation}
              showTranslation
              subtext={slide.subtext}
              background={effectiveBg}
              style={effectiveStyle}
              animateMotion={false}
            />
          </div>

          <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="md:col-span-2 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                  Section Group
                </label>
                <select
                  value={slide.group}
                  onChange={(e) => onUpdateSlide(slide.id, { group: e.target.value as SlideGroup })}
                  className="w-full h-8 rounded bg-[#171B23] border border-white/[0.08] px-2.5 text-xs text-white"
                >
                  {GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                  Slide Label
                </label>
                <input
                  value={slide.label}
                  onChange={(e) => onUpdateSlide(slide.id, { label: e.target.value })}
                  className="w-full h-8 rounded bg-[#171B23] border border-white/[0.08] px-2.5 text-xs text-white focus:outline-none focus:border-[#E5A00D]"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                Primary Slide Text
              </label>
              <textarea
                rows={3}
                value={slide.text}
                onChange={(e) => onUpdateSlide(slide.id, { text: e.target.value })}
                placeholder="Type lyric lines, scripture, or talking point…"
                className="w-full rounded bg-[#171B23] border border-white/[0.08] p-2.5 text-sm text-white focus:outline-none focus:border-[#E5A00D] resize-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                Translation / 2nd Language (Optional)
              </label>
              <textarea
                rows={2}
                value={slide.translation || ''}
                onChange={(e) => onUpdateSlide(slide.id, { translation: e.target.value })}
                placeholder="e.g. Tagalog subtitle shown italic below"
                className="w-full rounded bg-[#171B23] border border-white/[0.08] p-2 text-xs italic text-[#F3E8CE] focus:outline-none focus:border-[#E5A00D] resize-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                Chords — Stage Monitor Only (ChordPro)
              </label>
              <textarea
                rows={2}
                value={slide.chords || ''}
                onChange={(e) => onUpdateSlide(slide.id, { chords: e.target.value })}
                placeholder="e.g. [G]When the [D/F#]quiet breaks the [Em]night"
                className="w-full rounded bg-[#171B23] border border-white/[0.08] p-2 text-xs font-mono text-[#F6C453] focus:outline-none focus:border-[#E5A00D] resize-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                Subtext / Reference
              </label>
              <input
                value={slide.subtext || ''}
                onChange={(e) => onUpdateSlide(slide.id, { subtext: e.target.value })}
                placeholder="Optional line below main text"
                className="w-full h-8 rounded bg-[#171B23] border border-white/[0.08] px-2.5 text-xs text-white focus:outline-none focus:border-[#E5A00D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                Stage Note (Monitor Only)
              </label>
              <input
                value={slide.notes || ''}
                onChange={(e) => onUpdateSlide(slide.id, { notes: e.target.value })}
                placeholder="Cue note for band or speaker"
                className="w-full h-8 rounded bg-[#171B23] border border-white/[0.08] px-2.5 text-xs text-white focus:outline-none focus:border-[#E5A00D]"
              />
            </div>
          </div>

          {/* Style Controls */}
          <div className="max-w-2xl mx-auto pt-3 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Typeface</label>
              <select
                value={effectiveStyle.fontFamily}
                onChange={(e) =>
                  onUpdateSlideStyle(slide.id, { fontFamily: e.target.value as FontFamilyChoice })
                }
                className="w-full h-8 rounded bg-[#171B23] border border-white/[0.08] px-2 text-xs text-white"
              >
                <option value="display">Display Sans</option>
                <option value="sans">Clean Sans</option>
                <option value="serif">Editorial Serif</option>
                <option value="mono">Monospace</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">
                Size <span className="font-mono tabular-nums">{effectiveStyle.fontSize}px</span>
              </label>
              <input
                type="range"
                min={36}
                max={120}
                value={effectiveStyle.fontSize}
                onChange={(e) =>
                  onUpdateSlideStyle(slide.id, { fontSize: Number(e.target.value) })
                }
                className="w-full accent-[#E5A00D] mt-2"
              />
            </div>

            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Align</label>
              <div className="grid grid-cols-3 gap-1">
                {(['left', 'center', 'right'] as const).map((al) => (
                  <button
                    key={al}
                    onClick={() => onUpdateSlideStyle(slide.id, { textAlign: al })}
                    className={`h-8 flex items-center justify-center rounded border transition-colors ${
                      effectiveStyle.textAlign === al
                        ? 'bg-[#E5A00D] text-[#0B0D11] border-[#E5A00D]'
                        : 'bg-[#171B23] text-neutral-300 border-white/[0.08]'
                    }`}
                  >
                    {al === 'left' ? (
                      <AlignLeft className="h-3.5 w-3.5" />
                    ) : al === 'center' ? (
                      <AlignCenter className="h-3.5 w-3.5" />
                    ) : (
                      <AlignRight className="h-3.5 w-3.5" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Backdrop Dim</label>
              <input
                type="range"
                min={0}
                max={0.85}
                step={0.05}
                value={effectiveStyle.scrimOpacity}
                onChange={(e) =>
                  onUpdateSlideStyle(slide.id, { scrimOpacity: Number(e.target.value) })
                }
                className="w-full accent-[#E5A00D] mt-2"
              />
            </div>

            <div className="col-span-2 sm:col-span-4 flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={() =>
                  onUpdateSlideStyle(slide.id, { textShadow: !effectiveStyle.textShadow })
                }
                className={`h-7 px-3 rounded text-xs font-medium border transition-colors ${
                  effectiveStyle.textShadow
                    ? 'bg-white/12 text-white border-white/25'
                    : 'bg-[#171B23] text-neutral-400 border-white/[0.07]'
                }`}
              >
                Drop Shadow
              </button>
              <button
                onClick={() =>
                  onUpdateSlideStyle(slide.id, { textOutline: !effectiveStyle.textOutline })
                }
                className={`h-7 px-3 rounded text-xs font-medium border transition-colors ${
                  effectiveStyle.textOutline
                    ? 'bg-white/12 text-white border-white/25'
                    : 'bg-[#171B23] text-neutral-400 border-white/[0.07]'
                }`}
              >
                Stroke Outline
              </button>
              <select
                value={slide.transitionOverride || ''}
                onChange={(e) =>
                  onUpdateSlide(slide.id, {
                    transitionOverride: (e.target.value || undefined) as TransitionType | undefined,
                  })
                }
                aria-label="Slide transition override"
                className="h-7 rounded bg-[#171B23] border border-white/[0.08] px-2 text-xs text-neutral-200"
              >
                <option value="">Default transition</option>
                {TRANSITION_OPTIONS.map((t) => (
                  <option key={t.id} value={t.id}>
                    Transition: {t.label}
                  </option>
                ))}
              </select>
              <select
                value={
                  slide.background
                    ? `${slide.background.kind}:${slide.background.value}`
                    : ''
                }
                onChange={(e) => {
                  const v = e.target.value;
                  if (!v) {
                    onUpdateSlide(slide.id, { background: undefined });
                    return;
                  }
                  const idx = v.indexOf(':');
                  const kind = v.slice(0, idx) as 'image' | 'motion' | 'video' | 'solid';
                  const value = v.slice(idx + 1);
                  onUpdateSlide(slide.id, { background: { kind, value } });
                }}
                aria-label="Slide background override"
                className="h-7 rounded bg-[#171B23] border border-white/[0.08] px-2 text-xs text-neutral-200 ml-auto"
              >
                <option value="">Use show default background</option>
                {media.map((m) => (
                  <option key={m.id} value={`${m.kind}:${m.src}`}>
                    {m.category}: {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
