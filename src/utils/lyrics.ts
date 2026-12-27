import type { SlideGroup, SlideItem, StudioTimer } from '../types';

export const GROUP_COLORS: Record<SlideGroup, string> = {
  Intro: '#94A3B8',
  Verse: '#60A5FA',
  'Pre-Chorus': '#38BDF8',
  Chorus: '#E5A00D',
  Bridge: '#C084FC',
  Tag: '#F472B6',
  Outro: '#94A3B8',
  Scripture: '#34D399',
  Point: '#FBBF24',
  Blank: '#64748B',
};

function detectGroup(header: string): SlideGroup {
  const h = header.toLowerCase();
  if (h.includes('pre-chorus') || h.includes('prechorus')) return 'Pre-Chorus';
  if (h.includes('chorus') || h.includes('refrain')) return 'Chorus';
  if (h.includes('bridge')) return 'Bridge';
  if (h.includes('tag') || h.includes('coda')) return 'Tag';
  if (h.includes('intro')) return 'Intro';
  if (h.includes('outro') || h.includes('ending')) return 'Outro';
  if (h.includes('scripture') || h.includes('verse ')) return 'Verse';
  if (h.includes('point') || h.includes('slide')) return 'Point';
  if (h.includes('blank')) return 'Blank';
  return 'Verse';
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Parses pasted lyrics with optional [Verse 1] / [Chorus] section headings
 * and splits sections cleanly into projection-ready slides of `linesPerSlide`.
 */
export function parseLyricsToSlides(rawText: string, linesPerSlide = 2): SlideItem[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const blocks = normalized.split(/\n{2,}/);
  const slides: SlideItem[] = [];
  let currentGroup: SlideGroup = 'Verse';
  let currentLabel = 'Verse 1';
  let verseCounter = 0;

  for (const rawBlock of blocks) {
    const lines = rawBlock
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;

    // Detect section header on first line like [Chorus], (Verse 1), or "Chorus:"
    const first = lines[0];
    const headerMatch =
      first.match(/^\[([^\]]+)\]$/) ||
      first.match(/^\(([^)]+)\)$/) ||
      (lines.length > 1 ? first.match(/^(verse|chorus|pre-?chorus|bridge|tag|intro|outro)[^:]*:$/i) : null);

    let contentLines = lines;
    if (headerMatch) {
      const cleanLabel = headerMatch[1].replace(/:$/, '').trim();
      currentGroup = detectGroup(cleanLabel);
      currentLabel = cleanLabel;
      contentLines = lines.slice(1);
    } else if (slides.length === 0 && !currentLabel) {
      verseCounter += 1;
      currentLabel = `Verse ${verseCounter}`;
    }

    if (contentLines.length === 0) continue;

    const chunkSize = Math.max(1, linesPerSlide);
    const totalChunks = Math.ceil(contentLines.length / chunkSize);
    for (let i = 0; i < contentLines.length; i += chunkSize) {
      const chunk = contentLines.slice(i, i + chunkSize).join('\n');
      const suffix = totalChunks > 1 ? ` ${String.fromCharCode(97 + Math.floor(i / chunkSize))}` : '';
      slides.push({
        id: uid('sl'),
        group: currentGroup,
        label: `${currentLabel}${suffix}`,
        text: chunk,
      });
    }
  }

  return slides;
}

export function getTimerDisplaySeconds(timer: StudioTimer, nowMs = Date.now()): number {
  const runningDelta = timer.running && timer.startedAt ? Math.max(0, (nowMs - timer.startedAt) / 1000) : 0;
  const elapsed = timer.elapsedBeforePauseSec + runningDelta;
  if (timer.mode === 'countup') {
    return Math.floor(elapsed);
  }
  return Math.max(0, Math.ceil(timer.durationSec - elapsed));
}

export function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
