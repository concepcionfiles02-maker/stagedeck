import React, { useEffect, useRef, useState } from 'react';
import type {
  BackgroundKind,
  OutputMask,
  OverlayPreset,
  SlideStyle,
  StrobeConfig,
  StudioTimer,
  TransitionEasing,
  TransitionType,
} from '../types';
import { formatClock, getTimerDisplaySeconds } from '../utils/lyrics';
import { resolveMediaSrc } from '../utils/mediaDb';
import { EASING_CSS, getExitTransitionClass, getTransitionClass } from '../utils/transitions';
import { MaskOverlay } from './MaskOverlay';
import { MotionBackground } from './MotionBackground';
import { StrobeOverlay } from './StrobeOverlay';

interface SlideCanvasProps {
  text: string;
  translation?: string;
  showTranslation?: boolean;
  subtext?: string;
  background?: {
    kind: BackgroundKind;
    value: string;
  };
  style: SlideStyle;
  transition?: TransitionType;
  transitionDurationMs?: number;
  transitionEasing?: TransitionEasing;
  transitionKey?: string;
  activeMask?: OutputMask | null;
  maskEnabled?: boolean;
  strobe?: StrobeConfig;
  blinderPulseId?: number;
  blackout?: boolean;
  clearText?: boolean;
  clearMedia?: boolean;
  logoVisible?: boolean;
  logoText?: string;
  logoSubtext?: string;
  overlay?: OverlayPreset | null;
  timer?: StudioTimer | null;
  safeAreaVisible?: boolean;
  animateMotion?: boolean;
  isThumbnail?: boolean;
  className?: string;
}

interface SnapshotSlide {
  key: string;
  text: string;
  translation?: string;
  showTranslation?: boolean;
  subtext?: string;
  style: SlideStyle;
  visible: boolean;
}

interface SnapshotBg {
  key: string;
  kind: BackgroundKind;
  value: string;
  src: string;
  isLowerThird?: boolean;
  scrimOpacity: number;
}

const FONT_MAP = {
  display: '"Plus Jakarta Sans", system-ui, sans-serif',
  sans: '"DM Sans", system-ui, sans-serif',
  serif: '"Fraunces", Georgia, serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
};

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  text,
  translation,
  showTranslation = true,
  subtext,
  background,
  style,
  transition = 'fade',
  transitionDurationMs = 680,
  transitionEasing = 'smooth',
  transitionKey,
  activeMask = null,
  maskEnabled = false,
  strobe,
  blinderPulseId = 0,
  blackout = false,
  clearText = false,
  clearMedia = false,
  logoVisible = false,
  logoText = 'GRACE HOUSE',
  logoSubtext = 'Sanctuary Media',
  overlay = null,
  timer = null,
  safeAreaVisible = false,
  animateMotion = true,
  isThumbnail = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.2);
  const [resolvedSrc, setResolvedSrc] = useState<string>('');
  const [imgError, setImgError] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Dual-layer outgoing + incoming slide cross-dissolve state
  const currentKey = transitionKey || `${text}::${subtext || ''}`;
  const slideVisible = !clearText && !logoVisible && Boolean(text.trim() || subtext?.trim());
  const prevSlideRef = useRef<SnapshotSlide | null>(null);
  const [exitingSlide, setExitingSlide] = useState<SnapshotSlide | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  // Dual-layer outgoing + incoming background crossfade state
  const bgKey = background ? `${background.kind}:${background.value}` : 'none';
  const prevBgRef = useRef<SnapshotBg | null>(null);
  const [exitingBg, setExitingBg] = useState<SnapshotBg | null>(null);
  const bgExitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / 1920);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    setImgError(false);
    if (!background || (background.kind !== 'image' && background.kind !== 'video')) {
      setResolvedSrc('');
      return;
    }
    if (background.value.startsWith('idb://')) {
      resolveMediaSrc(background.value).then((url) => {
        if (active) setResolvedSrc(url);
      });
    } else {
      setResolvedSrc(background.value);
    }
    return () => {
      active = false;
    };
  }, [background?.kind, background?.value]);

  // Trigger silky dual-layer cross-dissolve when slide content changes
  useEffect(() => {
    if (isThumbnail) return;
    const prev = prevSlideRef.current;
    if (prev && prev.key !== currentKey && transition !== 'cut') {
      if (prev.visible) {
        setExitingSlide(prev);
        if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = window.setTimeout(() => {
          setExitingSlide(null);
        }, transitionDurationMs + 120);
      } else {
        setExitingSlide(null);
      }
    } else if (transition === 'cut') {
      setExitingSlide(null);
    }
    prevSlideRef.current = {
      key: currentKey,
      text,
      translation,
      showTranslation,
      subtext,
      style,
      visible: slideVisible,
    };
  }, [currentKey, text, translation, showTranslation, subtext, style, slideVisible, transition, transitionDurationMs, isThumbnail]);

  // Trigger silky dual-layer background crossfade when background changes
  useEffect(() => {
    if (isThumbnail || !background) return;
    const prev = prevBgRef.current;
    if (prev && prev.key !== bgKey && transition !== 'cut') {
      setExitingBg(prev);
      if (bgExitTimerRef.current) window.clearTimeout(bgExitTimerRef.current);
      bgExitTimerRef.current = window.setTimeout(() => {
        setExitingBg(null);
      }, Math.max(transitionDurationMs, 520) + 120);
    } else if (transition === 'cut') {
      setExitingBg(null);
    }
    prevBgRef.current = {
      key: bgKey,
      kind: background.kind,
      value: background.value,
      src: resolvedSrc,
      isLowerThird: style.isLowerThird,
      scrimOpacity: style.scrimOpacity,
    };
  }, [bgKey, background?.kind, background?.value, resolvedSrc, style.isLowerThird, style.scrimOpacity, transition, transitionDurationMs, isThumbnail]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      if (bgExitTimerRef.current) window.clearTimeout(bgExitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!timer || !timer.running || !timer.showOnOutput) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [timer?.id, timer?.running, timer?.showOnOutput]);

  const enterClass = isThumbnail ? '' : getTransitionClass(transition);
  const exitClass = isThumbnail ? '' : getExitTransitionClass(transition);

  const logoSizePx = Math.max(10, 88 * scale);
  const logoSubPx = Math.max(6, 26 * scale);

  const showBg = !clearMedia && background;
  const applyMask = maskEnabled && activeMask;

  const renderSlideLayer = (
    snap: { text: string; translation?: string; showTranslation?: boolean; subtext?: string; style: SlideStyle },
    extraClass: string,
    keyProp?: string
  ) => {
    const s = snap.style;
    const vAlignClass =
      s.verticalAlign === 'top'
        ? 'justify-start'
        : s.verticalAlign === 'bottom'
        ? 'justify-end'
        : 'justify-center';
    const hAlignClass =
      s.textAlign === 'left'
        ? 'items-start text-left'
        : s.textAlign === 'right'
        ? 'items-end text-right'
        : 'items-center text-center';
    const fontSizePx = Math.max(8, s.fontSize * scale);
    const subFontSizePx = Math.max(6.5, s.fontSize * 0.42 * scale);

    return (
      <div
        key={keyProp}
        className={`absolute inset-0 flex flex-col sd-gpu-layer ${vAlignClass} ${hAlignClass} ${extraClass}`}
        style={{
          paddingLeft: `${s.paddingX}%`,
          paddingRight: `${s.paddingX}%`,
          paddingTop: `${s.paddingY}%`,
          paddingBottom: `${s.paddingY}%`,
        }}
      >
        <div
          className={
            s.isLowerThird
              ? 'w-full rounded-sm bg-black/55 backdrop-blur-sm border border-white/10'
              : 'max-w-full'
          }
          style={
            s.isLowerThird
              ? {
                  padding: `${18 * scale}px ${42 * scale}px`,
                }
              : undefined
          }
        >
          {snap.text.trim() && (
            <div
              className="whitespace-pre-line break-words"
              style={{
                fontFamily: FONT_MAP[s.fontFamily],
                fontSize: `${fontSizePx}px`,
                fontWeight: s.fontWeight,
                color: s.color,
                lineHeight: s.lineHeight,
                letterSpacing: `${s.letterSpacing}em`,
                textShadow: s.textShadow
                  ? `0 ${Math.max(1, 5 * scale)}px ${Math.max(4, 24 * scale)}px rgba(0,0,0,0.75)`
                  : 'none',
                WebkitTextStroke: s.textOutline
                  ? `${Math.max(0.4, 2.2 * scale)}px rgba(0,0,0,0.72)`
                  : undefined,
                paintOrder: s.textOutline ? 'stroke fill' : undefined,
                textWrap: 'balance',
              }}
            >
              {snap.text}
            </div>
          )}
          {snap.showTranslation !== false && snap.translation?.trim() && (
            <div
              className="whitespace-pre-line italic opacity-85"
              style={{
                marginTop: `${Math.max(2, 18 * scale)}px`,
                fontFamily: FONT_MAP.sans,
                fontSize: `${Math.max(6.5, s.fontSize * 0.56 * scale)}px`,
                fontWeight: 500,
                color: '#F3E8CE',
                lineHeight: 1.3,
                textShadow: s.textShadow
                  ? `0 ${Math.max(1, 4 * scale)}px ${Math.max(3, 18 * scale)}px rgba(0,0,0,0.8)`
                  : 'none',
              }}
            >
              {snap.translation}
            </div>
          )}
          {snap.subtext?.trim() && (
            <div
              className="whitespace-pre-line opacity-90"
              style={{
                marginTop: `${Math.max(3, 24 * scale)}px`,
                fontFamily: FONT_MAP[s.fontFamily === 'serif' ? 'sans' : s.fontFamily],
                fontSize: `${subFontSizePx}px`,
                fontWeight: 500,
                color: '#E6E9EF',
                lineHeight: 1.35,
                letterSpacing: '0.015em',
                textShadow: s.textShadow
                  ? `0 ${Math.max(1, 3 * scale)}px ${Math.max(2, 14 * scale)}px rgba(0,0,0,0.75)`
                  : 'none',
              }}
            >
              {snap.subtext}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderBgVisual = (
    kind: BackgroundKind,
    value: string,
    src: string,
    isLT: boolean | undefined,
    scrimOpacity: number
  ) => (
    <>
      {kind === 'motion' && <MotionBackground preset={value} animate={animateMotion} />}
      {kind === 'solid' && <div className="absolute inset-0" style={{ backgroundColor: value }} />}
      {kind === 'image' && src && (
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      )}
      {kind === 'image' && !src && <MotionBackground preset="midnight-pulse" animate={false} />}
      {kind === 'video' && src && (
        <video src={src} autoPlay loop muted playsInline className="h-full w-full object-cover" />
      )}
      {!isLT && (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at center, rgba(0,0,0,${scrimOpacity}) 0%, rgba(0,0,0,${Math.min(
              0.85,
              scrimOpacity + 0.22
            )}) 100%)`,
          }}
        />
      )}
      {isLT && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      )}
    </>
  );

  return (
    <div
      ref={containerRef}
      className={`relative aspect-video w-full overflow-hidden bg-black select-none ${className}`}
      style={
        {
          '--sd-dur': `${transitionDurationMs}ms`,
          '--sd-ease': EASING_CSS[transitionEasing],
        } as React.CSSProperties
      }
    >
      {/* Outgoing Background Layer (prevents flash during song/image changes) */}
      {!isThumbnail && !clearMedia && exitingBg && (
        <div className="absolute inset-0 sd-gpu-layer">
          {renderBgVisual(
            exitingBg.kind,
            exitingBg.value,
            exitingBg.src,
            exitingBg.isLowerThird,
            exitingBg.scrimOpacity
          )}
        </div>
      )}

      {/* Incoming Background Media Layer */}
      {showBg && (
        <div
          key={!isThumbnail ? `bg-${bgKey}` : undefined}
          className={`absolute inset-0 sd-gpu-layer ${
            !isThumbnail && exitingBg && transition !== 'cut' ? 'sd-trans-fade' : ''
          }`}
        >
          {renderBgVisual(
            background.kind,
            background.value,
            imgError ? '' : resolvedSrc,
            style.isLowerThird,
            style.scrimOpacity
          )}
        </div>
      )}

      {/* Concert White Strobe FX — Media Layer Only */}
      {!isThumbnail && strobe && strobe.target === 'media' && (
        <StrobeOverlay strobe={strobe} blinderPulseId={blinderPulseId} animate={animateMotion} />
      )}

      {/* Mask applied to Media Only layer */}
      {applyMask && activeMask.target === 'media' && <MaskOverlay mask={activeMask} />}

      {/* Outgoing Slide Layer (simultaneous silky cross-dissolve) */}
      {!isThumbnail && exitingSlide && !logoVisible && (
        renderSlideLayer(exitingSlide, exitClass, `exit-${exitingSlide.key}`)
      )}

      {/* Incoming Slide Content Layer */}
      {slideVisible &&
        renderSlideLayer({ text, translation, showTranslation, subtext, style }, enterClass, `enter-${currentKey}`)}

      {/* Logo Layer */}
      <div
        className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/45 transition-opacity sd-gpu-layer ${
          logoVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          transitionDuration: `${transitionDurationMs}ms`,
          transitionTimingFunction: EASING_CSS[transitionEasing],
        }}
      >
        <div
          className="font-bold tracking-[0.22em] text-white"
          style={{
            fontFamily: FONT_MAP.display,
            fontSize: `${logoSizePx}px`,
            textShadow: `0 ${4 * scale}px ${28 * scale}px rgba(0,0,0,0.7)`,
          }}
        >
          {logoText}
        </div>
        {logoSubtext && (
          <div
            className="tracking-[0.28em] text-[#E5A00D] opacity-90"
            style={{
              marginTop: `${16 * scale}px`,
              fontFamily: FONT_MAP.sans,
              fontSize: `${logoSubPx}px`,
              fontWeight: 500,
            }}
          >
            {logoSubtext}
          </div>
        )}
      </div>

      {/* Active Timer Overlay */}
      {!blackout && timer && timer.showOnOutput && !isThumbnail && (
        <div
          className="absolute right-[4%] top-[5%] rounded bg-black/65 border border-white/15 backdrop-blur-sm tabular-nums text-white sd-trans-fade"
          style={{
            padding: `${12 * scale}px ${26 * scale}px`,
            fontFamily: FONT_MAP.mono,
            fontSize: `${Math.max(10, 52 * scale)}px`,
            fontWeight: 600,
          }}
        >
          {formatClock(getTimerDisplaySeconds(timer, nowMs))}
        </div>
      )}

      {/* Overlays / Lower Third / Alert Layer */}
      {!blackout && overlay && (
        <div
          className={`absolute left-[5%] right-[5%] sd-trans-push sd-gpu-layer ${
            overlay.kind === 'alert' ? 'top-[5%]' : 'bottom-[6%]'
          }`}
        >
          {overlay.kind === 'lower-third' && (
            <div
              className="inline-flex flex-col bg-[#0B0D11]/90 backdrop-blur-md border border-white/15 shadow-2xl"
              style={{
                padding: `${Math.max(4, 22 * scale)}px ${Math.max(8, 38 * scale)}px`,
                borderRadius: `${Math.max(2, 8 * scale)}px`,
              }}
            >
              <div className="flex items-center" style={{ gap: `${Math.max(4, 14 * scale)}px` }}>
                <span
                  className="inline-block shrink-0"
                  style={{
                    width: `${Math.max(2, 8 * scale)}px`,
                    height: `${Math.max(8, 34 * scale)}px`,
                    backgroundColor: overlay.accentColor,
                  }}
                />
                <span
                  className="font-bold text-white whitespace-nowrap"
                  style={{
                    fontFamily: FONT_MAP.display,
                    fontSize: `${Math.max(7, 42 * scale)}px`,
                    lineHeight: 1.15,
                  }}
                >
                  {overlay.title}
                </span>
              </div>
              {overlay.subtitle && (
                <div
                  className="text-neutral-300 whitespace-nowrap"
                  style={{
                    marginTop: `${Math.max(2, 6 * scale)}px`,
                    paddingLeft: `${Math.max(6, 22 * scale)}px`,
                    fontSize: `${Math.max(5.5, 25 * scale)}px`,
                  }}
                >
                  {overlay.subtitle}
                </div>
              )}
            </div>
          )}
          {overlay.kind === 'banner' && (
            <div
              className="w-full bg-[#0B0D11]/88 backdrop-blur-md border border-white/15 text-center text-white font-medium"
              style={{
                padding: `${Math.max(4, 20 * scale)}px ${Math.max(8, 36 * scale)}px`,
                borderRadius: `${Math.max(2, 8 * scale)}px`,
                fontSize: `${Math.max(6, 32 * scale)}px`,
              }}
            >
              {overlay.title}
            </div>
          )}
          {overlay.kind === 'alert' && (
            <div
              className="w-full bg-[#7F1D1D]/95 backdrop-blur-md border border-[#E5484D]/60 text-center text-white font-semibold"
              style={{
                padding: `${Math.max(4, 18 * scale)}px ${Math.max(8, 36 * scale)}px`,
                borderRadius: `${Math.max(2, 8 * scale)}px`,
                fontSize: `${Math.max(6, 30 * scale)}px`,
              }}
            >
              {overlay.title}
            </div>
          )}
        </div>
      )}

      {/* Concert White Strobe FX — Full Output Layer */}
      {!isThumbnail && strobe && strobe.target === 'all' && (
        <StrobeOverlay strobe={strobe} blinderPulseId={blinderPulseId} animate={animateMotion} />
      )}

      {/* Mask applied to All Output layers */}
      {applyMask && activeMask.target === 'all' && <MaskOverlay mask={activeMask} />}

      {/* Broadcast Safe-Area Guides */}
      {safeAreaVisible && !isThumbnail && (
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-[5%] border border-dashed border-white/25" />
          <div className="absolute inset-[10%] border border-dashed border-[#E5A00D]/35" />
        </div>
      )}

      {/* Smooth Blackout Curtain (always mounted so both fade-in & fade-out are silky) */}
      <div
        className={`pointer-events-none absolute inset-0 bg-black transition-opacity sd-gpu-layer ${
          blackout ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          transitionDuration: `${Math.max(260, transitionDurationMs)}ms`,
          transitionTimingFunction: EASING_CSS[transitionEasing],
        }}
      />
    </div>
  );
};
