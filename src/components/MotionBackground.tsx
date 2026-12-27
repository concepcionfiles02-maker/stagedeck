import React from 'react';

interface MotionBackgroundProps {
  preset: string;
  animate?: boolean;
}

/**
 * Compositor-only GPU procedural motion backgrounds for 60fps looping stage screens.
 */
export const MotionBackground: React.FC<MotionBackgroundProps> = ({ preset, animate = true }) => {
  const animA = animate ? 'sd-motion-a' : '';
  const animB = animate ? 'sd-motion-b' : '';

  switch (preset) {
    case 'aurora-drift':
      return (
        <div className="absolute inset-0 overflow-hidden bg-[#06090F]">
          <div
            className={`absolute -inset-[25%] opacity-75 ${animA}`}
            style={{
              background:
                'radial-gradient(45% 40% at 28% 35%, rgba(20, 118, 126, 0.55) 0%, transparent 70%), radial-gradient(40% 45% at 75% 65%, rgba(16, 62, 108, 0.55) 0%, transparent 72%)',
            }}
          />
          <div
            className={`absolute -inset-[20%] opacity-55 ${animB}`}
            style={{
              background:
                'radial-gradient(35% 35% at 62% 28%, rgba(56, 152, 144, 0.35) 0%, transparent 65%), radial-gradient(50% 45% at 25% 75%, rgba(15, 23, 42, 0.85) 0%, transparent 70%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/45" />
        </div>
      );

    case 'golden-ember':
      return (
        <div className="absolute inset-0 overflow-hidden bg-[#0D0A08]">
          <div
            className={`absolute -inset-[25%] opacity-80 ${animA}`}
            style={{
              background:
                'radial-gradient(50% 42% at 30% 72%, rgba(186, 112, 24, 0.45) 0%, transparent 68%), radial-gradient(38% 38% at 74% 30%, rgba(132, 68, 22, 0.38) 0%, transparent 65%)',
            }}
          />
          <div
            className={`absolute -inset-[20%] opacity-60 ${animB}`}
            style={{
              background:
                'radial-gradient(42% 35% at 52% 55%, rgba(229, 160, 13, 0.18) 0%, transparent 65%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/40" />
        </div>
      );

    case 'deep-ocean':
      return (
        <div className="absolute inset-0 overflow-hidden bg-[#050811]">
          <div
            className={`absolute -inset-[25%] opacity-85 ${animA}`}
            style={{
              background:
                'radial-gradient(55% 45% at 50% 88%, rgba(24, 82, 164, 0.5) 0%, transparent 68%), radial-gradient(42% 40% at 18% 25%, rgba(30, 58, 138, 0.42) 0%, transparent 70%)',
            }}
          />
          <div
            className={`absolute -inset-[20%] opacity-50 ${animB}`}
            style={{
              background:
                'radial-gradient(35% 35% at 80% 35%, rgba(56, 128, 198, 0.28) 0%, transparent 68%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/40" />
        </div>
      );

    case 'velvet-rays':
      return (
        <div className="absolute inset-0 overflow-hidden bg-[#0B0810]">
          <div
            className={`absolute -inset-[25%] opacity-80 ${animA}`}
            style={{
              background:
                'radial-gradient(48% 45% at 22% 28%, rgba(124, 58, 108, 0.42) 0%, transparent 68%), radial-gradient(50% 42% at 78% 72%, rgba(67, 56, 128, 0.48) 0%, transparent 70%)',
            }}
          />
          <div
            className={`absolute -inset-[20%] opacity-45 ${animB}`}
            style={{
              background:
                'linear-gradient(125deg, transparent 25%, rgba(255, 224, 198, 0.08) 48%, transparent 70%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/35" />
        </div>
      );

    case 'midnight-pulse':
    default:
      return (
        <div className="absolute inset-0 overflow-hidden bg-[#090B0F]">
          <div
            className={`absolute -inset-[25%] opacity-75 ${animA}`}
            style={{
              background:
                'radial-gradient(48% 48% at 50% 50%, rgba(51, 65, 85, 0.45) 0%, transparent 70%), radial-gradient(35% 35% at 15% 80%, rgba(30, 41, 59, 0.6) 0%, transparent 68%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/50" />
        </div>
      );
  }
};
