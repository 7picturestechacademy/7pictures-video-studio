import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Pause,
  Play,
  RefreshCw,
} from 'lucide-react';
import {
  CAPTION_PRESETS,
  CaptionLine,
  CaptionPosition,
  CaptionPreset,
  CaptionSettings,
  Project,
} from '../types';
import {
  buildSrt,
  computeSceneSignature,
  msToSrtTime,
  srtTimeToMs,
  validateCaptionLines,
} from '../utils/captions';
import { downloadText, slugifyFilename } from '../utils/exporters';
import {
  cardClass,
  Field,
  inputBaseClass,
  NextStepBar,
  primaryBtnClass,
  ScreenHeader,
  secondaryBtnClass,
} from '../components/UiControls';

interface CaptionsScreenProps {
  project: Project;
  onUpdateCaptions: (patch: Partial<CaptionSettings>) => void;
  onRequestRegenerate: (maxWords: number) => void;
  onNotify: (message: string, kind?: 'success' | 'warning' | 'info') => void;
  onNext: () => void;
}

const PRESET_STYLES: Record<
  CaptionPreset,
  {
    font: CaptionSettings['font'];
    sizePx: number;
    textColor: string;
    containerClass: string;
  }
> = {
  Clean: {
    font: 'Inter',
    sizePx: 20,
    textColor: '#F4F4F5',
    containerClass: 'bg-black/70 rounded-[8px] px-3 py-1.5 font-medium',
  },
  'Bold Impact': {
    font: 'Sora',
    sizePx: 24,
    textColor: '#FFFFFF',
    containerClass: 'bg-[#0B0B0D]/85 rounded-[6px] px-3 py-1.5 font-bold uppercase tracking-wide',
  },
  Teacher: {
    font: 'Inter',
    sizePx: 22,
    textColor: '#F4F4F5',
    containerClass: 'bg-[#141418]/90 border border-[#2A2A33] rounded-[10px] px-3.5 py-2 font-semibold',
  },
  'Karaoke-look': {
    font: 'Sora',
    sizePx: 22,
    textColor: '#FFFFFF',
    containerClass: 'bg-black/75 rounded-[8px] px-3 py-1.5 font-bold',
  },
  Minimal: {
    font: 'Inter',
    sizePx: 18,
    textColor: '#F4F4F5',
    containerClass: 'px-2 py-1 font-medium drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]',
  },
};

export function CaptionsScreen({
  project,
  onUpdateCaptions,
  onRequestRegenerate,
  onNotify,
  onNext,
}: CaptionsScreenProps) {
  const { captions, scenes, brief } = project;
  const [playing, setPlaying] = useState(false);
  const [playheadMs, setPlayheadMs] = useState(0);
  const [timeDrafts, setTimeDrafts] = useState<
    Record<string, { start?: string; end?: string }>
  >({});

  const currentSignature = useMemo(() => computeSceneSignature(scenes), [scenes]);
  const outOfDate =
    captions.lines.length > 0 && captions.sceneSignature !== currentSignature;

  const totalDurationMs = useMemo(() => {
    const fromScenes = scenes.reduce((sum, s) => sum + s.durationSec * 1000, 0);
    const fromLines = captions.lines.reduce(
      (max, l) => Math.max(max, l.endMs),
      0
    );
    return Math.max(fromScenes, fromLines, 1000);
  }, [scenes, captions.lines]);

  const errors = useMemo(
    () => validateCaptionLines(captions.lines),
    [captions.lines]
  );
  const errorCount = Object.keys(errors).length;

  useEffect(() => {
    if (!playing) return;
    const startWall = performance.now();
    const initialPlayhead = playheadMs >= totalDurationMs ? 0 : playheadMs;
    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startWall;
      const next = initialPlayhead + elapsed;
      if (next >= totalDurationMs) {
        setPlayheadMs(0);
        setPlaying(false);
      } else {
        setPlayheadMs(next);
      }
    }, 60);
    return () => window.clearInterval(interval);
  }, [playing, totalDurationMs]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeLine = captions.lines.find(
    (l) => playheadMs >= l.startMs && playheadMs < l.endMs
  ) ?? captions.lines[0];

  const handlePresetChange = (preset: CaptionPreset) => {
    const p = PRESET_STYLES[preset];
    onUpdateCaptions({
      preset,
      font: p.font,
      sizePx: p.sizePx,
      textColor: p.textColor,
    });
  };

  const updateLine = (id: string, patch: Partial<CaptionLine>) => {
    const next = captions.lines.map((l) => (l.id === id ? { ...l, ...patch } : l));
    onUpdateCaptions({ lines: next, manuallyEdited: true });
  };

  const handleTimeCommit = (
    line: CaptionLine,
    which: 'start' | 'end',
    raw: string
  ) => {
    const parsed = srtTimeToMs(raw);
    if (parsed !== null) {
      updateLine(line.id, which === 'start' ? { startMs: parsed } : { endMs: parsed });
      setTimeDrafts((prev) => {
        const copy = { ...prev };
        if (copy[line.id]) {
          delete copy[line.id][which];
        }
        return copy;
      });
    }
  };

  const handleExportSrt = () => {
    if (captions.lines.length === 0) {
      onNotify('Generate captions first before downloading SRT.', 'warning');
      return;
    }
    if (errorCount > 0) {
      onNotify('Fix caption validation errors before exporting SRT.', 'warning');
      return;
    }
    const srt = buildSrt(captions.lines);
    downloadText(
      srt,
      `${slugifyFilename(project.title)}-captions.srt`,
      'text/plain;charset=utf-8'
    );
    onNotify('Downloaded captions.srt (UTF-8)', 'success');
  };

  const previewRatio = scenes[0]?.aspectRatio ?? brief.aspectRatio;
  const frameAspectClass =
    previewRatio === '16:9'
      ? 'aspect-[16/9] max-w-md'
      : previewRatio === '1:1'
        ? 'aspect-square max-w-[300px]'
        : 'aspect-[9/16] max-w-[230px]';

  const positionClass =
    captions.position === 'top'
      ? 'top-[12%]'
      : captions.position === 'middle'
        ? 'top-1/2 -translate-y-1/2'
        : 'bottom-[18%]';

  const renderPreviewText = (text: string) => {
    if (captions.preset !== 'Karaoke-look') return text;
    const words = text.split(' ').filter(Boolean);
    if (words.length === 0) return text;
    const highlightIdx = Math.min(
      words.length - 1,
      Math.floor(
        activeLine
          ? ((playheadMs - activeLine.startMs) /
              Math.max(1, activeLine.endMs - activeLine.startMs)) *
              words.length
          : 0
      )
    );
    return words.map((word, idx) => (
      <span
        key={`${word}-${idx}`}
        className={
          idx === highlightIdx
            ? 'rounded bg-[#D71920] px-1 text-white'
            : 'opacity-90'
        }
      >
        {word}{' '}
      </span>
    ));
  };

  const fontStyleFamily =
    captions.font === 'Sora'
      ? 'var(--font-display)'
      : captions.font === 'JetBrains Mono'
        ? 'var(--font-mono)'
        : 'var(--font-sans)';

  return (
    <div>
      <ScreenHeader
        step="Step 5 of 6"
        title="Captions"
        subtitle="Preview styled captions in safe margins and export clean UTF-8 SRT subtitles for CapCut or any editor."
        actions={
          <>
            <button
              type="button"
              onClick={() => onRequestRegenerate(captions.maxWordsPerLine)}
              className={secondaryBtnClass}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Regenerate from scenes</span>
            </button>
            <button
              type="button"
              onClick={handleExportSrt}
              className={primaryBtnClass}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export SRT</span>
            </button>
          </>
        }
      />

      {outOfDate ? (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#F97316]/40 bg-[#F97316]/10 p-4 text-sm text-[#F4F4F5]"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" aria-hidden="true" />
            <span>
              Captions out of date: your scenes or voiceover lines changed since captions were last generated.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onRequestRegenerate(captions.maxWordsPerLine)}
            className={secondaryBtnClass}
          >
            Sync captions
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Controls */}
        <section className={`${cardClass} lg:col-span-7 space-y-4`} aria-labelledby="caption-style-heading">
          <h2 id="caption-style-heading" className="text-base font-semibold text-[#F4F4F5]">
            Style preview controls
          </h2>
          <p className="text-xs leading-relaxed text-[#A1A1AA]">
            Note: SRT files carry only index numbers, timestamps, and text. SRT does not carry fonts, colors, or positioning—apply styling inside your video editor.
          </p>

          <div>
            <p className="mb-2 text-xs font-medium text-[#D4D4D8]">Preset</p>
            <div className="flex flex-wrap gap-2">
              {CAPTION_PRESETS.map((preset) => {
                const active = captions.preset === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handlePresetChange(preset)}
                    className={`min-h-[44px] rounded-[10px] border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#D71920] bg-[#D71920]/15 text-[#F4F4F5]'
                        : 'border-[#2A2A33] bg-[#1C1C22] text-[#A1A1AA] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {preset === 'Karaoke-look' ? 'Karaoke-look (static)' : preset}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Font" htmlFor="cap-font">
              <select
                id="cap-font"
                value={captions.font}
                onChange={(e) =>
                  onUpdateCaptions({
                    font: e.target.value as CaptionSettings['font'],
                  })
                }
                className={inputBaseClass}
              >
                <option value="Inter">Inter</option>
                <option value="Sora">Sora</option>
                <option value="JetBrains Mono">JetBrains Mono</option>
              </select>
            </Field>

            <Field label="Position" htmlFor="cap-pos">
              <select
                id="cap-pos"
                value={captions.position}
                onChange={(e) =>
                  onUpdateCaptions({
                    position: e.target.value as CaptionPosition,
                  })
                }
                className={inputBaseClass}
              >
                <option value="top">Top</option>
                <option value="middle">Middle</option>
                <option value="lower third">Lower third</option>
              </select>
            </Field>

            <Field label={`Size (${captions.sizePx}px)`} htmlFor="cap-size">
              <input
                id="cap-size"
                type="range"
                min={14}
                max={32}
                value={captions.sizePx}
                onChange={(e) =>
                  onUpdateCaptions({ sizePx: Number(e.target.value) })
                }
                className="min-h-[44px] w-full accent-[#D71920]"
              />
            </Field>

            <Field label="Text colour" htmlFor="cap-color">
              <div className="flex items-center gap-2">
                <input
                  id="cap-color"
                  type="color"
                  value={captions.textColor}
                  onChange={(e) =>
                    onUpdateCaptions({ textColor: e.target.value })
                  }
                  className="h-11 w-14 cursor-pointer rounded-[8px] border border-[#2A2A33] bg-[#0B0B0D] p-1"
                />
                <input
                  type="text"
                  aria-label="Caption text color hex"
                  value={captions.textColor}
                  onChange={(e) =>
                    onUpdateCaptions({ textColor: e.target.value })
                  }
                  className={`${inputBaseClass} font-[family-name:var(--font-mono)] text-xs`}
                />
              </div>
            </Field>

            <Field
              label="Max words per line"
              htmlFor="cap-max-words"
              hint="Applied when you regenerate captions from scenes."
            >
              <input
                id="cap-max-words"
                type="number"
                min={2}
                max={12}
                value={captions.maxWordsPerLine}
                onChange={(e) => {
                  const val = Math.max(
                    2,
                    Math.min(12, Math.round(Number(e.target.value) || 6))
                  );
                  onUpdateCaptions({ maxWordsPerLine: val });
                }}
                className={`${inputBaseClass} tabular-nums`}
              />
            </Field>
          </div>
        </section>

        {/* Live Frame Preview */}
        <section className={`${cardClass} lg:col-span-5 flex flex-col items-center justify-between gap-4`}>
          <div className="flex w-full items-center justify-between">
            <h2 className="text-base font-semibold text-[#F4F4F5]">
              Preview ({previewRatio})
            </h2>
            <span className="font-[family-name:var(--font-mono)] text-xs text-[#A1A1AA] tabular-nums">
              {msToSrtTime(playheadMs).slice(3, 11)}
            </span>
          </div>

          <div
            className={`relative w-full overflow-hidden rounded-[12px] border border-[#2A2A33] bg-[#0B0B0D] ${frameAspectClass}`}
          >
            {/* Safe Margin Guide */}
            <div
              className="pointer-events-none absolute inset-[8%] border border-dashed border-[#A1A1AA]/30 rounded-[6px]"
              aria-hidden="true"
            />
            <span className="pointer-events-none absolute left-[10%] top-[9%] text-[10px] text-[#A1A1AA]/60">
              Safe margin
            </span>

            {/* Active Caption */}
            <div
              className={`absolute inset-x-[10%] flex justify-center text-center ${positionClass}`}
            >
              {activeLine ? (
                <p
                  className={`max-w-full break-words leading-snug ${PRESET_STYLES[captions.preset].containerClass}`}
                  style={{
                    fontFamily: fontStyleFamily,
                    fontSize: `${Math.max(12, Math.round(captions.sizePx * 0.72))}px`,
                    color: captions.textColor,
                  }}
                >
                  {renderPreviewText(activeLine.text)}
                </p>
              ) : (
                <p className="text-xs text-[#A1A1AA]">
                  No caption lines yet
                </p>
              )}
            </div>
          </div>

          <div className="flex w-full items-center gap-3">
            <button
              type="button"
              disabled={captions.lines.length === 0}
              onClick={() => setPlaying((p) => !p)}
              className={primaryBtnClass}
            >
              {playing ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Play</span>
                </>
              )}
            </button>
            <input
              type="range"
              aria-label="Caption preview timeline"
              min={0}
              max={totalDurationMs}
              value={Math.min(playheadMs, totalDurationMs)}
              onChange={(e) => {
                setPlaying(false);
                setPlayheadMs(Number(e.target.value));
              }}
              className="flex-1 accent-[#D71920]"
            />
          </div>
        </section>
      </div>

      {/* Caption Lines Editor */}
      <section className={`${cardClass} mt-5`} aria-labelledby="caption-lines-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="caption-lines-heading" className="text-base font-semibold text-[#F4F4F5]">
            Caption lines ({captions.lines.length})
          </h2>
          {errorCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F97316]">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{errorCount} timing or text error(s)</span>
            </span>
          ) : null}
        </div>

        {captions.lines.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-[#A1A1AA]">
              No caption lines generated yet. Click "Regenerate from scenes" to build timed captions automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {captions.lines.map((line, index) => {
              const err = errors[line.id];
              const startVal = timeDrafts[line.id]?.start ?? msToSrtTime(line.startMs);
              const endVal = timeDrafts[line.id]?.end ?? msToSrtTime(line.endMs);
              return (
                <div
                  key={line.id}
                  className={`rounded-[10px] border p-3 ${
                    err ? 'border-[#F97316]/60 bg-[#F97316]/5' : 'border-[#2A2A33] bg-[#0B0B0D]'
                  }`}
                >
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-center">
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#A1A1AA] sm:col-span-1 tabular-nums">
                      #{index + 1}
                    </span>

                    <div className="sm:col-span-3">
                      <label htmlFor={`cap-start-${line.id}`} className="sr-only">
                        Line {index + 1} start time
                      </label>
                      <input
                        id={`cap-start-${line.id}`}
                        type="text"
                        value={startVal}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTimeDrafts((prev) => ({
                            ...prev,
                            [line.id]: { ...prev[line.id], start: val },
                          }));
                        }}
                        onBlur={(e) => handleTimeCommit(line, 'start', e.target.value)}
                        className={`${inputBaseClass} font-[family-name:var(--font-mono)] text-xs tabular-nums`}
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label htmlFor={`cap-end-${line.id}`} className="sr-only">
                        Line {index + 1} end time
                      </label>
                      <input
                        id={`cap-end-${line.id}`}
                        type="text"
                        value={endVal}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTimeDrafts((prev) => ({
                            ...prev,
                            [line.id]: { ...prev[line.id], end: val },
                          }));
                        }}
                        onBlur={(e) => handleTimeCommit(line, 'end', e.target.value)}
                        className={`${inputBaseClass} font-[family-name:var(--font-mono)] text-xs tabular-nums`}
                      />
                    </div>

                    <div className="sm:col-span-5">
                      <label htmlFor={`cap-text-${line.id}`} className="sr-only">
                        Line {index + 1} text
                      </label>
                      <input
                        id={`cap-text-${line.id}`}
                        type="text"
                        value={line.text}
                        onChange={(e) =>
                          updateLine(line.id, { text: e.target.value })
                        }
                        className={inputBaseClass}
                      />
                    </div>
                  </div>
                  {err ? (
                    <p role="alert" className="mt-2 text-xs text-[#F97316]">
                      {err}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <NextStepBar
        description="Next, download your project files individually or together as a ZIP pack."
        label="Next: Export"
        onClick={onNext}
      />
    </div>
  );
}
