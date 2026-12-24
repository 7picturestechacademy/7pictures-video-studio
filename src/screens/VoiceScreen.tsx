import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Download,
  ExternalLink,
  Play,
  Square,
} from 'lucide-react';
import {
  Language,
  LANGUAGES,
  Project,
  VOICE_PACES,
  VOICE_STYLES,
  VoicePace,
  VoiceSettings,
  VoiceStyle,
} from '../types';
import {
  buildVoiceoverTxt,
  downloadText,
  slugifyFilename,
} from '../utils/exporters';
import {
  cardClass,
  Field,
  inputBaseClass,
  NextStepBar,
  primaryBtnClass,
  ScreenHeader,
  secondaryBtnClass,
  textareaBaseClass,
} from '../components/UiControls';

interface VoiceScreenProps {
  project: Project;
  onUpdateVoice: (patch: Partial<VoiceSettings>) => void;
  onCopy: (text: string, label: string) => void;
  onNotify: (message: string, kind?: 'success' | 'warning' | 'info') => void;
  onNext: () => void;
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function VoiceScreen({
  project,
  onUpdateVoice,
  onCopy,
  onNotify,
  onNext,
}: VoiceScreenProps) {
  const { voice } = project;
  const scenes = [...project.scenes].sort((a, b) => a.order - b.order);
  const [speaking, setSpeaking] = useState(false);

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  const voiceoverTxt = buildVoiceoverTxt(project);
  const totalWords = scenes.reduce((sum, s) => sum + countWords(s.voiceover), 0);
  const totalBudget = scenes.reduce(
    (sum, s) => sum + Math.floor(s.durationSec * voice.paceWps),
    0
  );

  const handleDownload = () => {
    downloadText(
      voiceoverTxt,
      `${slugifyFilename(project.title)}-voiceover.txt`
    );
    onNotify('Downloaded voiceover.txt', 'success');
  };

  const handlePreviewSpeech = () => {
    if (!speechSupported) {
      onNotify('Speech preview is not supported in this browser.', 'warning');
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const joined = scenes
      .map((s) => s.voiceover.trim())
      .filter(Boolean)
      .join(' ');
    if (!joined) {
      onNotify('Add voiceover lines to your scenes first.', 'warning');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(joined);
    utterance.rate = voice.paceWps === 2.0 ? 0.85 : voice.paceWps === 3.0 ? 1.15 : 1.0;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div>
      <ScreenHeader
        step="Step 4 of 6"
        title="Voice"
        subtitle="Check word budgets against scene length so your narration fits comfortably without rushing."
        actions={
          <>
            <button
              type="button"
              onClick={() => onCopy(voiceoverTxt, 'Voiceover script')}
              className={secondaryBtnClass}
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copy .txt</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className={primaryBtnClass}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download .txt</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Settings */}
        <section className={`${cardClass} lg:col-span-7 space-y-4`} aria-labelledby="voice-settings-heading">
          <h2 id="voice-settings-heading" className="text-base font-semibold text-[#F4F4F5]">
            Delivery direction
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Style" htmlFor="voice-style">
              <select
                id="voice-style"
                value={voice.style}
                onChange={(e) =>
                  onUpdateVoice({ style: e.target.value as VoiceStyle })
                }
                className={inputBaseClass}
              >
                {VOICE_STYLES.map((style) => (
                  <option key={style} value={style}>
                    {style}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Pace" htmlFor="voice-pace">
              <select
                id="voice-pace"
                value={voice.paceWps}
                onChange={(e) =>
                  onUpdateVoice({
                    paceWps: Number(e.target.value) as VoicePace,
                  })
                }
                className={inputBaseClass}
              >
                {VOICE_PACES.map((pace) => (
                  <option key={pace.value} value={pace.value}>
                    {pace.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Language" htmlFor="voice-language">
              <select
                id="voice-language"
                value={voice.language}
                onChange={(e) =>
                  onUpdateVoice({ language: e.target.value as Language })
                }
                className={inputBaseClass}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Accent and recording notes" htmlFor="voice-accent">
            <textarea
              id="voice-accent"
              rows={2}
              value={voice.accentNotes}
              onChange={(e) => onUpdateVoice({ accentNotes: e.target.value })}
              placeholder="e.g. Natural Nigerian English, pause slightly after key words"
              className={textareaBaseClass}
            />
          </Field>

          {speechSupported ? (
            <div className="flex flex-wrap items-center gap-3 border-t border-[#2A2A33] pt-4">
              <button
                type="button"
                onClick={handlePreviewSpeech}
                className={secondaryBtnClass}
              >
                {speaking ? (
                  <>
                    <Square className="h-4 w-4" aria-hidden="true" />
                    <span>Stop preview</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Play voice preview</span>
                  </>
                )}
              </button>
              <span className="text-xs text-[#A1A1AA]">
                Browser speech preview only, cannot be downloaded.
              </span>
            </div>
          ) : null}
        </section>

        {/* Guidance */}
        <aside className={`${cardClass} lg:col-span-5 flex flex-col justify-between gap-4`}>
          <div>
            <h2 className="text-base font-semibold text-[#F4F4F5]">
              How to record your voice
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#D4D4D8]">
              <li>
                Option 1: Open Google AI Studio speech generation where available in your region and paste your voiceover .txt file.
              </li>
              <li>
                Option 2: Record directly on your phone in a quiet room, holding the microphone about one hand-span away from your mouth.
              </li>
              <li>
                Tip: Record near curtains, a mattress, or soft clothes to reduce echo without buying extra gear.
              </li>
            </ul>
          </div>
          <div>
            <a
              href="https://aistudio.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryBtnClass}
            >
              <span>Open Google AI Studio</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </aside>
      </div>

      {/* Per-scene Word Budgets */}
      <section className={`${cardClass} mt-5`} aria-labelledby="voice-budget-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="voice-budget-heading" className="text-base font-semibold text-[#F4F4F5]">
            Per-scene word budget
          </h2>
          <span className="font-[family-name:var(--font-mono)] text-xs text-[#A1A1AA] tabular-nums">
            Total: {totalWords} / {totalBudget} words at {voice.paceWps.toFixed(1)} wps
          </span>
        </div>

        {scenes.length === 0 ? (
          <p className="text-sm text-[#A1A1AA]">
            Add scenes in the Scenes Board to check your word counts.
          </p>
        ) : (
          <div className="divide-y divide-[#2A2A33]">
            {scenes.map((scene, idx) => {
              const words = countWords(scene.voiceover);
              const budget = Math.max(1, Math.floor(scene.durationSec * voice.paceWps));
              const over = words > budget;
              const pct = Math.min(100, Math.round((words / budget) * 100));

              return (
                <div key={scene.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[#F4F4F5]">
                      Scene {idx + 1}: {scene.title}
                    </p>
                    <p
                      className={`inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs tabular-nums ${
                        over ? 'text-[#F97316]' : 'text-[#22C55E]'
                      }`}
                    >
                      {over ? (
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : null}
                      <span>
                        {words} / {budget} words ({scene.durationSec}s)
                      </span>
                    </p>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#2A2A33]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        over ? 'bg-[#F97316]' : 'bg-[#22C55E]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                    {scene.voiceover.trim() || '(No voiceover line added yet)'}
                  </p>
                  {over ? (
                    <p className="mt-1 text-xs text-[#F97316]">
                      Over budget by {words - budget} words. Trim the line, increase scene duration, or raise speaking pace.
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <NextStepBar
        description="Next, generate timed captions and export a clean UTF-8 SRT file."
        label="Next: Captions"
        onClick={onNext}
      />
    </div>
  );
}
