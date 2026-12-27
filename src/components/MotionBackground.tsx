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
    case 'purple-starlight': {
      const glints = [
        { top: '18%', left: '16%', size: 14, delay: '0s', dur: '3.6s' },
        { top: '28%', left: '78%', size: 12, delay: '1.2s', dur: '4.1s' },
        { top: '66%', left: '24%', size: 13, delay: '2.1s', dur: '3.8s' },
        { top: '72%', left: '84%', size: 15, delay: '0.7s', dur: '4.4s' },
        { top: '14%', left: '54%', size: 10, delay: '1.8s', dur: '3.3s' },
        { top: '82%', left: '58%', size: 11, delay: '2.6s', dur: '4.0s' },
        { top: '44%', left: '10%', size: 11, delay: '0.4s', dur: '3.9s' },
        { top: '46%', left: '91%', size: 12, delay: '1.5s', dur: '4.2s' },
      ];
      return (
        <div className="absolute inset-0 overflow-hidden bg-[#0E051E]">
          {/* Deep velvet purple drifting nebula haze */}
          <div
            className={`absolute -inset-[26%] opacity-90 ${animA}`}
            style={{
              background:
                'radial-gradient(48% 44% at 18% 72%, rgba(147, 51, 234, 0.52) 0%, transparent 66%), radial-gradient(46% 42% at 84% 26%, rgba(168, 85, 247, 0.44) 0%, transparent 66%), radial-gradient(50% 42% at 52% 18%, rgba(88, 28, 135, 0.58) 0%, transparent 72%)',
            }}
          />
          <div
            className={`absolute -inset-[22%] opacity-65 ${animB}`}
            style={{
              background:
                'radial-gradient(38% 36% at 80% 78%, rgba(192, 38, 211, 0.36) 0%, transparent 65%), radial-gradient(36% 34% at 22% 24%, rgba(126, 34, 206, 0.42) 0%, transparent 64%)',
            }}
          />

          {/* Star layer 1 — crisp fine white & lavender stars */}
          <div
            className={`absolute inset-0 ${animate ? 'sd-twinkle' : 'opacity-80'}`}
            style={{
              backgroundImage:
                'radial-gradient(1.5px 1.5px at 6% 12%, rgba(255,255,255,0.95), transparent), radial-gradient(1px 1px at 14% 38%, rgba(233,213,255,0.85), transparent), radial-gradient(1.5px 1.5px at 22% 76%, rgba(255,255,255,0.9), transparent), radial-gradient(1px 1px at 31% 19%, rgba(255,255,255,0.8), transparent), radial-gradient(1.5px 1.5px at 38% 58%, rgba(243,232,255,0.75), transparent), radial-gradient(1px 1px at 47% 86%, rgba(255,255,255,0.85), transparent), radial-gradient(1.5px 1.5px at 56% 14%, rgba(255,255,255,0.95), transparent), radial-gradient(1px 1px at 64% 46%, rgba(216,180,254,0.8), transparent), radial-gradient(1.5px 1.5px at 73% 82%, rgba(255,255,255,0.9), transparent), radial-gradient(1px 1px at 81% 31%, rgba(255,255,255,0.85), transparent), radial-gradient(1.5px 1.5px at 89% 64%, rgba(245,208,254,0.9), transparent), radial-gradient(1px 1px at 95% 22%, rgba(255,255,255,0.85), transparent), radial-gradient(1px 1px at 4% 68%, rgba(255,255,255,0.75), transparent), radial-gradient(1px 1px at 19% 52%, rgba(233,213,255,0.8), transparent), radial-gradient(1px 1px at 68% 12%, rgba(255,255,255,0.85), transparent), radial-gradient(1px 1px at 92% 88%, rgba(255,255,255,0.9), transparent)',
            }}
          />

          {/* Star layer 2 — offset faster shimmer */}
          <div
            className={`absolute inset-0 ${animate ? 'sd-twinkle-fast' : 'opacity-65'}`}
            style={{
              backgroundImage:
                'radial-gradient(2px 2px at 11% 24%, rgba(255,255,255,0.95), transparent), radial-gradient(1.5px 1.5px at 27% 88%, rgba(233,213,255,0.9), transparent), radial-gradient(1.5px 1.5px at 34% 34%, rgba(255,255,255,0.85), transparent), radial-gradient(1px 1px at 44% 64%, rgba(245,208,254,0.8), transparent), radial-gradient(1.5px 1.5px at 59% 28%, rgba(255,255,255,0.9), transparent), radial-gradient(2px 2px at 71% 62%, rgba(233,213,255,0.92), transparent), radial-gradient(1.5px 1.5px at 84% 16%, rgba(255,255,255,0.95), transparent), radial-gradient(1.5px 1.5px at 94% 48%, rgba(255,255,255,0.9), transparent), radial-gradient(1px 1px at 8% 82%, rgba(245,208,254,0.85), transparent), radial-gradient(1.5px 1.5px at 52% 94%, rgba(255,255,255,0.88), transparent), radial-gradient(1px 1px at 76% 92%, rgba(216,180,254,0.85), transparent), radial-gradient(1.5px 1.5px at 25% 11%, rgba(255,255,255,0.9), transparent)',
            }}
          />

          {/* Star layer 3 — soft lavender dust & micro-stars */}
          <div
            className={`absolute inset-0 ${animate ? 'sd-twinkle-slow' : 'opacity-55'}`}
            style={{
              backgroundImage:
                'radial-gradient(2.5px 2.5px at 16% 62%, rgba(216,180,254,0.72), transparent), radial-gradient(2px 2px at 41% 14%, rgba(245,208,254,0.7), transparent), radial-gradient(2.5px 2.5px at 62% 78%, rgba(192,132,252,0.75), transparent), radial-gradient(2px 2px at 86% 42%, rgba(233,213,255,0.78), transparent), radial-gradient(2px 2px at 28% 44%, rgba(255,255,255,0.6), transparent), radial-gradient(2px 2px at 74% 26%, rgba(255,255,255,0.65), transparent), radial-gradient(2.5px 2.5px at 9% 46%, rgba(245,208,254,0.65), transparent), radial-gradient(2px 2px at 89% 78%, rgba(216,180,254,0.7), transparent)',
            }}
          />

          {/* Sparkling 4-point starlight glints */}
          {glints.map((g, idx) => (
            <span
              key={idx}
              className={`absolute pointer-events-none ${animate ? 'sd-sparkle-glint' : 'opacity-65'}`}
              style={{
                top: g.top,
                left: g.left,
                width: g.size,
                height: g.size,
                animationDelay: g.delay,
                animationDuration: g.dur,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow-[0_0_6px_rgba(233,213,255,0.95)]">
                <path
                  d="M12 1 L13.6 10.4 L23 12 L13.6 13.6 L12 23 L10.4 13.6 L1 12 L10.4 10.4 Z"
                  fill="#F5F3FF"
                />
              </svg>
            </span>
          ))}

          {/* Gentle dark-purple center vignette for crisp white lyrics */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(58% 52% at 50% 50%, rgba(14, 5, 30, 0.34) 0%, rgba(10, 4, 22, 0.56) 100%)',
            }}
          />
        </div>
      );
    }

    case 'galaxy-prism':
      return (
        <div className="absolute inset-0 overflow-hidden bg-[#05040B]">
          <div
            className={`absolute -inset-[28%] opacity-90 ${animA}`}
            style={{
              background:
                'radial-gradient(42% 38% at 24% 30%, rgba(168, 85, 247, 0.58) 0%, transparent 66%), radial-gradient(44% 40% at 78% 28%, rgba(6, 182, 212, 0.52) 0%, transparent 68%), radial-gradient(46% 42% at 62% 76%, rgba(236, 72, 153, 0.48) 0%, transparent 68%), radial-gradient(38% 36% at 22% 78%, rgba(59, 130, 246, 0.45) 0%, transparent 66%)',
            }}
          />
          <div
            className={`absolute -inset-[24%] opacity-70 ${animB}`}
            style={{
              background:
                'radial-gradient(34% 32% at 48% 52%, rgba(245, 158, 11, 0.24) 0%, transparent 64%), radial-gradient(40% 34% at 82% 70%, rgba(99, 102, 241, 0.46) 0%, transparent 68%), radial-gradient(36% 32% at 38% 20%, rgba(16, 185, 129, 0.30) 0%, transparent 65%)',
            }}
          />
          <div
            className={`absolute inset-0 ${animate ? 'sd-twinkle' : 'opacity-70'}`}
            style={{
              backgroundImage:
                'radial-gradient(1.5px 1.5px at 12% 18%, rgba(255,255,255,0.85), transparent), radial-gradient(1px 1px at 26% 64%, rgba(255,255,255,0.7), transparent), radial-gradient(1.5px 1.5px at 42% 28%, rgba(216,180,254,0.8), transparent), radial-gradient(1px 1px at 58% 72%, rgba(255,255,255,0.75), transparent), radial-gradient(1.5px 1.5px at 74% 22%, rgba(165,243,252,0.85), transparent), radial-gradient(1px 1px at 88% 54%, rgba(255,255,255,0.8), transparent), radial-gradient(1px 1px at 18% 84%, rgba(251,207,232,0.75), transparent), radial-gradient(1.5px 1.5px at 66% 42%, rgba(255,255,255,0.65), transparent), radial-gradient(1px 1px at 34% 48%, rgba(255,255,255,0.55), transparent), radial-gradient(1px 1px at 92% 16%, rgba(255,255,255,0.75), transparent), radial-gradient(1.5px 1.5px at 8% 48%, rgba(196,181,253,0.75), transparent), radial-gradient(1px 1px at 80% 84%, rgba(253,230,138,0.75), transparent)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(62% 56% at 50% 50%, rgba(5, 4, 11, 0.25) 0%, rgba(5, 4, 11, 0.62) 100%)',
            }}
          />
        </div>
      );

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
