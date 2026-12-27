import type { LiveOutputState, StudioSnapshot } from '../types';

export const LIVE_STORAGE_KEY = 'stagedeck_live_state_v1';
export const STUDIO_STORAGE_KEY = 'stagedeck_studio_v1';
const CHANNEL_NAME = 'stagedeck_sync_channel_v1';

let sharedChannel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  if (!sharedChannel) {
    sharedChannel = new BroadcastChannel(CHANNEL_NAME);
  }
  return sharedChannel;
}

export function publishLiveState(state: LiveOutputState): void {
  try {
    localStorage.setItem(LIVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // quota or private browsing
  }
  try {
    getChannel()?.postMessage({ type: 'LIVE_STATE', payload: state });
  } catch {
    // channel closed
  }
}

export function readLiveState(): LiveOutputState | null {
  try {
    const raw = localStorage.getItem(LIVE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LiveOutputState) : null;
  } catch {
    return null;
  }
}

export function subscribeLiveState(onUpdate: (state: LiveOutputState) => void): () => void {
  const ch = getChannel();
  const handleMessage = (event: MessageEvent) => {
    if (event.data?.type === 'LIVE_STATE' && event.data.payload) {
      onUpdate(event.data.payload as LiveOutputState);
    }
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key === LIVE_STORAGE_KEY && event.newValue) {
      try {
        onUpdate(JSON.parse(event.newValue) as LiveOutputState);
      } catch {
        // ignore malformed json
      }
    }
  };

  ch?.addEventListener('message', handleMessage);
  window.addEventListener('storage', handleStorage);
  return () => {
    ch?.removeEventListener('message', handleMessage);
    window.removeEventListener('storage', handleStorage);
  };
}

export function requestLiveSync(): void {
  try {
    getChannel()?.postMessage({ type: 'REQUEST_SYNC' });
  } catch {
    // ignore
  }
}

export function subscribeSyncRequests(onRequest: () => void): () => void {
  const ch = getChannel();
  const handler = (event: MessageEvent) => {
    if (event.data?.type === 'REQUEST_SYNC') onRequest();
  };
  ch?.addEventListener('message', handler);
  return () => ch?.removeEventListener('message', handler);
}

export function saveStudioSnapshot(snapshot: StudioSnapshot): void {
  try {
    localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore quota errors
  }
}

export function loadStudioSnapshot(): StudioSnapshot | null {
  try {
    const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StudioSnapshot) : null;
  } catch {
    return null;
  }
}

export function getViewUrl(view: 'output' | 'stage'): string {
  if (typeof window === 'undefined') return `?view=${view}`;
  const url = new URL(window.location.href);
  url.search = `?view=${view}`;
  url.hash = '';
  return url.toString();
}

export type OutputTabCommand = 'CLOSE_OUTPUT' | 'OPEN_OUTPUT';
const OUTPUT_CMD_KEY = 'stagedeck_output_cmd_v1';
const OUTPUT_ALIVE_KEY = 'stagedeck_output_alive_v1';

export function publishOutputCommand(cmd: OutputTabCommand): void {
  const payload = { cmd, ts: Date.now() };
  try {
    localStorage.setItem(OUTPUT_CMD_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
  try {
    getChannel()?.postMessage({ type: 'OUTPUT_CMD', payload });
  } catch {
    // ignore channel errors
  }
}

export function subscribeOutputCommand(onCmd: (cmd: OutputTabCommand) => void): () => void {
  const ch = getChannel();
  const handleMessage = (event: MessageEvent) => {
    if (event.data?.type === 'OUTPUT_CMD' && event.data.payload?.cmd) {
      onCmd(event.data.payload.cmd as OutputTabCommand);
    }
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key === OUTPUT_CMD_KEY && event.newValue) {
      try {
        const parsed = JSON.parse(event.newValue) as { cmd?: OutputTabCommand };
        if (parsed.cmd) onCmd(parsed.cmd);
      } catch {
        // ignore malformed
      }
    }
  };
  ch?.addEventListener('message', handleMessage);
  window.addEventListener('storage', handleStorage);
  return () => {
    ch?.removeEventListener('message', handleMessage);
    window.removeEventListener('storage', handleStorage);
  };
}

export function announceOutputAlive(alive: boolean): void {
  const payload = { alive, ts: Date.now() };
  try {
    if (alive) {
      localStorage.setItem(OUTPUT_ALIVE_KEY, JSON.stringify(payload));
    } else {
      localStorage.removeItem(OUTPUT_ALIVE_KEY);
    }
  } catch {
    // ignore
  }
  try {
    getChannel()?.postMessage({ type: 'OUTPUT_ALIVE', payload });
  } catch {
    // ignore
  }
}

export function subscribeOutputAlive(onAlive: (alive: boolean, ts: number) => void): () => void {
  const ch = getChannel();
  const handleMessage = (event: MessageEvent) => {
    if (event.data?.type === 'OUTPUT_ALIVE' && event.data.payload) {
      const { alive, ts } = event.data.payload as { alive: boolean; ts: number };
      onAlive(Boolean(alive), typeof ts === 'number' ? ts : Date.now());
    }
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key === OUTPUT_ALIVE_KEY) {
      if (!event.newValue) {
        onAlive(false, 0);
      } else {
        try {
          const parsed = JSON.parse(event.newValue) as { alive: boolean; ts: number };
          onAlive(Boolean(parsed.alive), parsed.ts || Date.now());
        } catch {
          // ignore
        }
      }
    }
  };
  ch?.addEventListener('message', handleMessage);
  window.addEventListener('storage', handleStorage);
  return () => {
    ch?.removeEventListener('message', handleMessage);
    window.removeEventListener('storage', handleStorage);
  };
}

export function pingOutputStatus(): void {
  try {
    getChannel()?.postMessage({ type: 'PING_OUTPUT' });
  } catch {
    // ignore
  }
}

export function subscribeOutputPing(onPing: () => void): () => void {
  const ch = getChannel();
  const handler = (event: MessageEvent) => {
    if (event.data?.type === 'PING_OUTPUT') onPing();
  };
  ch?.addEventListener('message', handler);
  return () => ch?.removeEventListener('message', handler);
}
