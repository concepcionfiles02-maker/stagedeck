// ChordPro parser & chromatic transposer for Stage Confidence Monitor

const SHARP_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_TO_SHARP: Record<string, string> = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
};

function transposeNote(note: string, semitones: number): string {
  if (!semitones) return note;
  const normalized = FLAT_TO_SHARP[note] || note;
  const idx = SHARP_NOTES.indexOf(normalized);
  if (idx === -1) return note;
  const nextIdx = (idx + semitones + 120) % 12;
  return SHARP_NOTES[nextIdx];
}

export function transposeChordToken(chord: string, semitones: number): string {
  if (!semitones) return chord;
  return chord.replace(/^([A-G][#b]?)(.*?)(\/([A-G][#b]?))?$/, (_, root, suffix, _slash, bass) => {
    const newRoot = transposeNote(root, semitones);
    const newBass = bass ? `/${transposeNote(bass, semitones)}` : '';
    return `${newRoot}${suffix || ''}${newBass}`;
  });
}

export function transposeKeyName(key: string | undefined, semitones: number): string {
  if (!key) return '';
  return transposeChordToken(key.trim(), semitones);
}

export interface ChordSegment {
  chord: string;
  lyric: string;
}

/**
 * Parses a ChordPro line like "[G]When the [D/F#]quiet breaks the [Em]night"
 * into aligned chord+lyric segments for the Stage Confidence Monitor.
 */
export function parseChordProLine(line: string, transpose = 0): ChordSegment[] {
  const regex = /\[([^\]]+)\]/g;
  const segments: ChordSegment[] = [];
  let lastIndex = 0;
  let pendingChord = '';
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    const textBefore = line.slice(lastIndex, match.index);
    if (textBefore || pendingChord) {
      segments.push({
        chord: pendingChord,
        lyric: textBefore,
      });
    }
    pendingChord = transposeChordToken(match[1].trim(), transpose);
    lastIndex = regex.lastIndex;
  }

  const tail = line.slice(lastIndex);
  if (tail || pendingChord) {
    segments.push({
      chord: pendingChord,
      lyric: tail,
    });
  }

  return segments.length > 0 ? segments : [{ chord: '', lyric: line }];
}
