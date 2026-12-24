import { ChangeEvent, useRef, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Image as ImageIcon,
  Lock,
  RefreshCw,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import { CharacterSheet, Project } from '../types';
import { resizeImageToJpegDataUrl } from '../utils/image';
import { buildCharacterLockBlock } from '../utils/prompts';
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

interface CharacterScreenProps {
  project: Project;
  onUpdateCharacter: (patch: Partial<CharacterSheet>) => void;
  onCopy: (text: string, label: string) => void;
  onNotify: (message: string, kind?: 'success' | 'warning' | 'info') => void;
  onNext: () => void;
}

export function CharacterScreen({
  project,
  onUpdateCharacter,
  onCopy,
  onNotify,
  onNext,
}: CharacterScreenProps) {
  const { character } = project;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageBusy, setImageBusy] = useState(false);

  const lockBlock = buildCharacterLockBlock(character);

  const handleRegenerateSeed = () => {
    const nextSeed = Math.floor(100000 + Math.random() * 899999);
    onUpdateCharacter({ seed: nextSeed });
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImageBusy(true);
    try {
      const dataUrl = await resizeImageToJpegDataUrl(file, 512, 0.82);
      onUpdateCharacter({ referenceImageDataUrl: dataUrl });
      onNotify('Reference image resized to max 512px JPEG and saved.', 'success');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Could not process that image.',
        'warning'
      );
    } finally {
      setImageBusy(false);
    }
  };

  return (
    <div>
      <ScreenHeader
        step="Step 2 of 6"
        title="Character Lock"
        subtitle="Keep one face, outfit, prop, and room consistent across every AI scene prompt."
        actions={
          <button
            type="button"
            onClick={() => onUpdateCharacter({ locked: !character.locked })}
            className={character.locked ? secondaryBtnClass : primaryBtnClass}
          >
            {character.locked ? (
              <>
                <Unlock className="h-4 w-4" aria-hidden="true" />
                <span>Unlock to edit</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Lock character</span>
              </>
            )}
          </button>
        }
      />

      {/* Consistency Honesty Note */}
      <div className="mb-5 flex items-start gap-3 rounded-[12px] border border-[#F97316]/40 bg-[#F97316]/10 p-4 text-sm text-[#F4F4F5]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" aria-hidden="true" />
        <p className="leading-relaxed text-xs sm:text-sm">
          A seed and text do not guarantee consistency; attach the same reference image in Flow for every scene.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Form */}
        <section
          className={`${cardClass} lg:col-span-7 space-y-4`}
          aria-labelledby="char-details-heading"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="char-details-heading"
              className="text-base font-semibold text-[#F4F4F5]"
            >
              Character details
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                character.locked ? 'text-[#22C55E]' : 'text-[#F97316]'
              }`}
            >
              {character.locked ? (
                <>
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Read-only while locked</span>
                </>
              ) : (
                <>
                  <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Editable</span>
                </>
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Field label="Name" htmlFor="char-name">
                <input
                  id="char-name"
                  type="text"
                  disabled={character.locked}
                  value={character.name}
                  onChange={(e) => onUpdateCharacter({ name: e.target.value })}
                  placeholder="e.g. Ada"
                  className={inputBaseClass}
                />
              </Field>
            </div>
            <Field label="Age" htmlFor="char-age">
              <input
                id="char-age"
                type="text"
                disabled={character.locked}
                value={character.age}
                onChange={(e) => onUpdateCharacter({ age: e.target.value })}
                placeholder="e.g. 27"
                className={`${inputBaseClass} tabular-nums`}
              />
            </Field>
          </div>

          <Field label="Appearance" htmlFor="char-appearance">
            <textarea
              id="char-appearance"
              rows={2}
              disabled={character.locked}
              value={character.appearance}
              onChange={(e) =>
                onUpdateCharacter({ appearance: e.target.value })
              }
              placeholder="Skin tone, hair, build, glasses, expression"
              className={textareaBaseClass}
            />
          </Field>

          <Field label="Outfit" htmlFor="char-outfit">
            <input
              id="char-outfit"
              type="text"
              disabled={character.locked}
              value={character.outfit}
              onChange={(e) => onUpdateCharacter({ outfit: e.target.value })}
              placeholder="e.g. Plain red blouse, black trousers"
              className={inputBaseClass}
            />
          </Field>

          <Field label="Voice traits" htmlFor="char-voice-traits">
            <input
              id="char-voice-traits"
              type="text"
              disabled={character.locked}
              value={character.voiceTraits}
              onChange={(e) =>
                onUpdateCharacter({ voiceTraits: e.target.value })
              }
              placeholder="e.g. Clear, steady, warm teaching delivery"
              className={inputBaseClass}
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Key prop" htmlFor="char-prop">
              <input
                id="char-prop"
                type="text"
                disabled={character.locked}
                value={character.keyProp}
                onChange={(e) => onUpdateCharacter({ keyProp: e.target.value })}
                placeholder="e.g. A brown notebook"
                className={inputBaseClass}
              />
            </Field>

            <Field label="Setting" htmlFor="char-setting">
              <input
                id="char-setting"
                type="text"
                disabled={character.locked}
                value={character.setting}
                onChange={(e) => onUpdateCharacter({ setting: e.target.value })}
                placeholder="e.g. Small warm-lit room with a wooden desk"
                className={inputBaseClass}
              />
            </Field>
          </div>

          <Field label="Reference-image notes" htmlFor="char-ref-notes">
            <textarea
              id="char-ref-notes"
              rows={2}
              disabled={character.locked}
              value={character.referenceNotes}
              onChange={(e) =>
                onUpdateCharacter({ referenceNotes: e.target.value })
              }
              placeholder="Lighting direction, camera height, background details to keep fixed"
              className={textareaBaseClass}
            />
          </Field>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Field label="Consistency seed (numeric)" htmlFor="char-seed">
                <input
                  id="char-seed"
                  type="number"
                  disabled={character.locked}
                  value={character.seed}
                  onChange={(e) =>
                    onUpdateCharacter({
                      seed: Number.isFinite(Number(e.target.value))
                        ? Math.floor(Number(e.target.value))
                        : 0,
                    })
                  }
                  className={`${inputBaseClass} font-[family-name:var(--font-mono)] tabular-nums`}
                />
              </Field>
            </div>
            <button
              type="button"
              disabled={character.locked}
              onClick={handleRegenerateSeed}
              className={secondaryBtnClass}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Regenerate</span>
            </button>
          </div>
        </section>

        {/* Reference Image & Lock Block Preview */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <section className={cardClass} aria-labelledby="ref-image-heading">
            <h2
              id="ref-image-heading"
              className="text-base font-semibold text-[#F4F4F5]"
            >
              Reference image (optional)
            </h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Resized in your browser to max 512px JPEG to save mobile data and local storage space.
            </p>

            <div className="mt-4">
              {character.referenceImageDataUrl ? (
                <div className="overflow-hidden rounded-[10px] border border-[#2A2A33] bg-[#0B0B0D]">
                  <img
                    src={character.referenceImageDataUrl}
                    alt={`${character.name || 'Character'} reference`}
                    className="max-h-64 w-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <div className="flex h-44 flex-col items-center justify-center rounded-[10px] border border-dashed border-[#2A2A33] bg-[#0B0B0D] px-4 text-center">
                  <ImageIcon className="h-7 w-7 text-[#A1A1AA]" aria-hidden="true" />
                  <p className="mt-2 text-xs text-[#A1A1AA]">
                    No reference image added yet
                  </p>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={character.locked || imageBusy}
                onClick={() => fileInputRef.current?.click()}
                className={secondaryBtnClass}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{imageBusy ? 'Resizing...' : 'Upload image'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                aria-label="Upload character reference image"
                onChange={handleImageUpload}
              />
              {character.referenceImageDataUrl ? (
                <button
                  type="button"
                  disabled={character.locked}
                  onClick={() =>
                    onUpdateCharacter({ referenceImageDataUrl: null })
                  }
                  className={secondaryBtnClass}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              ) : null}
            </div>
          </section>

          <section className={cardClass} aria-labelledby="lock-block-heading">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="lock-block-heading"
                className="text-base font-semibold text-[#F4F4F5]"
              >
                Lock block preview
              </h2>
              <button
                type="button"
                onClick={() => onCopy(lockBlock, 'Character lock block')}
                className={secondaryBtnClass}
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy</span>
              </button>
            </div>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              {character.locked
                ? 'Active: prepended automatically to every scene prompt.'
                : 'Currently unlocked: this block is hidden from scene prompts until you lock the character.'}
            </p>
            <pre className="mt-3 whitespace-pre-wrap break-words rounded-[10px] border border-[#2A2A33] bg-[#0B0B0D] p-3 font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[#E4E4E7]">
              {lockBlock}
            </pre>
          </section>
        </div>
      </div>

      <NextStepBar
        description="Next, review each scene card and copy ready-to-paste prompts with the lock block attached."
        label="Next: Scenes Board"
        onClick={onNext}
      />
    </div>
  );
}
