import React, { useRef } from 'react';
import { Download, Monitor, Save, Send, Upload } from 'lucide-react';
import type { LiveOutputState, StageConfig } from '../types';
import { getViewUrl } from '../utils/sync';

interface StageControlViewProps {
  live: LiveOutputState;
  stageConfig: StageConfig;
  logoText: string;
  logoSubtext: string;
  lastSavedAt: number | null;
  onSaveNow: () => void;
  onUpdateStageConfig: (patch: Partial<StageConfig>) => void;
  onUpdateLogo: (text: string, subtext: string) => void;
  onOpenStageWindow: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
}

const QUICK_MESSAGES = [
  'Please wrap up in 2 minutes',
  'Repeat Chorus one more time',
  'Drop to acoustic / soft pads',
  'Hold here for prayer',
  'Mic #2 battery low',
];

export const StageControlView: React.FC<StageControlViewProps> = ({
  live,
  stageConfig,
  logoText,
  logoSubtext,
  lastSavedAt,
  onSaveNow,
  onUpdateStageConfig,
  onUpdateLogo,
  onOpenStageWindow,
  onExportBackup,
  onImportBackup,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Stage Confidence &amp; Branding
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Send live cues to speakers and musicians, customize the stage display, or back up your service.
          </p>
        </div>
        <a
          href={getViewUrl('stage')}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onOpenStageWindow}
          className="flex items-center gap-2 h-9 px-4 rounded-md bg-[#E5A00D] hover:bg-[#F0AF24] text-[#0B0D11] text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <Monitor className="h-3.5 w-3.5" />
          Open Pop-Out Stage Monitor
        </a>
      </div>

      {/* Live Stage Preview Mirror */}
      <div className="rounded-lg border border-white/[0.1] bg-[#050608] p-5 space-y-4">
        <div className="flex items-center justify-between text-xs text-neutral-400 border-b border-white/[0.08] pb-2.5">
          <span>Stage Screen Preview · {live.activeShowTitle || 'Standby'}</span>
          <span className="font-mono tabular-nums">
            {live.slideCount > 0 ? `Slide ${live.slideIndex + 1}/${live.slideCount}` : '0/0'}
          </span>
        </div>

        {stageConfig.messageVisible && stageConfig.stageMessage.trim() && (
          <div className="rounded bg-[#E5A00D]/15 border border-[#E5A00D]/60 px-4 py-2 text-center text-sm font-semibold text-[#F6C453]">
            {stageConfig.stageMessage}
          </div>
        )}

        <div className="py-3">
          <div className="text-[11px] text-[#E5A00D] mb-1">Current</div>
          <div className="font-display text-xl font-bold text-white whitespace-pre-line leading-snug">
            {live.blackout
              ? '— Blackout —'
              : live.activeSlide?.text || 'No slide currently live'}
          </div>
        </div>

        {stageConfig.showNextSlide && (
          <div className="pt-2.5 border-t border-white/[0.08] flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[11px] text-neutral-500">Next</div>
              <div className="text-sm text-neutral-400 truncate mt-0.5">
                {live.nextSlide?.text?.replace(/\n/g, ' / ') || 'End of cue'}
              </div>
            </div>
            {stageConfig.showNotes && live.activeSlide?.notes && (
              <div className="text-xs text-neutral-400 max-w-xs text-right">
                Note: {live.activeSlide.notes}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Send Message to Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">Send Message to Stage</h3>
          <div className="flex gap-2">
            <input
              value={stageConfig.stageMessage}
              onChange={(e) => onUpdateStageConfig({ stageMessage: e.target.value })}
              placeholder="Type a message for the speaker or band…"
              className="flex-1 h-9 rounded-md bg-[#171B23] border border-white/[0.1] px-3 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E5A00D]"
            />
            <button
              onClick={() =>
                onUpdateStageConfig({ messageVisible: !stageConfig.messageVisible })
              }
              className={`flex items-center gap-1.5 h-9 px-3.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                stageConfig.messageVisible
                  ? 'bg-[#E5484D] text-white'
                  : 'bg-[#E5A00D] text-[#0B0D11]'
              }`}
            >
              <Send className="h-3.5 w-3.5" />
              {stageConfig.messageVisible ? 'Hide' : 'Flash'}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_MESSAGES.map((msg) => (
              <button
                key={msg}
                onClick={() =>
                  onUpdateStageConfig({ stageMessage: msg, messageVisible: true })
                }
                className="h-7 px-2.5 rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.08] text-[11px] text-neutral-300 transition-colors"
              >
                {msg}
              </button>
            ))}
          </div>
        </div>

        {/* Stage Layout Toggles */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">Display Elements</h3>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['showClock', 'Live Clock'],
                ['showTimer', 'Active Timer'],
                ['showNextSlide', 'Next Slide Preview'],
                ['showNotes', 'Operator Notes'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-2.5 p-2.5 rounded-md bg-[#171B23] border border-white/[0.07] text-xs text-neutral-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={stageConfig[key]}
                  onChange={(e) => onUpdateStageConfig({ [key]: e.target.checked })}
                  className="accent-[#E5A00D]"
                />
                {label}
              </label>
            ))}
          </div>
          <div className="flex items-center gap-3 pt-1">
            <span className="text-xs text-neutral-400">Text Scale</span>
            <input
              type="range"
              min={0.8}
              max={1.3}
              step={0.05}
              value={stageConfig.fontSizeScale}
              onChange={(e) =>
                onUpdateStageConfig({ fontSizeScale: Number(e.target.value) })
              }
              className="flex-1 accent-[#E5A00D]"
            />
            <span className="font-mono text-xs text-neutral-300 tabular-nums w-10 text-right">
              {Math.round(stageConfig.fontSizeScale * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Logo Layer & Offline Backup */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-white/[0.07]">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">Logo Screen Branding</h3>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Primary Mark</label>
              <input
                value={logoText}
                onChange={(e) => onUpdateLogo(e.target.value, logoSubtext)}
                className="w-full h-8 rounded bg-[#171B23] border border-white/[0.08] px-2.5 text-xs text-white focus:outline-none focus:border-[#E5A00D]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Subtitle</label>
              <input
                value={logoSubtext}
                onChange={(e) => onUpdateLogo(logoText, e.target.value)}
                className="w-full h-8 rounded bg-[#171B23] border border-white/[0.08] px-2.5 text-xs text-white focus:outline-none focus:border-[#E5A00D]"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">Offline Service Backup</h3>
          <p className="text-xs text-neutral-400">
            Everything saves automatically in your browser
            {lastSavedAt
              ? ` · Last saved ${new Date(lastSavedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}`
              : ''}. Export a JSON file to transfer your service order to another booth computer.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onSaveNow}
              className="flex items-center gap-1.5 h-8 px-3.5 rounded bg-[#E5A00D] hover:bg-[#F0AF24] text-[#0B0D11] text-xs font-semibold transition-colors"
            >
              <Save className="h-3.5 w-3.5" />
              Save Now
            </button>
            <button
              onClick={onExportBackup}
              className="flex items-center gap-1.5 h-8 px-3.5 rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.1] text-xs font-medium text-white transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Export Backup
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  onImportBackup(f);
                  e.target.value = '';
                }
              }}
            />
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 h-8 px-3.5 rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.1] text-xs font-medium text-white transition-colors"
            >
              <Upload className="h-3.5 w-3.5" />
              Import Backup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
