import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, RotateCcw, Save, Upload, X } from 'lucide-react';
import type { StudioSnapshot, TransitionEasing, TransitionType } from '../types';
import { EASING_OPTIONS, TRANSITION_OPTIONS } from '../utils/transitions';

interface SettingsModalProps {
  open: boolean;
  studio: StudioSnapshot;
  lastSavedAt: number | null;
  onClose: () => void;
  onUpdateStudio: (patch: Partial<StudioSnapshot>) => void;
  onSaveNow: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetDefaults: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  studio,
  lastSavedAt,
  onClose,
  onUpdateStudio,
  onSaveNow,
  onExportBackup,
  onImportBackup,
  onResetDefaults,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      setSavedFlash(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const formattedSaved = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : 'Not saved yet';

  const handleSave = () => {
    onSaveNow();
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-lg bg-[#11141A] border border-white/[0.12] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/[0.08] bg-[#0D1016]">
          <div>
            <h2 className="font-display text-sm font-semibold text-white">
              Save &amp; Settings
            </h2>
            <p className="text-[11px] text-neutral-400 tabular-nums mt-0.5">
              Auto-saves offline · Last saved {formattedSaved}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleSave}
              className={`flex items-center gap-1.5 h-8 px-3.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                savedFlash
                  ? 'bg-[#2BB673] text-[#0B0D11]'
                  : 'bg-[#E5A00D] hover:bg-[#F0AF24] text-[#0B0D11]'
              }`}
            >
              {savedFlash ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
              {savedFlash ? 'Saved' : 'Save Settings'}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded text-neutral-400 hover:text-white hover:bg-white/[0.06]"
              aria-label="Close settings"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Output & Transition Defaults */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold text-white">Transition &amp; Output Defaults</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] text-neutral-400">Default Transition</span>
                <select
                  value={studio.transition}
                  onChange={(e) =>
                    onUpdateStudio({ transition: e.target.value as TransitionType })
                  }
                  className="w-full h-8 rounded bg-[#171B23] border border-white/[0.1] px-2.5 text-xs text-white focus:outline-none focus:border-[#E5A00D]"
                >
                  {TRANSITION_OPTIONS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-neutral-400">Easing Curve</span>
                <select
                  value={studio.transitionEasing}
                  onChange={(e) =>
                    onUpdateStudio({ transitionEasing: e.target.value as TransitionEasing })
                  }
                  className="w-full h-8 rounded bg-[#171B23] border border-white/[0.1] px-2.5 text-xs text-white focus:outline-none focus:border-[#E5A00D]"
                >
                  {EASING_OPTIONS.map((ez) => (
                    <option key={ez.id} value={ez.id}>
                      {ez.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center gap-3 pt-0.5">
              <span className="text-xs text-neutral-400 whitespace-nowrap">Duration</span>
              <input
                type="range"
                min={160}
                max={2000}
                step={20}
                value={studio.transitionDurationMs}
                onChange={(e) =>
                  onUpdateStudio({ transitionDurationMs: Number(e.target.value) })
                }
                className="flex-1 accent-[#E5A00D]"
              />
              <span className="font-mono text-xs text-neutral-200 tabular-nums w-14 text-right">
                {studio.transitionDurationMs} ms
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <label className="flex items-center gap-2 p-2.5 rounded-md bg-[#171B23] border border-white/[0.08] text-xs text-neutral-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={studio.showTranslation}
                  onChange={(e) => onUpdateStudio({ showTranslation: e.target.checked })}
                  className="accent-[#E5A00D]"
                />
                Dual Lyrics
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-md bg-[#171B23] border border-white/[0.08] text-xs text-neutral-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={studio.maskEnabled}
                  onChange={(e) => onUpdateStudio({ maskEnabled: e.target.checked })}
                  className="accent-[#E5A00D]"
                />
                Output Mask
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-md bg-[#171B23] border border-white/[0.08] text-xs text-neutral-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={studio.safeAreaVisible}
                  onChange={(e) => onUpdateStudio({ safeAreaVisible: e.target.checked })}
                  className="accent-[#E5A00D]"
                />
                Safe Area
              </label>
            </div>
          </section>

          {/* Logo Branding */}
          <section className="space-y-3 pt-4 border-t border-white/[0.07]">
            <h3 className="text-xs font-semibold text-white">Logo Screen Branding</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] text-neutral-400">Primary Mark</span>
                <input
                  value={studio.logoText}
                  onChange={(e) => onUpdateStudio({ logoText: e.target.value })}
                  className="w-full h-8 rounded bg-[#171B23] border border-white/[0.1] px-2.5 text-xs text-white focus:outline-none focus:border-[#E5A00D]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] text-neutral-400">Subtitle</span>
                <input
                  value={studio.logoSubtext}
                  onChange={(e) => onUpdateStudio({ logoSubtext: e.target.value })}
                  className="w-full h-8 rounded bg-[#171B23] border border-white/[0.1] px-2.5 text-xs text-white focus:outline-none focus:border-[#E5A00D]"
                />
              </label>
            </div>
          </section>

          {/* Offline Backup & Restore */}
          <section className="space-y-3 pt-4 border-t border-white/[0.07]">
            <div>
              <h3 className="text-xs font-semibold text-white">Offline Backup &amp; Restore</h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Download a JSON snapshot to move your songs, masks, strobe FX, and service lineups to another laptop.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={onExportBackup}
                className="flex items-center gap-1.5 h-8 px-3.5 rounded-md bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.1] text-xs font-medium text-white transition-colors"
              >
                <Download className="h-3.5 w-3.5 text-[#E5A00D]" />
                Export Backup (.json)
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
                className="flex items-center gap-1.5 h-8 px-3.5 rounded-md bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.1] text-xs font-medium text-white transition-colors"
              >
                <Upload className="h-3.5 w-3.5" />
                Import Backup
              </button>

              <div className="flex-1" />

              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-transparent hover:bg-[#E5484D]/15 border border-white/[0.09] hover:border-[#E5484D]/50 text-xs font-medium text-neutral-400 hover:text-[#FF8589] transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Defaults
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      onResetDefaults();
                      setConfirmReset(false);
                    }}
                    className="h-8 px-3 rounded-md bg-[#E5484D] hover:bg-[#F0565B] text-white text-xs font-semibold transition-colors"
                  >
                    Confirm Reset
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="h-8 px-2.5 rounded-md bg-[#171B23] text-neutral-300 text-xs hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
