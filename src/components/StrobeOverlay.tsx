import React from 'react';
import type { StrobeConfig } from '../types';

interface StrobeOverlayProps {
  strobe: StrobeConfig;
  blinderPulseId?: number;
  animate?: boolean;
}

/**
 * Real-time GPU-composited Concert White Strobe & Stage Lighting FX Layer.
 * Supports White Strobe, Soft Wash Pulse, Double Flash, Sweeping Searchlight Beams,
 * Quad Corner Strobe Matrix, Center Radial Burst, Stage Rim Flash, and one-shot Blinder Hits.
 */
export const StrobeOverlay: React.FC<StrobeOverlayProps> = ({
  strobe,
  blinderPulseId = 0,
  animate = true,
}) => {
  if (!animate) return null;

  const hasContinuous = strobe.mode !== 'off';
  const hasBlinder = blinderPulseId > 0;
  if (!hasContinuous && !hasBlinder) return null;

  const hz = Math.max(1, Math.min(12, strobe.speedHz));
  const strobeDurMs = Math.round(1000 / hz);
  const pulseDurMs = Math.round(Math.max(450, 4200 / hz));
  const doubleDurMs = Math.round(Math.max(320, 2200 / hz));
  const beamDurMs = Math.round(Math.max(1600, 12000 / hz));
  const burstDurMs = Math.round(Math.max(320, 2600 / hz));

  const blendClass = strobe.blend === 'screen' ? 'mix-blend-screen' : 'mix-blend-normal';

  const cssVars = {
    '--sd-fx-int': `${Math.max(0.1, Math.min(1, strobe.intensity))}`,
    '--sd-fx-dur':
      strobe.mode === 'strobe' || strobe.mode === 'rim'
        ? `${strobeDurMs}ms`
        : strobe.mode === 'pulse'
        ? `${pulseDurMs}ms`
        : strobe.mode === 'double' || strobe.mode === 'quad'
        ? `${doubleDurMs}ms`
        : strobe.mode === 'burst'
        ? `${burstDurMs}ms`
        : `${beamDurMs}ms`,
  } as React.CSSProperties;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${blendClass}`}
      style={cssVars}
    >
      {strobe.mode === 'strobe' && <div className="absolute inset-0 bg-white sd-fx-strobe" />}

      {strobe.mode === 'pulse' && (
        <div
          className="absolute inset-0 sd-fx-pulse"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.45) 55%, rgba(255,255,255,0.12) 100%)',
          }}
        />
      )}

      {strobe.mode === 'double' && <div className="absolute inset-0 bg-white sd-fx-double" />}

      {strobe.mode === 'beams' && (
        <>
          <div
            className="absolute -top-[20%] left-[25%] h-[150%] w-[26%] sd-fx-beam-a"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.85) 50%, transparent 100%)',
              filter: 'blur(16px)',
            }}
          />
          <div
            className="absolute -top-[20%] right-[20%] h-[150%] w-[22%] sd-fx-beam-b"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.75) 50%, transparent 100%)',
              filter: 'blur(14px)',
            }}
          />
        </>
      )}

      {strobe.mode === 'quad' && (
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
          <div
            className="sd-fx-quad-a"
            style={{
              background:
                'radial-gradient(circle at 25% 25%, rgba(255,255,255,1) 0%, rgba(255,255,255,0.35) 55%, transparent 80%)',
            }}
          />
          <div
            className="sd-fx-quad-b"
            style={{
              background:
                'radial-gradient(circle at 75% 25%, rgba(255,255,255,1) 0%, rgba(255,255,255,0.35) 55%, transparent 80%)',
            }}
          />
          <div
            className="sd-fx-quad-b"
            style={{
              background:
                'radial-gradient(circle at 25% 75%, rgba(255,255,255,1) 0%, rgba(255,255,255,0.35) 55%, transparent 80%)',
            }}
          />
          <div
            className="sd-fx-quad-a"
            style={{
              background:
                'radial-gradient(circle at 75% 75%, rgba(255,255,255,1) 0%, rgba(255,255,255,0.35) 55%, transparent 80%)',
            }}
          />
        </div>
      )}

      {strobe.mode === 'burst' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="h-[75%] aspect-square rounded-full sd-fx-burst"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0.6) 35%, rgba(255,255,255,0.12) 68%, transparent 100%)',
            }}
          />
        </div>
      )}

      {strobe.mode === 'rim' && (
        <div
          className="absolute inset-0 sd-fx-rim"
          style={{
            boxShadow: 'inset 0 0 0 18px rgba(255,255,255,0.95), inset 0 0 90px 24px rgba(255,255,255,0.75)',
          }}
        />
      )}

      {hasBlinder && (
        <div
          key={`blinder-${blinderPulseId}`}
          className="absolute inset-0 sd-fx-blinder-hit"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,1) 0%, rgba(255,255,255,0.88) 70%, rgba(255,255,255,0.72) 100%)',
          }}
        />
      )}
    </div>
  );
};
