import { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        onClick={install}
        title="Install StageDeck for offline use"
        className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.12] text-xs font-medium text-neutral-200 transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5 text-[#E5A00D]" />
        Install Offline
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.12] text-xs font-medium text-neutral-200 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5 text-[#E5A00D]" />
          Install App
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-lg bg-[#141820] border border-white/[0.12] p-5 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-sm font-semibold text-white">
                  Install StageDeck Offline
                </h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 text-neutral-400 hover:text-white"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-neutral-300">
                1. Tap the <strong className="text-white">Share</strong> button in Safari.
                <br />
                2. Scroll down and choose <strong className="text-white">Add to Home Screen</strong>.
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full h-8 rounded-md bg-[#E5A00D] hover:bg-[#F0AF24] text-[#0B0D11] text-xs font-semibold transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md bg-[#171B23] border border-[#E5A00D]/50 px-3 py-1.5 text-xs font-medium text-[#F6C453] shadow-lg">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Offline Mode — Local data &amp; cache active</span>
    </div>
  );
}
