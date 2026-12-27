import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, FileText, Monitor, Search, Tv, Zap } from 'lucide-react';
import { searchScripture, type ScriptureVerse } from '../data/scripture';
import type { ShowItem } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  shows: ShowItem[];
  onSelectShow: (showId: string) => void;
  onGoLiveScripture: (verses: ScriptureVerse[]) => void;
  onOpenOutput: () => void;
  onOpenStage: () => void;
  onToggleBlackout: () => void;
  onClearText: () => void;
  onToggleLogo: () => void;
  onOpenNewShow: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  shows,
  onSelectShow,
  onGoLiveScripture,
  onOpenOutput,
  onOpenStage,
  onToggleBlackout,
  onClearText,
  onToggleLogo,
  onOpenNewShow,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const actions = useMemo(
    () => [
      { id: 'act-output', label: 'Open Audience Output Window', hint: 'Dual screen', icon: <Tv className="h-3.5 w-3.5" />, run: onOpenOutput },
      { id: 'act-stage', label: 'Open Stage Confidence Monitor', hint: 'Band / Speaker', icon: <Monitor className="h-3.5 w-3.5" />, run: onOpenStage },
      { id: 'act-new', label: 'New Show / Import Lyrics', hint: 'Create', icon: <FileText className="h-3.5 w-3.5" />, run: onOpenNewShow },
      { id: 'act-black', label: 'Toggle Blackout Curtain', hint: 'Shortcut B', icon: <Zap className="h-3.5 w-3.5" />, run: onToggleBlackout },
      { id: 'act-clear', label: 'Toggle Clear Text Layer', hint: 'Shortcut C', icon: <Zap className="h-3.5 w-3.5" />, run: onClearText },
      { id: 'act-logo', label: 'Toggle Logo Overlay', hint: 'Shortcut L', icon: <Zap className="h-3.5 w-3.5" />, run: onToggleLogo },
    ],
    [onOpenOutput, onOpenStage, onOpenNewShow, onToggleBlackout, onClearText, onToggleLogo]
  );

  const q = query.trim().toLowerCase();
  const matchedActions = actions.filter((a) => !q || a.label.toLowerCase().includes(q));
  const matchedShows = shows.filter(
    (s) => !q || s.title.toLowerCase().includes(q) || (s.subtitle || '').toLowerCase().includes(q)
  );
  const matchedVerses = q.length >= 2 ? searchScripture(query).slice(0, 5) : [];

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 backdrop-blur-xs pt-[12vh] px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-lg border border-white/[0.14] bg-[#131720] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-2.5 px-4 h-12 border-b border-white/[0.08]">
          <Search className="h-4 w-4 text-neutral-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to show, search scripture (e.g. Psalm 23), or run action…"
            className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
          />
          <kbd className="font-mono text-[10px] text-neutral-500 border border-white/10 rounded px-1.5 py-0.5 shrink-0">
            Esc
          </kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-3">
          {matchedActions.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-medium text-neutral-500">Quick Actions</div>
              {matchedActions.map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    a.run();
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-3 px-2.5 h-9 rounded text-xs text-neutral-200 hover:bg-white/[0.07] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span className="text-[#E5A00D]">{a.icon}</span>
                    {a.label}
                  </span>
                  <span className="text-[11px] text-neutral-500">{a.hint}</span>
                </button>
              ))}
            </div>
          )}

          {matchedShows.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-medium text-neutral-500">Shows &amp; Songs</div>
              {matchedShows.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    onSelectShow(s.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-3 px-2.5 h-9 rounded text-xs text-neutral-200 hover:bg-white/[0.07] transition-colors"
                >
                  <span className="truncate font-medium">{s.title}</span>
                  <span className="text-[11px] text-neutral-500 shrink-0 tabular-nums">
                    {s.category} · {s.slides.length} slides
                  </span>
                </button>
              ))}
            </div>
          )}

          {matchedVerses.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-medium text-neutral-500">
                Scripture — Go Live
              </div>
              {matchedVerses.map((v) => (
                <button
                  key={`${v.book}-${v.chapter}-${v.verse}`}
                  onClick={() => {
                    onGoLiveScripture([v]);
                    onClose();
                  }}
                  className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded text-left hover:bg-white/[0.07] transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#34D399] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white">
                      {v.book} {v.chapter}:{v.verse}
                    </div>
                    <div className="text-[11px] text-neutral-400 truncate">{v.text}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
