import { CaptionLine, Scene } from '../types';

export function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function msToSrtTime(ms: number): string {
  const clamped = Math.max(0, Math.round(ms));
  const hours = Math.floor(clamped / 3600000);
  const minutes = Math.floor((clamped % 3600000) / 60000);
  const seconds = Math.floor((clamped % 60000) / 1000);
  const millis = clamped % 1000;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')},${String(millis).padStart(3, '0')}`;
}

export function srtTimeToMs(value: string): number | null {
  const trimmed = value.trim();
  const match = trimmed.match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  const s = Number(match[3]);
  const ms = Number(match[4]);
  if (m > 59 || s > 59 || ms > 999) return null;
  return h * 3600000 + m * 60000 + s * 1000 + ms;
}

export function computeSceneSignature(scenes: Scene[]): string {
  const sorted = [...scenes].sort((a, b) => a.order - b.order);
  return sorted
    .map((s) => `${s.id}:${s.durationSec}:${s.voiceover.trim()}`)
    .join('|');
}

function splitTextIntoChunks(text: string, maxWords: number): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const limit = Math.max(2, Math.min(12, Math.floor(maxWords) || 6));

  // First split at sentence/clause punctuation while keeping punctuation attached.
  const phrases = clean
    .split(/(?<=[.!?,;:])\s+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const phrase of phrases) {
    const words = phrase.split(' ').filter(Boolean);
    if (words.length <= limit) {
      chunks.push(phrase);
    } else {
      for (let i = 0; i < words.length; i += limit) {
        chunks.push(words.slice(i, i + limit).join(' '));
      }
    }
  }
  return chunks;
}

export function generateCaptionsForScenes(
  scenes: Scene[],
  maxWordsPerLine: number
): CaptionLine[] {
  const sorted = [...scenes].sort((a, b) => a.order - b.order);
  const lines: CaptionLine[] = [];
  let cursorMs = 0;

  for (const scene of sorted) {
    const sceneDurationMs = Math.max(1000, Math.round(scene.durationSec * 1000));
    const sceneEndMs = cursorMs + sceneDurationMs;
    const chunks = splitTextIntoChunks(scene.voiceover, maxWordsPerLine);

    if (chunks.length > 0) {
      const weights = chunks.map((c) => Math.max(1, c.replace(/\s+/g, '').length));
      const totalWeight = weights.reduce((acc, w) => acc + w, 0);

      let localStart = cursorMs;
      let allocated = 0;

      for (let i = 0; i < chunks.length; i++) {
        const isLast = i === chunks.length - 1;
        let lineEnd: number;
        if (isLast) {
          lineEnd = sceneEndMs;
        } else {
          const share = Math.max(1, Math.round((weights[i] / totalWeight) * sceneDurationMs));
          const remainingLines = chunks.length - i - 1;
          const maxAllowed = sceneEndMs - localStart - remainingLines;
          lineEnd = localStart + Math.min(share, Math.max(1, maxAllowed));
          allocated += lineEnd - localStart;
        }

        if (isLast && allocated >= sceneDurationMs) {
          lineEnd = sceneEndMs;
        }

        lines.push({
          id: makeId('cap'),
          sceneId: scene.id,
          startMs: localStart,
          endMs: Math.max(localStart + 1, lineEnd),
          text: chunks[i],
        });

        localStart = lineEnd;
      }
    }

    cursorMs = sceneEndMs;
  }

  return lines;
}

export function validateCaptionLines(lines: CaptionLine[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!Number.isFinite(line.startMs) || !Number.isFinite(line.endMs)) {
      errors[line.id] = 'Enter valid timecodes.';
    } else if (line.startMs < 0) {
      errors[line.id] = 'Start time cannot be negative.';
    } else if (line.endMs <= line.startMs) {
      errors[line.id] = 'End time must be after start time.';
    } else if (i > 0 && line.startMs < lines[i - 1].endMs) {
      errors[line.id] = 'Overlaps with the previous caption line.';
    } else if (!line.text.trim()) {
      errors[line.id] = 'Caption text cannot be empty.';
    }
  }
  return errors;
}

export function buildSrt(lines: CaptionLine[]): string {
  const sorted = [...lines].sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs);
  if (sorted.length === 0) return '';
  return (
    sorted
      .map((line, index) => {
        return [
          String(index + 1),
          `${msToSrtTime(line.startMs)} --> ${msToSrtTime(line.endMs)}`,
          line.text.trim(),
        ].join('\n');
      })
      .join('\n\n') + '\n'
  );
}
