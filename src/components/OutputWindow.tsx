import React, { useEffect, useState } from 'react';
import type { LiveOutputState } from '../types';
import { readLiveState, requestLiveSync, subscribeLiveState } from '../utils/sync';
import { SlideCanvas } from './SlideCanvas';
import { INITIAL_SNAPSHOT } from '../data/seeds';

interface OutputWindowProps {
  overrideLive?: LiveOutputState;
  embedded?: boolean;
}

export const OutputWindow: React.FC<OutputWindowProps> = ({ overrideLive, embedded = false }) => {
  const [syncedLive, setSyncedLive] = useState<LiveOutputState | null>(() => readLiveState());
  const [hintVisible, setHintVisible] = useState(!embedded);

  useEffect(() => {
    if (embedded) return;
    document.title = 'StageDeck — Audience Output';
    const unsubscribe = subscribeLiveState((next) => setSyncedLive(next));
    requestLiveSync();
    const timer = window.setTimeout(() => setHintVisible(false), 3500);
    return () => {
      unsubscribe();
      window.clearTimeout(timer);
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

  if (!live) {
    return (
      <div
        onDoubleClick={toggleFullscreen}
        className="flex h-screen w-screen flex-col items-center justify-center bg-black text-neutral-300"
      >
        <p className="font-display text-2xl font-semibold tracking-wide text-white">
          {INITIAL_SNAPSHOT.logoText}
        </p>
        <p className="mt-2 text-sm text-neutral-500">
          Waiting for live cue from the operator console. Double-click for fullscreen.
        </p>
      </div>
    );
  }

  return (
    <div
      onDoubleClick={toggleFullscreen}
      className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black cursor-none hover:cursor-default"
    >
      <div className="w-full h-full flex items-center justify-center">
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
          animateMotion={!live.frozen}
          className="max-h-screen max-w-[177.78vh] w-full"
        />
      </div>

      {hintVisible && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 rounded bg-black/75 border border-white/15 px-3 py-1.5 text-xs text-neutral-300">
          Double-click anywhere for fullscreen projector mode
        </div>
      )}
    </div>
  );
};
