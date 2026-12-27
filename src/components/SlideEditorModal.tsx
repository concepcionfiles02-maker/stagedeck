import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { ShowCategory, ShowItem, ThemePreset } from '../types';
import { GROUP_COLORS, parseLyricsToSlides, uid } from '../utils/lyrics';

interface SlideEditorModalProps {
  open: boolean;
  themes: ThemePreset[];
  defaultBackground?: { kind: 'image' | 'motion' | 'video' | 'solid'; value: string };
  onClose: () => void;
  onCreateShow: (show: ShowItem, addToService: boolean) => void;
}

const SAMPLE_LYRICS = `[Verse 1]
Walking through the quiet morning
Mercy greets us with the light
Every fear is softly fading
You are steady by our side

[Chorus]
We lift our voice, we stand in grace
Every shadow falls away
You are faithful, You are true
All our hope is found in You`;

export const SlideEditorModal: React.FC<SlideEditorModalProps> = ({
  open,
  themes,
  defaultBackground,
  onClose,
  onCreateShow,
}) => {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<ShowCategory>('song');
  const [keySig, setKeySig] = useState('G');
  const [linesPerSlide, setLinesPerSlide] = useState(2);
  const [themeId, setThemeId] = useState(themes[0]?.id || 'theme-sanctuary-minimal');
  const [rawText, setRawText] = useState('');
  const [addToService, setAddToService] = useState(true);

  const previewSlides = useMemo(
    () => parseLyricsToSlides(rawText, linesPerSlide),
    [rawText, linesPerSlide]
  );

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const slides =
      previewSlides.length > 0
        ? previewSlides
        : [
            {
              id: uid('sl'),
              group: 'Intro' as const,
              label: 'Title Slide',
              text: title.trim(),
              subtext: subtitle.trim() || undefined,
            },
          ];

    onCreateShow(
      {
        id: uid('show'),
        title: title.trim(),
        subtitle: subtitle.trim() || undefined,
        category,
        key: category === 'song' && keySig.trim() ? keySig.trim() : undefined,
        themeId,
        defaultBackground,
        updatedAt: Date.now(),
        slides,
      },
      addToService
    );
    setTitle('');
    setSubtitle('');
    setRawText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
      <div className="w-full max-w-3xl rounded-lg border border-white/[0.12] bg-[#131720] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.08]">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Create Show or Quick-Import Lyrics
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Paste raw lyrics or sermon points with [Verse 1] / [Chorus] headers to auto-split into slides.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded text-neutral-400 hover:text-white hover:bg-white/[0.08]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-neutral-300 mb-1">Title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Faithful Through the Night"
                className="w-full h-9 rounded-md bg-[#0B0D11] border border-white/[0.1] px-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E5A00D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ShowCategory)}
                className="w-full h-9 rounded-md bg-[#0B0D11] border border-white/[0.1] px-2.5 text-sm text-white focus:outline-none focus:border-[#E5A00D]"
              >
                <option value="song">Song / Lyrics</option>
                <option value="presentation">Sermon / Deck</option>
                <option value="announcement">Announcements</option>
                <option value="scripture">Scripture Reading</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-neutral-300 mb-1">
                Subtitle / Artist / Speaker
              </label>
              <input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Optional"
                className="w-full h-9 rounded-md bg-[#0B0D11] border border-white/[0.1] px-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E5A00D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Theme</label>
              <select
                value={themeId}
                onChange={(e) => setThemeId(e.target.value)}
                className="w-full h-9 rounded-md bg-[#0B0D11] border border-white/[0.1] px-2.5 text-sm text-white focus:outline-none focus:border-[#E5A00D]"
              >
                {themes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-xs font-medium text-neutral-300 mb-1">Lines/slide</label>
                <select
                  value={linesPerSlide}
                  onChange={(e) => setLinesPerSlide(Number(e.target.value))}
                  className="w-full h-9 rounded-md bg-[#0B0D11] border border-white/[0.1] px-2 text-sm text-white"
                >
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                </select>
              </div>
              {category === 'song' && (
                <div className="w-16">
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Key</label>
                  <input
                    value={keySig}
                    onChange={(e) => setKeySig(e.target.value)}
                    className="w-full h-9 rounded-md bg-[#0B0D11] border border-white/[0.1] px-2 text-sm text-white text-center font-mono"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-neutral-300">Lyrics / Slide Text</label>
                <button
                  type="button"
                  onClick={() => setRawText(SAMPLE_LYRICS)}
                  className="text-[11px] text-[#E5A00D] hover:underline"
                >
                  Insert sample format
                </button>
              </div>
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                rows={10}
                placeholder={'[Verse 1]\nLine one of lyric\nLine two of lyric\n\n[Chorus]\nYour chorus here...'}
                className="w-full flex-1 rounded-md bg-[#0B0D11] border border-white/[0.1] p-3 text-xs font-mono leading-relaxed text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-[#E5A00D] resize-none"
              />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-neutral-300">
                  Auto-Split Preview ({previewSlides.length} slides)
                </span>
              </div>
              <div className="flex-1 max-h-[238px] overflow-y-auto rounded-md bg-[#0B0D11] border border-white/[0.08] p-2.5 space-y-2">
                {previewSlides.length === 0 ? (
                  <p className="text-xs text-neutral-500 p-3 text-center">
                    Parsed slide cards will appear here as you paste or type.
                  </p>
                ) : (
                  previewSlides.map((sl, i) => (
                    <div
                      key={sl.id}
                      className="rounded bg-[#171B23] border border-white/[0.07] px-2.5 py-2"
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span
                          className="font-semibold"
                          style={{ color: GROUP_COLORS[sl.group] }}
                        >
                          {sl.label}
                        </span>
                        <span className="font-mono text-neutral-500 tabular-nums">#{i + 1}</span>
                      </div>
                      <div className="text-xs text-neutral-200 whitespace-pre-line leading-snug">
                        {sl.text}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
            <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={addToService}
                onChange={(e) => setAddToService(e.target.checked)}
                className="accent-[#E5A00D]"
              />
              Add immediately to the current service order
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 rounded-md text-xs font-medium text-neutral-300 hover:bg-white/[0.06]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-5 rounded-md bg-[#E5A00D] hover:bg-[#F0AF24] text-[#0B0D11] text-xs font-semibold transition-colors"
              >
                Create Show
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
