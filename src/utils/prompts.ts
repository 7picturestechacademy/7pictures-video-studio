import {
  AspectRatio,
  Brief,
  CAMERA_MOVES,
  CameraMove,
  CharacterSheet,
  Project,
  Scene,
} from '../types';
import { makeId } from './captions';

export function buildCharacterLockBlock(character: CharacterSheet): string {
  const parts: string[] = [];

  const identityParts: string[] = [];
  if (character.name.trim()) identityParts.push(character.name.trim());
  if (character.age.trim()) identityParts.push(`age ${character.age.trim()}`);
  if (identityParts.length > 0) {
    parts.push(`CHARACTER LOCK: ${identityParts.join(', ')}.`);
  } else {
    parts.push('CHARACTER LOCK.');
  }

  if (character.appearance.trim()) {
    parts.push(`Appearance: ${character.appearance.trim()}.`);
  }
  if (character.outfit.trim()) {
    parts.push(`Outfit: ${character.outfit.trim()}.`);
  }
  if (character.keyProp.trim()) {
    parts.push(`Key prop: ${character.keyProp.trim()}.`);
  }
  if (character.setting.trim()) {
    parts.push(`Setting: ${character.setting.trim()}.`);
  }
  if (character.referenceNotes.trim()) {
    parts.push(`Reference: ${character.referenceNotes.trim()}.`);
  }
  if (Number.isFinite(character.seed)) {
    parts.push(`Consistency seed: ${character.seed}.`);
  }

  parts.push(
    'Keep face, hair, skin tone, body, outfit, prop, room and lighting identical to the attached reference image.'
  );

  return parts.join(' ');
}

export function composeScenePrompt(
  scene: Scene,
  character: CharacterSheet
): string {
  const segments: string[] = [];

  if (character.locked) {
    segments.push(buildCharacterLockBlock(character));
  }

  const action = scene.visualPrompt.trim();
  if (action) {
    segments.push(`Action: ${action.endsWith('.') ? action : action + '.'}`);
  }

  segments.push(`Camera: ${scene.camera}.`);
  segments.push(`Aspect ratio: ${scene.aspectRatio}.`);
  segments.push(`Duration: ${scene.durationSec} seconds.`);
  segments.push('Constraints: no on-screen text, no watermark, no extra people.');

  return segments.join(' ');
}

export function composeAllPrompts(project: Project): string {
  const sorted = [...project.scenes].sort((a, b) => a.order - b.order);
  if (sorted.length === 0) return 'No scenes added yet.';
  return sorted
    .map((scene, idx) => {
      return [
        `Scene ${idx + 1}: ${scene.title} (${scene.durationSec}s, ${scene.aspectRatio}, ${scene.camera})`,
        composeScenePrompt(scene, project.character),
        scene.voiceover.trim() ? `Voiceover: "${scene.voiceover.trim()}"` : '',
        scene.onScreenText.trim() ? `On-screen text: "${scene.onScreenText.trim()}"` : '',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n---\n\n');
}

export function buildGeminiMasterPrompt(project: Project): string {
  const { brief, character } = project;
  const charLines = [
    character.name && `Name: ${character.name}`,
    character.age && `Age: ${character.age}`,
    character.appearance && `Appearance: ${character.appearance}`,
    character.outfit && `Outfit: ${character.outfit}`,
    character.voiceTraits && `Voice traits: ${character.voiceTraits}`,
    character.keyProp && `Key prop: ${character.keyProp}`,
    character.setting && `Setting: ${character.setting}`,
    character.referenceNotes && `Reference notes: ${character.referenceNotes}`,
  ]
    .filter(Boolean)
    .join('\n');

  const minScenes = Math.ceil(brief.durationSec / 8);

  return `You are writing a short vertical-friendly video script for a beginner creator in Nigeria.

Brief:
- Project title: ${project.title}
- Idea: ${brief.idea || '(describe a clear everyday creator topic)'}
- Niche: ${brief.niche || 'general education'}
- Tone: ${brief.tone}
- Language: ${brief.language}
- Target duration: ${brief.durationSec} seconds total
- Aspect ratio: ${brief.aspectRatio}

Character sheet:
${charLines || '(no character filled in yet; keep one consistent presenter)'}

Rules:
- Return ONLY valid JSON. Do not add markdown commentary before or after.
- No emojis.
- Every scene must be 8 seconds or less (durationSec integer between 1 and 8).
- Use at least ${minScenes} scenes so the sum of all scene durationSec values equals exactly ${brief.durationSec}.
- Write natural, clear ${brief.language} suitable for mobile viewers.
- Do not make income guarantees, get-rich claims, or virality promises.
- Keep visualPrompt focused on clear physical action for AI video generation (no on-screen text requests inside visualPrompt).
- For camera, choose from: ${CAMERA_MOVES.join(', ')}.

Required JSON schema:
{
  "hook": "string",
  "fullScript": "string",
  "shotList": ["string"],
  "onScreenText": ["string"],
  "scenes": [
    {
      "title": "string",
      "visualPrompt": "string",
      "voiceover": "string",
      "onScreenText": "string",
      "camera": "Static | Slow push-in | Pull-out | Pan left | Pan right | Tilt | Tracking | Handheld | Close-up",
      "durationSec": 6
    }
  ]
}`;
}

export interface ParsedGeminiReply {
  hook: string;
  fullScript: string;
  shotList: string[];
  onScreenText: string[];
  scenes: Scene[];
}

export function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenced) return fenced[1].trim();
  return trimmed;
}

function normalizeCamera(cam: unknown): CameraMove {
  if (typeof cam === 'string') {
    const match = CAMERA_MOVES.find(
      (c) => c.toLowerCase() === cam.trim().toLowerCase()
    );
    if (match) return match;
  }
  return 'Static';
}

export function parseGeminiReply(
  raw: string,
  targetRatio: AspectRatio
): { ok: true; data: ParsedGeminiReply } | { ok: false; error: string } {
  const cleaned = stripCodeFences(raw);
  if (!cleaned) {
    return { ok: false, error: 'Paste the JSON reply before importing.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return {
      ok: false,
      error:
        'Could not parse JSON. Make sure you copied only the JSON reply without extra text.',
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Reply must be a JSON object.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (typeof obj.hook !== 'string' || !obj.hook.trim()) {
    return { ok: false, error: 'Missing required string field: hook.' };
  }
  if (typeof obj.fullScript !== 'string' || !obj.fullScript.trim()) {
    return { ok: false, error: 'Missing required string field: fullScript.' };
  }
  if (!Array.isArray(obj.shotList)) {
    return { ok: false, error: 'Missing required array field: shotList.' };
  }
  if (!Array.isArray(obj.onScreenText)) {
    return { ok: false, error: 'Missing required array field: onScreenText.' };
  }
  if (!Array.isArray(obj.scenes) || obj.scenes.length === 0) {
    return { ok: false, error: 'Missing non-empty array field: scenes.' };
  }

  const scenes: Scene[] = [];
  for (let i = 0; i < obj.scenes.length; i++) {
    const item = obj.scenes[i];
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { ok: false, error: `Scene ${i + 1} must be an object.` };
    }
    const s = item as Record<string, unknown>;
    const title = typeof s.title === 'string' && s.title.trim() ? s.title.trim() : `Scene ${i + 1}`;
    const visualPrompt = typeof s.visualPrompt === 'string' ? s.visualPrompt.trim() : '';
    const voiceover = typeof s.voiceover === 'string' ? s.voiceover.trim() : '';
    const onScreenText = typeof s.onScreenText === 'string' ? s.onScreenText.trim() : '';
    const durationNum = Number(s.durationSec);
    if (!Number.isFinite(durationNum) || durationNum < 1 || durationNum > 30) {
      return {
        ok: false,
        error: `Scene ${i + 1} durationSec must be a number between 1 and 30.`,
      };
    }

    scenes.push({
      id: makeId('scene'),
      order: i,
      title,
      visualPrompt,
      voiceover,
      onScreenText,
      camera: normalizeCamera(s.camera),
      durationSec: Math.round(durationNum),
      aspectRatio: targetRatio,
    });
  }

  return {
    ok: true,
    data: {
      hook: obj.hook.trim(),
      fullScript: obj.fullScript.trim(),
      shotList: obj.shotList.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map((x) => x.trim()),
      onScreenText: obj.onScreenText.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map((x) => x.trim()),
      scenes,
    },
  };
}

function splitDurationIntoChunks(totalSec: number, count: number): number[] {
  const base = Math.floor(totalSec / count);
  const remainder = totalSec % count;
  const durations = Array.from({ length: count }, (_, i) => base + (i < remainder ? 1 : 0));
  // Ensure none exceed 8 seconds by expanding if needed.
  if (durations.some((d) => d > 8)) {
    return splitDurationIntoChunks(totalSec, Math.ceil(totalSec / 8));
  }
  return durations;
}

export function buildQuickDraft(
  brief: Brief,
  title: string
): {
  hook: string;
  fullScript: string;
  sceneBreakdown: string;
  shotList: string[];
  onScreenText: string[];
  scenes: Scene[];
} | null {
  if (brief.language !== 'English' && brief.language !== 'Nigerian Pidgin') {
    return null;
  }

  const topic = brief.idea.trim() || title.trim() || 'your core idea';
  const niche = brief.niche.trim() || 'content creation';
  const isPidgin = brief.language === 'Nigerian Pidgin';

  const beats = isPidgin
    ? [
        {
          title: 'Hook',
          camera: 'Slow push-in' as CameraMove,
          visual: `Presenter looks directly at the camera with calm focus while introducing ${topic}.`,
          voice: `Stop small. Most people wey dey do ${niche} dey miss this one thing about ${topic}.`,
          text: `Wait: check ${topic}`,
        },
        {
          title: 'Problem',
          camera: 'Static' as CameraMove,
          visual: 'Presenter pauses, raises one hand slightly to show the common mistake.',
          voice: `We dey rush straight to the tip, but the viewer never even understand why e matter.`,
          text: 'The common mistake',
        },
        {
          title: 'Turn',
          camera: 'Close-up' as CameraMove,
          visual: 'Presenter picks up the key prop or leans closer toward the camera to signal the shift.',
          voice:
            brief.tone === 'Faith-based'
              ? `When we slow down and stay faithful to the message, clarity go follow naturally.`
              : `The moment you simplify ${topic} to one clear picture, everything go click.`,
          text: 'One clear picture',
        },
        {
          title: 'Lesson',
          camera: 'Static' as CameraMove,
          visual: 'Presenter gestures calmly toward the table and counts two short points on fingers.',
          voice: `Start with the real problem. End with one small step person fit try today.`,
          text: 'One step to try today',
        },
        {
          title: 'Call to action',
          camera: 'Pull-out' as CameraMove,
          visual: 'Presenter nods once with a steady, welcoming expression as the shot settles.',
          voice:
            brief.tone === 'Sales'
              ? `If this fit help your work, check the link or send message for details.`
              : `Save this draft for your next video, and test am on one clip this week.`,
          text: 'Save and try this',
        },
      ]
    : [
        {
          title: 'Hook',
          camera: 'Slow push-in' as CameraMove,
          visual: `Presenter looks directly at the lens, calm and focused, introducing ${topic}.`,
          voice:
            brief.tone === 'Funny'
              ? `If your ${niche} video sounds like a lecture nobody asked for, let us fix ${topic}.`
              : `Here is the part of ${topic} most beginners in ${niche} skip.`,
          text: `Fix ${topic}`,
        },
        {
          title: 'Problem',
          camera: 'Static' as CameraMove,
          visual: 'Presenter pauses and sets a notebook or prop down to mark the mistake.',
          voice: `We pack too many ideas into one short clip, so the viewer forgets the main point.`,
          text: 'Too many ideas at once',
        },
        {
          title: 'Turn',
          camera: 'Close-up' as CameraMove,
          visual: 'Closer framing on the presenter holding the key prop steady in warm room light.',
          voice:
            brief.tone === 'Faith-based'
              ? `A steady, honest message speaks louder than noise. Keep it grounded and clear.`
              : `Pick one promise at the start and let every second serve that single idea.`,
          text: 'One promise per video',
        },
        {
          title: 'Lesson',
          camera: 'Static' as CameraMove,
          visual: 'Presenter calmly shows two fingers to summarise the simple structure.',
          voice: `Show the friction first, give one clear step, and cut every extra sentence.`,
          text: 'Cut every extra line',
        },
        {
          title: 'Call to action',
          camera: 'Pull-out' as CameraMove,
          visual: 'Presenter nods calmly while holding eye contact as the camera eases back.',
          voice:
            brief.tone === 'Sales'
              ? `If you want help putting this into practice, reach out using the contact details.`
              : `Save this outline for your next shoot and test it on one short video.`,
          text: 'Save for your next shoot',
        },
      ];

  const desiredCount = Math.max(5, Math.ceil(brief.durationSec / 8));
  const durations = splitDurationIntoChunks(brief.durationSec, desiredCount);

  const scenes: Scene[] = durations.map((dur, idx) => {
    const beat = beats[idx % beats.length];
    const partLabel = idx >= beats.length ? `${beat.title} (${idx + 1})` : beat.title;
    return {
      id: makeId('scene'),
      order: idx,
      title: partLabel,
      visualPrompt: beat.visual,
      voiceover:
        idx >= beats.length
          ? isPidgin
            ? `Keep am simple and tie this part back to ${topic}.`
            : `Keep it concise and tie this moment back to ${topic}.`
          : beat.voice,
      onScreenText: beat.text,
      camera: beat.camera,
      durationSec: dur,
      aspectRatio: brief.aspectRatio,
    };
  });

  const hook = scenes[0].voiceover;
  const fullScript = scenes.map((s) => `[${s.title} - ${s.durationSec}s]\n${s.voiceover}`).join('\n\n');
  const sceneBreakdown = scenes
    .map((s, i) => `${i + 1}. ${s.title} (${s.durationSec}s, ${s.camera}): ${s.visualPrompt}`)
    .join('\n');
  const shotList = scenes.map((s, i) => `Shot ${i + 1} (${s.camera}, ${s.durationSec}s): ${s.visualPrompt}`);
  const onScreenText = scenes.map((s) => s.onScreenText);

  return {
    hook,
    fullScript,
    sceneBreakdown,
    shotList,
    onScreenText,
    scenes,
  };
}
