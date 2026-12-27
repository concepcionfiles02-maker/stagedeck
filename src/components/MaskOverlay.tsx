import React, { useId } from 'react';
import type { OutputMask } from '../types';

interface MaskOverlayProps {
  mask: OutputMask;
  className?: string;
}

const W = 1920;
const H = 1080;

function renderMaskShape(mask: OutputMask, fill: string) {
  const cx = (mask.x / 100) * W;
  const cy = (mask.y / 100) * H;
  const mw = (mask.width / 100) * W;
  const mh = (mask.height / 100) * H;
  const left = cx - mw / 2;
  const top = cy - mh / 2;

  switch (mask.shape) {
    case 'ellipse':
      return <ellipse cx={cx} cy={cy} rx={Math.max(10, mw / 2)} ry={Math.max(10, mh / 2)} fill={fill} />;

    case 'arch': {
      const r = Math.min(mw / 2, mh * 0.65);
      const bottom = top + mh;
      const springY = top + r;
      const d = `M ${left} ${bottom} L ${left} ${springY} A ${mw / 2} ${r} 0 0 1 ${left + mw} ${springY} L ${left + mw} ${bottom} Z`;
      return <path d={d} fill={fill} />;
    }

    case 'diamond': {
      const pts = `${cx},${top} ${left + mw},${cy} ${cx},${top + mh} ${left},${cy}`;
      return <polygon points={pts} fill={fill} />;
    }

    case 'hexagon': {
      const inset = mw * 0.22;
      const pts = `${left + inset},${top} ${left + mw - inset},${top} ${left + mw},${cy} ${left + mw - inset},${top + mh} ${left + inset},${top + mh} ${left},${cy}`;
      return <polygon points={pts} fill={fill} />;
    }

    case 'pillars': {
      const count = Math.max(2, Math.min(5, mask.pillarCount || 3));
      const gapPx = ((mask.pillarGap ?? 5) / 100) * W;
      const totalGap = gapPx * (count - 1);
      const eachW = Math.max(16, (mw - totalGap) / count);
      const rx = Math.max(0, mask.borderRadius);
      return (
        <g>
          {Array.from({ length: count }).map((_, i) => (
            <rect
              key={i}
              x={left + i * (eachW + gapPx)}
              y={top}
              width={eachW}
              height={mh}
              rx={rx}
              ry={rx}
              fill={fill}
            />
          ))}
        </g>
      );
    }

    case 'polygon': {
      const pts = (mask.points || [])
        .map((p) => `${(p.x / 100) * W},${(p.y / 100) * H}`)
        .join(' ');
      return <polygon points={pts} fill={fill} />;
    }

    case 'rect':
    default: {
      const rx = Math.max(0, mask.borderRadius);
      return <rect x={left} y={top} width={mw} height={mh} rx={rx} ry={rx} fill={fill} />;
    }
  }
}

/**
 * Renders a real SVG mask overlay in 1920x1080 virtual coordinates so masks
 * scale identically from thumbnails to 4K audience projectors.
 */
export const MaskOverlay: React.FC<MaskOverlayProps> = ({ mask, className = '' }) => {
  const reactId = useId().replace(/:/g, '');
  const maskId = `sd-mask-${reactId}`;
  const blurId = `sd-blur-${reactId}`;
  const hasBlur = mask.feather > 0;

  // In SVG masks: white = opaque overlay (masked out), black = transparent hole (visible output)
  const bgFill = mask.invert ? '#000000' : '#FFFFFF';
  const shapeFill = mask.invert ? '#FFFFFF' : '#000000';

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      <defs>
        {hasBlur && (
          <filter id={blurId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation={mask.feather} />
          </filter>
        )}
        <mask id={maskId}>
          <rect x={0} y={0} width={W} height={H} fill={bgFill} />
          <g filter={hasBlur ? `url(#${blurId})` : undefined}>
            {renderMaskShape(mask, shapeFill)}
          </g>
        </mask>
      </defs>
      <rect
        x={0}
        y={0}
        width={W}
        height={H}
        fill={mask.color || '#000000'}
        fillOpacity={mask.opacity}
        mask={`url(#${maskId})`}
      />
    </svg>
  );
};
