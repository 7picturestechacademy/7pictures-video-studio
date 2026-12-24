import {
  AspectRatio,
  EXPORT_PRESETS,
  Project,
  SCHEMA_VERSION,
  STORAGE_KEY,
  WorkspacePayload,
} from '../types';
import {
  computeSceneSignature,
  generateCaptionsForScenes,
  makeId,
} from './captions';

export function createSampleProject(): Project {
  const now = new Date().toISOString();
  const s1Id = 'scene_ada_1';
  const s2Id = 'scene_ada_2';
  const s3Id = 'scene_ada_3';

  const scenes = [
    {
      id: s1Id,
      order: 0,
      title: 'The promise',
      visualPrompt:
        'Ada sits at the wooden desk, opens the brown notebook to page one, looks calmly at the camera, and speaks.',
      voiceover: 'Your story starts with a promise.',
      onScreenText: 'Start with a promise',
      camera: 'Slow push-in' as const,
      durationSec: 8,
      aspectRatio: '9:16' as AspectRatio,
    },
    {
      id: s2Id,
      order: 1,
      title: 'The drift',
      visualPrompt:
        'Ada flips steadily to the last page of the brown notebook, glances down, then raises her eyebrows slightly toward the camera.',
      voiceover: 'But your ending talks about something else.',
      onScreenText: 'Ending forgot page one',
      camera: 'Static' as const,
      durationSec: 8,
      aspectRatio: '9:16' as AspectRatio,
    },
    {
      id: s3Id,
      order: 2,
      title: 'The return',
      visualPrompt:
        'Ada turns back to page one of the brown notebook, rests her hand on the open page, and delivers the final line with warmth.',
      voiceover: 'End where you began, and show what changed.',
      onScreenText: 'Show what changed',
      camera: 'Close-up' as const,
      durationSec: 8,
      aspectRatio: '9:16' as AspectRatio,
    },
  ];

  const captionLines = generateCaptionsForScenes(scenes, 6);

  return {
    id: 'proj_sample_ada',
    title: 'Your ending forgot the beginning',
    createdAt: now,
    updatedAt: now,
    brief: {
      idea: 'Why short stories feel unsatisfying when the ending does not connect back to the opening promise.',
      niche: 'storytelling',
      tone: 'Teaching',
      durationSec: 25,
      language: 'English',
      aspectRatio: '9:16',
    },
    script: {
      hook: 'Your story starts with a promise.',
      fullScript:
        '[The promise - 8s]\nYour story starts with a promise.\n\n[The drift - 8s]\nBut your ending talks about something else.\n\n[The return - 8s]\nEnd where you began, and show what changed.',
      sceneBreakdown:
        '1. The promise (8s, Slow push-in): Ada opens the brown notebook to page one.\n2. The drift (8s, Static): Ada flips to the last page to show the disconnect.\n3. The return (8s, Close-up): Ada returns to page one and closes the loop.',
      shotList: [
        'Shot 1 (Slow push-in, 8s): Medium shot of Ada opening the brown notebook at the wooden desk.',
        'Shot 2 (Static, 8s): Ada flips to the last page and reacts subtly to the mismatch.',
        'Shot 3 (Close-up, 8s): Ada returns to page one and speaks directly to camera.',
      ],
      onScreenText: [
        'Start with a promise',
        'Ending forgot page one',
        'Show what changed',
      ],
      isTemplateDraft: false,
    },
    character: {
      name: 'Ada',
      age: '27',
      appearance: 'Nigerian story coach, short natural hair, warm calm expression',
      outfit: 'Plain red blouse, black trousers',
      voiceTraits: 'Clear, steady, warm teaching delivery',
      keyProp: 'A brown notebook',
      setting: 'Small warm-lit room with a wooden desk',
      referenceNotes: 'Keep warm key light on the left side of Ada and wooden desk visible',
      referenceImageDataUrl: null,
      seed: 482719,
      locked: true,
    },
    scenes,
    voice: {
      style: 'Warm teacher',
      paceWps: 2.5,
      language: 'English',
      accentNotes: 'Natural Nigerian English, unhurried pauses after each sentence.',
    },
    captions: {
      preset: 'Teacher',
      font: 'Inter',
      sizePx: 22,
      textColor: '#F4F4F5',
      position: 'lower third',
      maxWordsPerLine: 6,
      lines: captionLines,
      manuallyEdited: false,
      sceneSignature: computeSceneSignature(scenes),
    },
    exportSettings: {
      presetId: 'tiktok',
      checklist: {
        resolution: false,
        safeMargins: false,
        captionsProofread: false,
        sameCharacter: false,
        audioClear: false,
        callToAction: false,
        watchedStartToFinish: false,
        rightsConfirmed: false,
      },
    },
  };
}

export function createBlankProject(title = 'Untitled video'): Project {
  const now = new Date().toISOString();
  return {
    id: makeId('proj'),
    title,
    createdAt: now,
    updatedAt: now,
    brief: {
      idea: '',
      niche: '',
      tone: 'Teaching',
      durationSec: 30,
      language: 'English',
      aspectRatio: '9:16',
    },
    script: {
      hook: '',
      fullScript: '',
      sceneBreakdown: '',
      shotList: [],
      onScreenText: [],
      isTemplateDraft: false,
    },
    character: {
      name: '',
      age: '',
      appearance: '',
      outfit: '',
      voiceTraits: '',
      keyProp: '',
      setting: '',
      referenceNotes: '',
      referenceImageDataUrl: null,
      seed: Math.floor(100000 + Math.random() * 899999),
      locked: false,
    },
    scenes: [],
    voice: {
      style: 'Warm teacher',
      paceWps: 2.5,
      language: 'English',
      accentNotes: '',
    },
    captions: {
      preset: 'Clean',
      font: 'Inter',
      sizePx: 20,
      textColor: '#F4F4F5',
      position: 'lower third',
      maxWordsPerLine: 6,
      lines: [],
      manuallyEdited: false,
      sceneSignature: '',
    },
    exportSettings: {
      presetId: 'tiktok',
      checklist: {
        resolution: false,
        safeMargins: false,
        captionsProofread: false,
        sameCharacter: false,
        audioClear: false,
        callToAction: false,
        watchedStartToFinish: false,
        rightsConfirmed: false,
      },
    },
  };
}

export function duplicateProject(source: Project): Project {
  const now = new Date().toISOString();
  const cloned = JSON.parse(JSON.stringify(source)) as Project;
  cloned.id = makeId('proj');
  cloned.title = `${source.title} (Copy)`;
  cloned.createdAt = now;
  cloned.updatedAt = now;
  const idMap = new Map<string, string>();
  cloned.scenes = cloned.scenes.map((scene, idx) => {
    const newId = makeId('scene');
    idMap.set(scene.id, newId);
    return { ...scene, id: newId, order: idx };
  });
  cloned.captions.lines = cloned.captions.lines.map((line) => ({
    ...line,
    id: makeId('cap'),
    sceneId: idMap.get(line.sceneId) ?? line.sceneId,
  }));
  cloned.captions.sceneSignature = computeSceneSignature(cloned.scenes);
  return cloned;
}

export interface LoadResult {
  workspace: WorkspacePayload;
  corrupt: boolean;
  error: string | null;
}

function isValidProjectShape(item: unknown): item is Project {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  const p = item as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.title === 'string' &&
    p.brief !== null &&
    typeof p.brief === 'object' &&
    p.character !== null &&
    typeof p.character === 'object' &&
    Array.isArray(p.scenes)
  );
}

export function loadWorkspace(): LoadResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const sample = createSampleProject();
      const workspace: WorkspacePayload = {
        schemaVersion: SCHEMA_VERSION,
        activeProjectId: sample.id,
        projects: [sample],
      };
      return { workspace, corrupt: false, error: null };
    }

    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        workspace: {
          schemaVersion: SCHEMA_VERSION,
          activeProjectId: null,
          projects: [],
        },
        corrupt: true,
        error:
          'Saved data under 7pvs.v1 could not be read. Your existing data was left untouched so you can back it up or clear it in Settings.',
      };
    }

    const obj = parsed as Partial<WorkspacePayload>;
    if (!Array.isArray(obj.projects) || !obj.projects.every(isValidProjectShape)) {
      return {
        workspace: {
          schemaVersion: SCHEMA_VERSION,
          activeProjectId: null,
          projects: [],
        },
        corrupt: true,
        error:
          'Saved projects appear damaged or from an unsupported format. Existing data was not overwritten.',
      };
    }

    const activeId =
      typeof obj.activeProjectId === 'string' &&
      obj.projects.some((p) => p.id === obj.activeProjectId)
        ? obj.activeProjectId
        : obj.projects[0]?.id ?? null;

    return {
      workspace: {
        schemaVersion: SCHEMA_VERSION,
        activeProjectId: activeId,
        projects: obj.projects,
      },
      corrupt: false,
      error: null,
    };
  } catch (err) {
    return {
      workspace: {
        schemaVersion: SCHEMA_VERSION,
        activeProjectId: null,
        projects: [],
      },
      corrupt: true,
      error:
        err instanceof Error
          ? `Could not access browser storage: ${err.message}`
          : 'Could not read saved data from browser storage.',
    };
  }
}

export function saveWorkspace(
  workspace: WorkspacePayload
): { ok: true; bytes: number } | { ok: false; error: string } {
  try {
    const serialized = JSON.stringify({
      ...workspace,
      schemaVersion: SCHEMA_VERSION,
    });
    window.localStorage.setItem(STORAGE_KEY, serialized);
    return { ok: true, bytes: serialized.length * 2 };
  } catch (err) {
    if (
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED')
    ) {
      return {
        ok: false,
        error:
          'Browser storage is full. Remove a reference image, delete an old project, or export a JSON backup.',
      };
    }
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Could not save to browser storage: ${err.message}`
          : 'Could not save changes locally.',
    };
  }
}

export function getStorageStats(): { keyBytes: number; totalBytes: number } {
  let keyBytes = 0;
  let totalBytes = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key) continue;
      const val = window.localStorage.getItem(key) ?? '';
      const bytes = (key.length + val.length) * 2;
      totalBytes += bytes;
      if (key === STORAGE_KEY) keyBytes = bytes;
    }
  } catch {
    return { keyBytes: 0, totalBytes: 0 };
  }
  return { keyBytes, totalBytes };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function readRawStorageValue(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function clearAppStorage(): boolean {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function exportBackupJson(projects: Project[]): string {
  return JSON.stringify(
    {
      app: '7Pictures Video Studio',
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      projects,
    },
    null,
    2
  );
}

export function validateAndParseBackup(
  raw: string
): { ok: true; projects: Project[] } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'The selected file is not valid JSON.' };
  }

  let candidateList: unknown;
  if (Array.isArray(parsed)) {
    candidateList = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.projects)) {
      candidateList = obj.projects;
    } else if (isValidProjectShape(obj)) {
      candidateList = [obj];
    }
  }

  if (!Array.isArray(candidateList) || candidateList.length === 0) {
    return {
      ok: false,
      error: 'No valid projects were found in this backup file.',
    };
  }

  const normalized: Project[] = [];
  for (const item of candidateList) {
    if (!isValidProjectShape(item)) {
      return {
        ok: false,
        error: 'One or more projects in the backup file are missing required fields.',
      };
    }
    const base = createBlankProject(item.title);
    const merged: Project = {
      ...base,
      ...item,
      brief: { ...base.brief, ...(item.brief ?? {}) },
      script: { ...base.script, ...(item.script ?? {}) },
      character: { ...base.character, ...(item.character ?? {}) },
      voice: { ...base.voice, ...(item.voice ?? {}) },
      captions: { ...base.captions, ...(item.captions ?? {}) },
      exportSettings: {
        presetId:
          item.exportSettings &&
          EXPORT_PRESETS.some((p) => p.id === item.exportSettings.presetId)
            ? item.exportSettings.presetId
            : base.exportSettings.presetId,
        checklist: {
          ...base.exportSettings.checklist,
          ...(item.exportSettings?.checklist ?? {}),
        },
      },
    };
    const copy = duplicateProject(merged);
    copy.title = `${item.title} (Restored)`;
    normalized.push(copy);
  }

  return { ok: true, projects: normalized };
}
