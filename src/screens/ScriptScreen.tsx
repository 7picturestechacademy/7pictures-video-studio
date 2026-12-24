import { useState } from 'react';
import {
  AlertTriangle,
  Copy,
  ExternalLink,
  FileDown,
  Wand2,
} from 'lucide-react';
import {
  DURATIONS,
  DurationTarget,
  Language,
  LANGUAGES,
  Project,
  Scene,
  Tone,
  TONES,
} from '../types';
import {
  buildGeminiMasterPrompt,
  buildQuickDraft,
  ParsedGeminiReply,
  parseGeminiReply,
} from '../utils/prompts';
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

interface ScriptScreenProps {
  project: Project;
  onUpdateBrief: (patch: Partial<Project['brief']>) => void;
  onUpdateScript: (patch: Partial<Project['script']>) => void;
  onApplyScenesFromScript: (
    scenes: Scene[],
    scriptPatch: Partial<Project['script']>,
    requireConfirm: boolean
  ) => void;
  onCopy: (text: string, label: string) => void;
  onNotify: (message: string, kind?: 'success' | 'warning' | 'info') => void;
  onNext: () => void;
}

export function ScriptScreen({
  project,
  onUpdateBrief,
  onUpdateScript,
  onApplyScenesFromScript,
  onCopy,
  onNotify,
  onNext,
}: ScriptScreenProps) {
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [showImportPanel, setShowImportPanel] = useState(false);

  const canQuickDraft =
    project.brief.language === 'English' ||
    project.brief.language === 'Nigerian Pidgin';

  const handleQuickDraft = () => {
    const draft = buildQuickDraft(project.brief, project.title);
    if (!draft) {
      onNotify(
        'Template drafts only support English and Nigerian Pidgin. Use Write with Gemini for other languages.',
        'warning'
      );
      return;
    }

    onApplyScenesFromScript(
      draft.scenes,
      {
        hook: draft.hook,
        fullScript: draft.fullScript,
        sceneBreakdown: draft.sceneBreakdown,
        shotList: draft.shotList,
        onScreenText: draft.onScreenText,
        isTemplateDraft: true,
      },
      project.scenes.length > 0
    );
  };

  const handleCopyGeminiPrompt = () => {
    const prompt = buildGeminiMasterPrompt(project);
    onCopy(prompt, 'Gemini master prompt');
  };

  const handleImportReply = () => {
    const result = parseGeminiReply(importText, project.brief.aspectRatio);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    setImportError(null);
    const data: ParsedGeminiReply = result.data;
    const breakdown = data.scenes
      .map(
        (s, i) =>
          `${i + 1}. ${s.title} (${s.durationSec}s, ${s.camera}): ${s.visualPrompt}`
      )
      .join('\n');

    onApplyScenesFromScript(
      data.scenes,
      {
        hook: data.hook,
        fullScript: data.fullScript,
        sceneBreakdown: breakdown,
        shotList: data.shotList,
        onScreenText: data.onScreenText,
        isTemplateDraft: false,
      },
      project.scenes.length > 0
    );
    setImportText('');
    setShowImportPanel(false);
  };

  return (
    <div>
      <ScreenHeader
        step="Step 1 of 6"
        title="Script Studio"
        subtitle="Set your brief, generate a template draft or copy a master prompt for Gemini, then edit every line."
      />

      {/* Brief */}
      <section className={cardClass} aria-labelledby="brief-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="brief-heading" className="text-base font-semibold text-[#F4F4F5]">
            Video brief
          </h2>
          {project.script.isTemplateDraft ? (
            <span className="text-xs text-[#F97316]">
              Template draft (review and personalize)
            </span>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-3">
            <Field label="Idea" htmlFor="brief-idea">
              <textarea
                id="brief-idea"
                rows={2}
                value={project.brief.idea}
                onChange={(e) => onUpdateBrief({ idea: e.target.value })}
                placeholder="One clear sentence: what should the viewer learn or feel?"
                className={textareaBaseClass}
              />
            </Field>
          </div>

          <Field label="Niche" htmlFor="brief-niche">
            <input
              id="brief-niche"
              type="text"
              value={project.brief.niche}
              onChange={(e) => onUpdateBrief({ niche: e.target.value })}
              placeholder="e.g. storytelling, skincare, cooking"
              className={inputBaseClass}
            />
          </Field>

          <Field label="Tone" htmlFor="brief-tone">
            <select
              id="brief-tone"
              value={project.brief.tone}
              onChange={(e) => onUpdateBrief({ tone: e.target.value as Tone })}
              className={inputBaseClass}
            >
              {TONES.map((tone) => (
                <option key={tone} value={tone}>
                  {tone}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Target duration" htmlFor="brief-duration">
            <select
              id="brief-duration"
              value={project.brief.durationSec}
              onChange={(e) =>
                onUpdateBrief({
                  durationSec: Number(e.target.value) as DurationTarget,
                })
              }
              className={`${inputBaseClass} tabular-nums`}
            >
              {DURATIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec} seconds
                </option>
              ))}
            </select>
          </Field>

          <Field label="Language" htmlFor="brief-language">
            <select
              id="brief-language"
              value={project.brief.language}
              onChange={(e) =>
                onUpdateBrief({ language: e.target.value as Language })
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

        {/* Draft Actions */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[#2A2A33] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleQuickDraft}
              disabled={!canQuickDraft}
              className={secondaryBtnClass}
            >
              <Wand2 className="h-4 w-4" aria-hidden="true" />
              <span>Quick draft (template)</span>
            </button>

            <button
              type="button"
              onClick={handleCopyGeminiPrompt}
              className={primaryBtnClass}
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copy Gemini prompt</span>
            </button>

            <a
              href="https://gemini.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryBtnClass}
            >
              <span>Write with Gemini</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setShowImportPanel((prev) => !prev)}
              className={secondaryBtnClass}
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>Import reply</span>
            </button>
          </div>

          {!canQuickDraft ? (
            <p className="flex items-start gap-2 text-xs text-[#F97316]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Quick draft templates only cover English and Nigerian Pidgin. For {project.brief.language}, click "Copy Gemini prompt", open Gemini, and paste the JSON reply back using "Import reply".
              </span>
            </p>
          ) : (
            <p className="text-xs text-[#A1A1AA]">
              Quick draft creates a local template draft (hook, problem, turn, lesson, call to action) with scenes of 8 seconds or less.
            </p>
          )}
        </div>
      </section>

      {/* Import Reply Panel */}
      {showImportPanel ? (
        <section
          className={`${cardClass} mt-4`}
          aria-labelledby="import-reply-heading"
        >
          <h2
            id="import-reply-heading"
            className="text-base font-semibold text-[#F4F4F5]"
          >
            Import Gemini JSON reply
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
            Paste the reply from Gemini below. Code fences are removed automatically. Importing validates the schema and asks before replacing existing scenes.
          </p>
          <div className="mt-3">
            <label htmlFor="gemini-import-textarea" className="sr-only">
              Paste Gemini JSON reply
            </label>
            <textarea
              id="gemini-import-textarea"
              rows={7}
              value={importText}
              onChange={(e) => {
                setImportText(e.target.value);
                if (importError) setImportError(null);
              }}
              placeholder='{"hook":"...","fullScript":"...","shotList":[],"onScreenText":[],"scenes":[]}'
              className={`${textareaBaseClass} font-[family-name:var(--font-mono)] text-xs`}
            />
          </div>
          {importError ? (
            <p
              role="alert"
              className="mt-2 flex items-start gap-2 text-xs text-[#F97316]"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{importError}</span>
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowImportPanel(false);
                setImportError(null);
              }}
              className={secondaryBtnClass}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleImportReply}
              className={primaryBtnClass}
            >
              Validate and import
            </button>
          </div>
        </section>
      ) : null}

      {/* Editable Script Fields */}
      <section className={`${cardClass} mt-4 space-y-4`} aria-labelledby="script-fields-heading">
        <h2
          id="script-fields-heading"
          className="text-base font-semibold text-[#F4F4F5]"
        >
          Editable script
        </h2>

        <Field
          label="Hook (opening line)"
          htmlFor="script-hook"
          hint="Keep it short so viewers know the promise in the first 3 seconds."
        >
          <input
            id="script-hook"
            type="text"
            value={project.script.hook}
            onChange={(e) => onUpdateScript({ hook: e.target.value })}
            placeholder="Your opening line"
            className={inputBaseClass}
          />
        </Field>

        <Field label="Full script" htmlFor="script-full">
          <textarea
            id="script-full"
            rows={7}
            value={project.script.fullScript}
            onChange={(e) => onUpdateScript({ fullScript: e.target.value })}
            placeholder="Write or refine the spoken script here"
            className={textareaBaseClass}
          />
        </Field>

        <Field label="Scene breakdown" htmlFor="script-breakdown">
          <textarea
            id="script-breakdown"
            rows={4}
            value={project.script.sceneBreakdown}
            onChange={(e) =>
              onUpdateScript({ sceneBreakdown: e.target.value })
            }
            placeholder="List each beat with timing and action"
            className={textareaBaseClass}
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field
            label="Shot list (one shot per line)"
            htmlFor="script-shotlist"
          >
            <textarea
              id="script-shotlist"
              rows={5}
              value={project.script.shotList.join('\n')}
              onChange={(e) =>
                onUpdateScript({
                  shotList: e.target.value.split('\n'),
                })
              }
              placeholder="Shot 1: Close-up opening notebook"
              className={textareaBaseClass}
            />
          </Field>

          <Field
            label="On-screen text notes (one line per cue)"
            htmlFor="script-onscreen"
          >
            <textarea
              id="script-onscreen"
              rows={5}
              value={project.script.onScreenText.join('\n')}
              onChange={(e) =>
                onUpdateScript({
                  onScreenText: e.target.value.split('\n'),
                })
              }
              placeholder="Start with a promise"
              className={textareaBaseClass}
            />
          </Field>
        </div>
      </section>

      <NextStepBar
        description="Next, lock your character sheet so every scene prompt starts with the exact same identity block."
        label="Next: Character Lock"
        onClick={onNext}
      />
    </div>
  );
}
