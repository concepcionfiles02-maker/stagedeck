import React, { useEffect, useState } from 'react';
import type { LiveOutputState } from '../types';
import {
  announceOutputAlive,
  readLiveState,
  requestLiveSync,
  subscribeLiveState,
  subscribeOutputCommand,
  subscribeOutputPing,
} from '../utils/sync';
import { SlideCanvas } from './SlideCanvas';
import { INITIAL_SNAPSHOT } from '../data/seeds';

interface OutputWindowProps {
  overrideLive?: LiveOutputState;
  embedded?: boolean;
}

export const OutputWindow: React.FC<OutputWindowProps> = ({ overrideLive, embedded = false }) => {
  const [syncedLive, setSyncedLive] = useState<LiveOutputState | null>(() => readLiveState());
  const [hintVisible, setHintVisible] = useState(!embedded);
  const [closedByOperator, setClosedByOperator] = useState(false);

  useEffect(() => {
    if (embedded) return;
    document.title = 'StageDeck — Audience Output';
    const unsubscribeLive = subscribeLiveState((next) => setSyncedLive(next));
    requestLiveSync();

    announceOutputAlive(true);
    const heartbeat = window.setInterval(() => {
      announceOutputAlive(true);
    }, 2000);

    const unsubscribePing = subscribeOutputPing(() => {
      announceOutputAlive(true);
    });

    const unsubscribeCmd = subscribeOutputCommand((cmd) => {
      if (cmd === 'CLOSE_OUTPUT') {
        announceOutputAlive(false);
        setClosedByOperator(true);
        try {
          window.close();
        } catch {
          // Browser may disallow closing tabs not opened via script
        }
      } else if (cmd === 'OPEN_OUTPUT') {
        setClosedByOperator(false);
        announceOutputAlive(true);
        requestLiveSync();
      }
    });

    const handleUnload = () => announceOutputAlive(false);
    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('pagehide', handleUnload);

    const timer = window.setTimeout(() => setHintVisible(false), 3500);
    return () => {
      unsubscribeLive();
      unsubscribePing();
      unsubscribeCmd();
      window.clearInterval(heartbeat);
      window.clearTimeout(timer);
      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('pagehide', handleUnload);
      announceOutputAlive(false);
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

  if (closedByOperator) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-black text-neutral-400 p-6 text-center">
        <p className="font-display text-lg font-semibold text-neutral-200">Output Closed</p>
        <p className="mt-1.5 text-xs text-neutral-500">
          You can close this tab or click Output in the operator console to resume.
        </p>
        <button
          onClick={() => {
            setClosedByOperator(false);
            announceOutputAlive(true);
            requestLiveSync();
          }}
          className="mt-4 h-8 px-4 rounded bg-[#E5A00D] hover:bg-[#F0AF24] text-[#0B0D11] text-xs font-semibold transition-colors"
        >
          Resume Output
        </button>
      </div>
    );
  }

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
