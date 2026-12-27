import React, { useEffect, useState } from 'react';
import type { LiveOutputState } from '../types';
import { formatClock, getTimerDisplaySeconds } from '../utils/lyrics';
import { parseChordProLine } from '../utils/chords';
import { readLiveState, requestLiveSync, subscribeLiveState } from '../utils/sync';

interface StageWindowProps {
  overrideLive?: LiveOutputState;
  embedded?: boolean;
}

export const StageWindow: React.FC<StageWindowProps> = ({ overrideLive, embedded = false }) => {
  const [syncedLive, setSyncedLive] = useState<LiveOutputState | null>(() => readLiveState());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500);
    if (embedded) {
      return () => window.clearInterval(id);
    }
    document.title = 'StageDeck — Stage Monitor';
    const unsubscribe = subscribeLiveState((next) => setSyncedLive(next));
    requestLiveSync();
    return () => {
      unsubscribe();
      window.clearInterval(id);
    };
  }, [embedded]);

  const live = overrideLive || syncedLive;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const clockStr = new Date(now).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const stage = live?.stageConfig ?? {
    showClock: true,
    showNextSlide: true,
    showNotes: true,
    showTimer: true,
    stageMessage: '',
    messageVisible: false,
    fontSizeScale: 1,
  };

  const timerSec = live?.activeTimer ? getTimerDisplaySeconds(live.activeTimer, now) : null;
  const isTimerWarning = live?.activeTimer?.mode === 'countdown' && timerSec !== null && timerSec <= 60;

  return (
    <div
      onDoubleClick={toggleFullscreen}
      className="flex h-screen w-screen flex-col justify-between bg-[#050608] text-white p-8 select-none overflow-hidden"
    >
      {/* Top Stage Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
        <div className="min-w-0">
          <div className="text-sm font-medium text-neutral-400 truncate">
            {live ? live.activeShowTitle : 'Stage Confidence Monitor'}
          </div>
          {live && live.slideCount > 0 && (
            <div className="text-xs text-neutral-500 tabular-nums mt-0.5">
              Slide {live.slideIndex + 1} of {live.slideCount}
              {live.activeSlide?.label ? ` · ${live.activeSlide.label}` : ''}
              {live.activeTranspose ? ` · Transpose ${live.activeTranspose > 0 ? `+${live.activeTranspose}` : live.activeTranspose}` : ''}
              {live.blackout ? ' · Screen Blackout' : ''}
              {live.clearText ? ' · Text Cleared' : ''}
            </div>
          )}
        </div>

        <div className="flex items-center gap-8 shrink-0">
          {stage.showTimer && timerSec !== null && live?.activeTimer && (
            <div className="text-right">
              <div className="text-xs text-neutral-400">{live.activeTimer.name}</div>
              <div
                className={`font-mono text-4xl font-semibold tabular-nums leading-none mt-1 ${
                  isTimerWarning ? 'text-[#E5484D]' : 'text-[#E5A00D]'
                }`}
              >
                {formatClock(timerSec)}
              </div>
            </div>
          )}
          {stage.showClock && (
            <div className="text-right">
              <div className="text-xs text-neutral-400">Time</div>
              <div className="font-mono text-4xl font-semibold tabular-nums leading-none mt-1 text-white">
                {clockStr}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Operator Message Banner */}
      {stage.messageVisible && stage.stageMessage.trim() && (
        <div className="mt-5 rounded-md bg-[#E5A00D]/15 border border-[#E5A00D]/60 px-6 py-4 text-center shrink-0">
          <p className="font-display text-3xl font-bold tracking-tight text-[#F6C453]">
            {stage.stageMessage}
          </p>
        </div>
      )}

      {/* Current Slide — Huge Readable Typography + Stage-Only ChordPro Chords */}
      <div className="flex-1 flex flex-col justify-center py-6 min-h-0 overflow-hidden">
        <div className="text-xs font-medium text-[#E5A00D] mb-3">Current</div>
        {live?.blackout ? (
          <div className="font-display text-5xl font-bold text-neutral-400">— Blackout —</div>
        ) : live?.clearText ? (
          <div className="font-display text-5xl font-bold text-neutral-400">— Cleared —</div>
        ) : live?.activeSlide?.chords?.trim() ? (
          <div
            className="space-y-4"
            style={{ fontSize: `clamp(1.75rem, ${3.6 * stage.fontSizeScale}vw, ${4.2 * stage.fontSizeScale}rem)` }}
          >
            {live.activeSlide.chords.split('\n').map((line, lineIdx) => (
              <div key={lineIdx} className="flex flex-wrap items-end leading-tight">
                {parseChordProLine(line, live.activeTranspose || 0).map((seg, i) => (
                  <span key={i} className="inline-flex flex-col mr-0.5">
                    <span className="font-mono text-[0.58em] font-semibold text-[#F6C453] h-[1.25em] leading-none">
                      {seg.chord || '\u00A0'}
                    </span>
                    <span className="font-display font-bold text-white whitespace-pre">
                      {seg.lyric || (seg.chord ? ' ' : '')}
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div
            className="font-display font-bold leading-tight whitespace-pre-line break-words text-white"
            style={{
              fontSize: `clamp(2rem, ${4.6 * stage.fontSizeScale}vw, ${5.4 * stage.fontSizeScale}rem)`,
              textWrap: 'balance',
            }}
          >
            {live?.activeSlide?.text || 'Waiting for live slide…'}
          </div>
        )}
        {live?.showTranslation && live?.activeSlide?.translation && !live.blackout && !live.clearText && (
          <div className="mt-4 text-2xl italic text-[#F3E8CE]/85 font-medium whitespace-pre-line">
            {live.activeSlide.translation}
          </div>
        )}
        {live?.activeSlide?.subtext && !live.blackout && !live.clearText && (
          <div className="mt-4 text-2xl text-neutral-300 font-medium">
            {live.activeSlide.subtext}
          </div>
        )}
      </div>

      {/* Bottom Stage Strip: Next Slide + Operator Notes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-white/10 pt-5 shrink-0">
        {stage.showNextSlide && (
          <div className="md:col-span-2 min-w-0">
            <div className="text-xs font-medium text-neutral-400 mb-1.5">
              Next {live?.nextSlide?.label ? `· ${live.nextSlide.label}` : ''}
            </div>
            <div className="text-2xl font-medium text-neutral-400 whitespace-pre-line line-clamp-3 leading-snug">
              {live?.nextSlide?.text || 'End of current cue'}
            </div>
          </div>
        )}
        {stage.showNotes && (
          <div className={stage.showNextSlide ? '' : 'md:col-span-3'}>
            <div className="text-xs font-medium text-neutral-400 mb-1.5">Stage Notes</div>
            <div className="text-base text-neutral-300 leading-relaxed line-clamp-3">
              {live?.activeSlide?.notes || 'No cue note for this slide.'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
