import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Clapperboard,
  Copy,
  GripVertical,
  Lock,
  Plus,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  AspectRatio,
  CAMERA_MOVES,
  CameraMove,
  Project,
  Scene,
} from '../types';
import { makeId } from '../utils/captions';
import { composeAllPrompts, composeScenePrompt } from '../utils/prompts';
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

interface ScenesScreenProps {
  project: Project;
  onUpdateScenes: (scenes: Scene[]) => void;
  onDeleteScene: (sceneId: string) => void;
  onCopy: (text: string, label: string) => void;
  onNext: () => void;
}

export function ScenesScreen({
  project,
  onUpdateScenes,
  onDeleteScene,
  onCopy,
  onNext,
}: ScenesScreenProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const scenes = [...project.scenes].sort((a, b) => a.order - b.order);
  const totalSec = scenes.reduce((sum, s) => sum + s.durationSec, 0);
  const targetSec = project.brief.durationSec;
  const durationDiff = totalSec - targetSec;

  const updateOne = (id: string, patch: Partial<Scene>) => {
    const next = scenes.map((s) => (s.id === id ? { ...s, ...patch } : s));
    onUpdateScenes(next);
  };

  const handleAdd = () => {
    const newScene: Scene = {
      id: makeId('scene'),
      order: scenes.length,
      title: `Scene ${scenes.length + 1}`,
      visualPrompt: '',
      voiceover: '',
      onScreenText: '',
      camera: 'Static',
      durationSec: 6,
      aspectRatio: project.brief.aspectRatio,
    };
    onUpdateScenes([...scenes, newScene]);
  };

  const handleDuplicate = (scene: Scene) => {
    const idx = scenes.findIndex((s) => s.id === scene.id);
    const copy: Scene = {
      ...scene,
      id: makeId('scene'),
      title: `${scene.title} (Copy)`,
    };
    const next = [...scenes.slice(0, idx + 1), copy, ...scenes.slice(idx + 1)].map(
      (s, i) => ({ ...s, order: i })
    );
    onUpdateScenes(next);
  };

  const moveScene = (fromIndex: number, toIndex: number) => {
    if (
      toIndex < 0 ||
      toIndex >= scenes.length ||
      fromIndex === toIndex
    ) {
      return;
    }
    const next = [...scenes];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onUpdateScenes(next.map((s, i) => ({ ...s, order: i })));
  };

  return (
    <div>
      <ScreenHeader
        step="Step 3 of 6"
        title="Scenes Board"
        subtitle="Build and reorder each clip. Every composed prompt updates automatically when your character is locked or unlocked."
        actions={
          <>
            <button
              type="button"
              disabled={scenes.length === 0}
              onClick={() => onCopy(composeAllPrompts(project), 'All scene prompts')}
              className={secondaryBtnClass}
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copy all</span>
            </button>
            <button type="button" onClick={handleAdd} className={primaryBtnClass}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add scene</span>
            </button>
          </>
        }
      />

      {/* Summary Bar */}
      <div className={`${cardClass} mb-5 flex flex-wrap items-center justify-between gap-3`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm tabular-nums">
          <span className="font-medium text-[#F4F4F5]">
            Total: {totalSec}s / {targetSec}s target
          </span>
          <span aria-hidden="true" className="text-[#2A2A33]">·</span>
          <span className="text-xs text-[#A1A1AA]">
            {scenes.length} {scenes.length === 1 ? 'scene' : 'scenes'}
          </span>
          <span aria-hidden="true" className="text-[#2A2A33]">·</span>
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium ${
              project.character.locked ? 'text-[#22C55E]' : 'text-[#F97316]'
            }`}
          >
            {project.character.locked ? (
              <>
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lock block included</span>
              </>
            ) : (
              <>
                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lock block omitted</span>
              </>
            )}
          </span>
        </div>

        <p
          className={`text-xs font-medium tabular-nums ${
            durationDiff === 0
              ? 'text-[#22C55E]'
              : 'text-[#A1A1AA]'
          }`}
        >
          {durationDiff === 0
            ? 'Matches target duration'
            : durationDiff > 0
              ? `${durationDiff}s over target`
              : `${Math.abs(durationDiff)}s under target`}
        </p>
      </div>

      {scenes.length === 0 ? (
        <div className={`${cardClass} flex flex-col items-center justify-center py-12 text-center`}>
          <Clapperboard className="h-8 w-8 text-[#A1A1AA]" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-[#F4F4F5]">
            No scenes yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#A1A1AA]">
            Add a scene manually or generate scenes in Script Studio using Quick draft or Gemini.
          </p>
          <button
            type="button"
            onClick={handleAdd}
            className={`${primaryBtnClass} mt-5`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add first scene</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {scenes.map((scene, index) => {
            const composed = composeScenePrompt(scene, project.character);
            const isOverEight = scene.durationSec > 8;
            const isDropTarget = dragOverIndex === index && dragIndex !== index;

            return (
              <article
                key={scene.id}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverIndex !== index) setDragOverIndex(index);
                }}
                onDragLeave={() => {
                  if (dragOverIndex === index) setDragOverIndex(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIndex !== null && dragIndex !== index) {
                    moveScene(dragIndex, index);
                  }
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                className={`rounded-[12px] border bg-[#141418] p-4 sm:p-5 transition-colors ${
                  isDropTarget
                    ? 'border-[#D71920]'
                    : 'border-[#2A2A33]'
                }`}
              >
                {/* Header row */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2A33] pb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="hidden sm:flex h-8 w-6 cursor-grab items-center justify-center text-[#A1A1AA]"
                      aria-hidden="true"
                      title="Drag to reorder"
                    >
                      <GripVertical className="h-4 w-4" />
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-xs font-medium text-[#A1A1AA] tabular-nums">
                      Scene {index + 1}
                    </span>
                    {isOverEight ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#F97316]">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Over 8s limit for Flow clips</span>
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveScene(index, index - 1)}
                      aria-label={`Move scene ${index + 1} up`}
                      className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#2A2A33] bg-[#1C1C22] text-[#F4F4F5] hover:bg-[#26262F] disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={index === scenes.length - 1}
                      onClick={() => moveScene(index, index + 1)}
                      aria-label={`Move scene ${index + 1} down`}
                      className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#2A2A33] bg-[#1C1C22] text-[#F4F4F5] hover:bg-[#26262F] disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(scene)}
                      aria-label={`Duplicate scene ${index + 1}`}
                      className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#2A2A33] bg-[#1C1C22] text-[#F4F4F5] hover:bg-[#26262F]"
                    >
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteScene(scene.id)}
                      aria-label={`Delete scene ${index + 1}`}
                      className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#2A2A33] bg-[#1C1C22] text-[#A1A1AA] hover:border-[#D71920]/60 hover:text-[#F4F4F5]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Fields */}
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2 lg:col-span-2">
                    <Field label="Title" htmlFor={`scene-title-${scene.id}`}>
                      <input
                        id={`scene-title-${scene.id}`}
                        type="text"
                        value={scene.title}
                        onChange={(e) =>
                          updateOne(scene.id, { title: e.target.value })
                        }
                        className={inputBaseClass}
                      />
                    </Field>
                  </div>

                  <Field label="Camera" htmlFor={`scene-camera-${scene.id}`}>
                    <select
                      id={`scene-camera-${scene.id}`}
                      value={scene.camera}
                      onChange={(e) =>
                        updateOne(scene.id, {
                          camera: e.target.value as CameraMove,
                        })
                      }
                      className={inputBaseClass}
                    >
                      {CAMERA_MOVES.map((cam) => (
                        <option key={cam} value={cam}>
                          {cam}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Duration (s)" htmlFor={`scene-dur-${scene.id}`}>
                      <input
                        id={`scene-dur-${scene.id}`}
                        type="number"
                        min={1}
                        max={30}
                        value={scene.durationSec}
                        onChange={(e) => {
                          const raw = Number(e.target.value);
                          const clamped = Number.isFinite(raw)
                            ? Math.max(1, Math.min(30, Math.round(raw)))
                            : 1;
                          updateOne(scene.id, { durationSec: clamped });
                        }}
                        className={`${inputBaseClass} tabular-nums`}
                      />
                    </Field>

                    <Field label="Ratio" htmlFor={`scene-ratio-${scene.id}`}>
                      <select
                        id={`scene-ratio-${scene.id}`}
                        value={scene.aspectRatio}
                        onChange={(e) =>
                          updateOne(scene.id, {
                            aspectRatio: e.target.value as AspectRatio,
                          })
                        }
                        className={inputBaseClass}
                      >
                        <option value="9:16">9:16</option>
                        <option value="16:9">16:9</option>
                        <option value="1:1">1:1</option>
                      </select>
                    </Field>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-4">
                    <Field
                      label="Visual prompt (action in the shot)"
                      htmlFor={`scene-visual-${scene.id}`}
                    >
                      <textarea
                        id={`scene-visual-${scene.id}`}
                        rows={2}
                        value={scene.visualPrompt}
                        onChange={(e) =>
                          updateOne(scene.id, { visualPrompt: e.target.value })
                        }
                        placeholder="Describe what the character does in this clip"
                        className={textareaBaseClass}
                      />
                    </Field>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-2">
                    <Field
                      label="Voiceover line"
                      htmlFor={`scene-vo-${scene.id}`}
                    >
                      <textarea
                        id={`scene-vo-${scene.id}`}
                        rows={2}
                        value={scene.voiceover}
                        onChange={(e) =>
                          updateOne(scene.id, { voiceover: e.target.value })
                        }
                        placeholder="Exact spoken words for this scene"
                        className={textareaBaseClass}
                      />
                    </Field>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-2">
                    <Field
                      label="On-screen text (editor overlay)"
                      htmlFor={`scene-ost-${scene.id}`}
                    >
                      <input
                        id={`scene-ost-${scene.id}`}
                        type="text"
                        value={scene.onScreenText}
                        onChange={(e) =>
                          updateOne(scene.id, { onScreenText: e.target.value })
                        }
                        placeholder="Short caption cue to add in CapCut"
                        className={inputBaseClass}
                      />
                    </Field>
                  </div>
                </div>

                {/* Composed Prompt */}
                <div className="mt-4 border-t border-[#2A2A33] pt-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#D4D4D8]">
                      Composed prompt
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onCopy(composed, `Scene ${index + 1} prompt`)
                      }
                      className={secondaryBtnClass}
                    >
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy prompt</span>
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap break-words rounded-[10px] border border-[#2A2A33] bg-[#0B0B0D] p-3 font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[#E4E4E7]">
                    {composed}
                  </pre>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <NextStepBar
        description="Next, check your voiceover pacing against each scene's duration."
        label="Next: Voice"
        onClick={onNext}
      />
    </div>
  );
}
