import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  Grid2x2,
  ImageOff,
  Monitor,
  MonitorOff,
  Pause,
  Play,
  RotateCw,
  Scan,
  Shield,
  Tv,
  Type,
  Zap,
} from 'lucide-react';
import type {
  LiveOutputState,
  OutputMask,
  SlideItem,
  SlideStyle,
  StrobeConfig,
  StrobeMode,
  TransitionEasing,
  TransitionType,
} from '../types';
import { EASING_OPTIONS, TRANSITION_OPTIONS } from '../utils/transitions';
import { getViewUrl } from '../utils/sync';
import { SlideCanvas } from './SlideCanvas';

interface RightMonitorsProps {
  live: LiveOutputState;
  previewSlide: SlideItem | null;
  previewStyle: SlideStyle;
  previewBackground?: { kind: 'image' | 'motion' | 'video' | 'solid'; value: string };
  safeAreaVisible: boolean;
  masks: OutputMask[];
  activeMaskId: string | null;
  onPrev: () => void;
  onNext: () => void;
  onToggleBlackout: () => void;
  onToggleClearText: () => void;
  onToggleClearMedia: () => void;
  onToggleLogo: () => void;
  onToggleFreeze: () => void;
  onToggleMask: () => void;
  onSelectMask: (maskId: string) => void;
  onOpenMaskStudio: () => void;
  onClearAll: () => void;
  onClearOverlay: () => void;
  onToggleSafeArea: () => void;
  onSetTransition: (t: TransitionType) => void;
  onSetTransitionDuration: (ms: number) => void;
  onSetTransitionEasing: (e: TransitionEasing) => void;
  onReplayTransition: () => void;
  onUpdateStrobe: (patch: Partial<StrobeConfig>) => void;
  onTriggerBlinder: () => void;
  onOpenFxTab: () => void;
  outputTabOpen?: boolean;
  onOpenOutputWindow: () => void;
  onCloseOutputWindow?: () => void;
  onOpenStageWindow: () => void;
}

const STROBE_MODES: { id: StrobeMode; label: string }[] = [
  { id: 'off', label: 'Off' },
  { id: 'strobe', label: 'Strobe' },
  { id: 'pulse', label: 'Pulse' },
  { id: 'double', label: 'Double' },
  { id: 'beams', label: 'Beams' },
  { id: 'quad', label: 'Quad' },
  { id: 'burst', label: 'Burst' },
  { id: 'rim', label: 'Rim' },
];

export const RightMonitors: React.FC<RightMonitorsProps> = ({
  live,
  previewSlide,
  previewStyle,
  previewBackground,
  safeAreaVisible,
  masks,
  activeMaskId,
  onPrev,
  onNext,
  onToggleBlackout,
  onToggleClearText,
  onToggleClearMedia,
  onToggleLogo,
  onToggleFreeze,
  onToggleMask,
  onSelectMask,
  onOpenMaskStudio,
  onClearAll,
  onClearOverlay,
  onToggleSafeArea,
  onSetTransition,
  onSetTransitionDuration,
  onSetTransitionEasing,
  onReplayTransition,
  onUpdateStrobe,
  onTriggerBlinder,
  onOpenFxTab,
  outputTabOpen = false,
  onOpenOutputWindow,
  onCloseOutputWindow,
  onOpenStageWindow,
}) => {
  const isOnAir =
    !live.blackout && (Boolean(live.activeSlide) || live.logoVisible || Boolean(live.activeOverlay));

  return (
    <aside className="w-[316px] xl:w-[348px] shrink-0 flex flex-col border-l border-white/[0.07] bg-[#11141A] overflow-y-auto">
      {/* Live Program Monitor */}
      <div className="p-3.5 border-b border-white/[0.07]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-xs font-medium text-neutral-200">
            <span>Program</span>
            {live.blackout ? (
              <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-neutral-800 text-neutral-300">
                Black
              </span>
            ) : live.frozen ? (
              <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-[#E5A00D]/20 text-[#F6C453]">
                Frozen
              </span>
            ) : isOnAir ? (
              <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-[#E5484D] text-white">
                On Air
              </span>
            ) : (
              <span className="text-[11px] text-neutral-500">Standby</span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={onToggleSafeArea}
              title="Toggle safe-area guides"
              className={`p-1 rounded transition-colors ${
                safeAreaVisible
                  ? 'bg-white/10 text-[#E5A00D]'
                  : 'text-neutral-500 hover:text-neutral-200 hover:bg-white/5'
              }`}
            >
              <Grid2x2 className="h-3.5 w-3.5" />
            </button>
            {outputTabOpen ? (
              <button
                onClick={onCloseOutputWindow}
                title="Close separate Audience Output tab"
                className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium text-white bg-[#E5484D] hover:bg-[#DC3D43] transition-colors whitespace-nowrap shrink-0"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                Close Out
              </button>
            ) : (
              <a
                href={getViewUrl('output')}
                target="stagedeck_output"
                onClick={onOpenOutputWindow}
                title="Open separate Audience Output window"
                className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-neutral-300 bg-white/[0.06] hover:bg-white/[0.12] transition-colors whitespace-nowrap shrink-0"
              >
                <Tv className="h-3 w-3" />
                Pop Out
              </a>
            )}
          </div>
        </div>

        <div
          className={`rounded-md overflow-hidden border ${
            live.blackout
              ? 'border-white/10'
              : isOnAir
              ? 'border-[#E5484D]/65'
              : 'border-white/10'
          }`}
        >
          <SlideCanvas
            text={live.activeSlide?.text || ''}
            translation={live.activeSlide?.translation}
            showTranslation={live.showTranslation}
            subtext={live.activeSlide?.subtext}
            background={live.activeBackground}
            style={live.activeStyle}
            transition={live.transition}
            transitionDurationMs={live.transitionDurationMs}
            transitionEasing={live.transitionEasing}
            transitionKey={`${live.activeSlideId}-${live.revision}`}
            activeMask={live.activeMask}
            maskEnabled={live.maskEnabled}
            strobe={live.strobe}
            blinderPulseId={live.blinderPulseId}
            blackout={live.blackout}
            clearText={live.clearText}
            clearMedia={live.clearMedia}
            logoVisible={live.logoVisible}
            logoText={live.logoText}
            logoSubtext={live.logoSubtext}
            overlay={live.activeOverlay}
            timer={live.activeTimer}
            safeAreaVisible={safeAreaVisible}
            animateMotion={!live.frozen}
          />
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-neutral-400">
          <span className="truncate pr-2">
            {live.activeShowTitle || 'No active show'}
            {live.activeSlide?.label ? ` · ${live.activeSlide.label}` : ''}
          </span>
          <span className="font-mono tabular-nums shrink-0 text-neutral-500">
            {live.slideCount > 0 ? `${live.slideIndex + 1}/${live.slideCount}` : '0/0'}
          </span>
        </div>

        {/* Transport Controls */}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <button
            onClick={onPrev}
            className="flex items-center justify-center gap-1.5 h-8 rounded bg-[#1A1E27] hover:bg-[#232834] text-xs font-medium text-neutral-200 border border-white/[0.08] transition-colors whitespace-nowrap"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <button
            onClick={onNext}
            className="flex items-center justify-center gap-1.5 h-8 rounded bg-[#1A1E27] hover:bg-[#232834] text-xs font-medium text-neutral-200 border border-white/[0.08] transition-colors whitespace-nowrap"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Above-the-fold Quick Concert Strobe Triggers */}
        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          <button
            onClick={onTriggerBlinder}
            className="flex items-center justify-center gap-1.5 h-7 rounded bg-white hover:bg-neutral-200 text-[11px] font-bold text-[#0B0D11] transition-colors whitespace-nowrap"
          >
            <Zap className="h-3 w-3" />
            White Blinder (X)
          </button>
          <button
            onClick={onOpenFxTab}
            className={`flex items-center justify-center gap-1.5 h-7 rounded text-[11px] font-medium border transition-colors whitespace-nowrap ${
              live.strobe.mode !== 'off'
                ? 'bg-white/20 text-white border-white/40'
                : 'bg-[#171B23] hover:bg-[#1E232E] text-neutral-300 border-white/[0.08]'
            }`}
          >
            Strobe FX{live.strobe.mode !== 'off' ? `: ${live.strobe.mode}` : ''}
          </button>
        </div>
      </div>

      {/* Preview Next Monitor */}
      <div className="p-3.5 border-b border-white/[0.07]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-neutral-400">Next Slide</span>
          <span className="text-[11px] text-neutral-500 truncate max-w-[160px]">
            {previewSlide ? previewSlide.label : 'End of cue'}
          </span>
        </div>
        <div className="rounded-md overflow-hidden border border-white/[0.08] bg-black">
          <SlideCanvas
            text={previewSlide?.text || ''}
            subtext={previewSlide?.subtext}
            background={previewBackground}
            style={previewStyle}
            activeMask={live.activeMask}
            maskEnabled={live.maskEnabled}
            animateMotion={false}
            isThumbnail
          />
        </div>
      </div>

      {/* Layer Controls */}
      <div className="p-3.5 border-b border-white/[0.07]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-neutral-300">Output Layers</span>
          <button
            onClick={onClearAll}
            className="text-[11px] text-neutral-400 hover:text-white transition-colors whitespace-nowrap"
          >
            Clear All
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <LayerButton
            icon={<MonitorOff className="h-3.5 w-3.5" />}
            label="Blackout"
            shortcut="B"
            active={live.blackout}
            activeClass="bg-[#E5484D] text-white border-[#E5484D]"
            onClick={onToggleBlackout}
          />
          <LayerButton
            icon={<Type className="h-3.5 w-3.5" />}
            label="Clear Text"
            shortcut="C"
            active={live.clearText}
            activeClass="bg-[#E5A00D] text-[#0B0D11] border-[#E5A00D]"
            onClick={onToggleClearText}
          />
          <LayerButton
            icon={<ImageOff className="h-3.5 w-3.5" />}
            label="Clear Media"
            active={live.clearMedia}
            activeClass="bg-[#E5A00D] text-[#0B0D11] border-[#E5A00D]"
            onClick={onToggleClearMedia}
          />
          <LayerButton
            icon={<Shield className="h-3.5 w-3.5" />}
            label="Logo"
            shortcut="L"
            active={live.logoVisible}
            activeClass="bg-[#2563EB] text-white border-[#2563EB]"
            onClick={onToggleLogo}
          />
          <LayerButton
            icon={live.frozen ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            label={live.frozen ? 'Unfreeze' : 'Freeze'}
            shortcut="F"
            active={live.frozen}
            activeClass="bg-[#E5A00D] text-[#0B0D11] border-[#E5A00D]"
            onClick={onToggleFreeze}
          />
          <LayerButton
            icon={<Scan className="h-3.5 w-3.5" />}
            label="Mask"
            shortcut="M"
            active={live.maskEnabled}
            activeClass="bg-[#7C3AED] text-white border-[#7C3AED]"
            onClick={onToggleMask}
          />
          <LayerButton
            icon={<Eraser className="h-3.5 w-3.5" />}
            label="Clear Overlay"
            active={Boolean(live.activeOverlay)}
            activeClass="bg-white/15 text-white border-white/30"
            onClick={onClearOverlay}
          />
          <button
            onClick={onOpenMaskStudio}
            className="flex items-center justify-center gap-1 h-8 px-2.5 rounded text-xs font-medium bg-[#171B23] text-neutral-300 border border-white/[0.07] hover:bg-[#1E232E] hover:text-white transition-colors whitespace-nowrap"
          >
            Edit Mask
          </button>
        </div>

        {/* Active Mask Preset Selector */}
        <div className="mt-2">
          <select
            value={activeMaskId || ''}
            onChange={(e) => onSelectMask(e.target.value)}
            aria-label="Active output mask preset"
            className="w-full h-7 rounded bg-[#0B0D11] border border-white/[0.08] px-2 text-[11px] text-neutral-200 focus:outline-none focus:border-[#E5A00D]"
          >
            {masks.map((m) => (
              <option key={m.id} value={m.id}>
                Mask: {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Expanded Transition Rack */}
      <div className="p-3.5 border-b border-white/[0.07] space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-neutral-300">Transition</span>
          <button
            onClick={onReplayTransition}
            title="Test transition on Program monitor"
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/[0.06] hover:bg-white/[0.12] text-[11px] font-medium text-neutral-300 hover:text-white transition-colors"
          >
            <RotateCw className="h-3 w-3" />
            Test
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <select
            value={live.transition}
            onChange={(e) => onSetTransition(e.target.value as TransitionType)}
            aria-label="Transition effect"
            className="h-8 rounded bg-[#0B0D11] border border-white/[0.09] px-2 text-xs text-white focus:outline-none focus:border-[#E5A00D]"
          >
            {TRANSITION_OPTIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <select
            value={live.transitionEasing}
            onChange={(e) => onSetTransitionEasing(e.target.value as TransitionEasing)}
            aria-label="Transition easing curve"
            className="h-8 rounded bg-[#0B0D11] border border-white/[0.09] px-2 text-xs text-neutral-200 focus:outline-none focus:border-[#E5A00D]"
          >
            {EASING_OPTIONS.map((ez) => (
              <option key={ez.id} value={ez.id}>
                {ez.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1">
            <span>Duration</span>
            <span className="font-mono tabular-nums">{live.transitionDurationMs} ms</span>
          </div>
          <input
            type="range"
            min={160}
            max={2000}
            step={40}
            value={live.transitionDurationMs}
            onChange={(e) => onSetTransitionDuration(Number(e.target.value))}
            aria-label="Transition duration"
            className="w-full accent-[#E5A00D] h-1 bg-white/10 rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* Concert White Strobes & Stage Lighting FX */}
      <div className="p-3.5 border-b border-white/[0.07] space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-neutral-300 flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-white" />
            Concert White Strobes
          </span>
          <button
            onClick={onTriggerBlinder}
            title="Fire one-shot white blinder flash (Shortcut X)"
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-white text-[#0B0D11] hover:bg-neutral-200 text-[11px] font-bold transition-colors whitespace-nowrap"
          >
            Blinder (X)
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 p-1 rounded-md bg-[#0B0D11] border border-white/[0.07]">
          {STROBE_MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => onUpdateStrobe({ mode: m.id })}
              className={`h-7 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                live.strobe.mode === m.id
                  ? m.id === 'off'
                    ? 'bg-[#1E232E] text-white'
                    : 'bg-white text-[#0B0D11] font-semibold'
                  : 'text-neutral-500 hover:text-neutral-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1">
              <span>Speed</span>
              <span className="font-mono tabular-nums">{live.strobe.speedHz.toFixed(1)} Hz</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              step={0.5}
              value={live.strobe.speedHz}
              onChange={(e) => onUpdateStrobe({ speedHz: Number(e.target.value) })}
              aria-label="Strobe speed in Hz"
              className="w-full accent-white h-1 bg-white/10 rounded-lg cursor-pointer"
            />
          </div>
          <div>
            <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1">
              <span>Power</span>
              <span className="font-mono tabular-nums">{Math.round(live.strobe.intensity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={live.strobe.intensity}
              onChange={(e) => onUpdateStrobe({ intensity: Number(e.target.value) })}
              aria-label="Strobe intensity"
              className="w-full accent-white h-1 bg-white/10 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() =>
              onUpdateStrobe({ target: live.strobe.target === 'media' ? 'all' : 'media' })
            }
            className="h-7 px-2 rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.08] text-[11px] text-neutral-300 whitespace-nowrap"
          >
            Layer: {live.strobe.target === 'media' ? 'Behind Text' : 'Full Wall'}
          </button>
          <button
            onClick={() =>
              onUpdateStrobe({ blend: live.strobe.blend === 'screen' ? 'normal' : 'screen' })
            }
            className="h-7 px-2 rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.08] text-[11px] text-neutral-300 whitespace-nowrap"
          >
            Blend: {live.strobe.blend === 'screen' ? 'Screen' : 'Hard'}
          </button>
        </div>

        {live.strobe.mode === 'strobe' && live.strobe.speedHz >= 5 && (
          <p className="text-[10px] text-[#F6C453] leading-snug">
            Photosensitive caution: fast strobe active ({live.strobe.speedHz.toFixed(1)} Hz).
          </p>
        )}
      </div>

      {/* Secondary Screen Actions */}
      <div className="p-3.5 mt-auto">
        <a
          href={getViewUrl('stage')}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onOpenStageWindow}
          className="w-full flex items-center justify-center gap-2 h-9 rounded-md bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.09] text-xs font-medium text-neutral-200 transition-colors whitespace-nowrap"
        >
          <Monitor className="h-3.5 w-3.5 text-[#E5A00D]" />
          Open Stage Monitor
        </a>
      </div>
    </aside>
  );
};

interface LayerButtonProps {
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
  active: boolean;
  activeClass: string;
  onClick: () => void;
}

const LayerButton: React.FC<LayerButtonProps> = ({
  icon,
  label,
  shortcut,
  active,
  activeClass,
  onClick,
}) => (
  <button
    onClick={onClick}
    className={`flex items-center justify-between gap-1.5 h-8 px-2.5 rounded text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
      active
        ? activeClass
        : 'bg-[#171B23] text-neutral-300 border-white/[0.07] hover:bg-[#1E232E] hover:text-white'
    }`}
  >
    <span className="flex items-center gap-1.5 truncate">
      {icon}
      <span className="truncate">{label}</span>
    </span>
    {shortcut && (
      <span className={`font-mono text-[10px] shrink-0 ${active ? 'opacity-80' : 'text-neutral-500'}`}>
        {shortcut}
      </span>
    )}
  </button>
);
