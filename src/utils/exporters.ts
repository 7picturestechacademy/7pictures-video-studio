import JSZip from 'jszip';
import { Project } from '../types';
import { buildSrt } from './captions';
import { composeAllPrompts } from './prompts';

export function slugifyFilename(title: string): string {
  const clean = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return clean || '7pictures-project';
}

export function buildScriptTxt(project: Project): string {
  const lines = [
    `7PICTURES VIDEO STUDIO — SCRIPT`,
    `Project: ${project.title}`,
    `Niche: ${project.brief.niche || 'Not set'} | Tone: ${project.brief.tone} | Target: ${project.brief.durationSec}s | Ratio: ${project.brief.aspectRatio} | Language: ${project.brief.language}`,
    '',
    'HOOK',
    project.script.hook.trim() || '(empty)',
    '',
    'FULL SCRIPT',
    project.script.fullScript.trim() || '(empty)',
    '',
    'SCENE BREAKDOWN',
    project.script.sceneBreakdown.trim() || '(empty)',
    '',
    'SHOT LIST',
    project.script.shotList.length > 0
      ? project.script.shotList.map((item, i) => `${i + 1}. ${item}`).join('\n')
      : '(empty)',
    '',
    'ON-SCREEN TEXT',
    project.script.onScreenText.length > 0
      ? project.script.onScreenText.map((item, i) => `${i + 1}. ${item}`).join('\n')
      : '(empty)',
    '',
    'Note: This file is a planning script and contains no video file.',
  ];
  return lines.join('\n');
}

export function buildPromptsTxt(project: Project): string {
  const header = [
    `7PICTURES VIDEO STUDIO — SCENE PROMPTS`,
    `Project: ${project.title}`,
    `Character Lock: ${project.character.locked ? 'LOCKED' : 'UNLOCKED'}`,
    `Reminder: A seed and text do not guarantee consistency. Attach the same reference image in Flow for every scene.`,
    '',
    '========================================',
    '',
  ].join('\n');
  return header + composeAllPrompts(project) + '\n';
}

export function buildVoiceoverTxt(project: Project): string {
  const sorted = [...project.scenes].sort((a, b) => a.order - b.order);
  const lines = [
    `7PICTURES VIDEO STUDIO — VOICEOVER SCRIPT`,
    `Project: ${project.title}`,
    `Style: ${project.voice.style}`,
    `Pace: ${project.voice.paceWps.toFixed(1)} words per second`,
    `Language: ${project.voice.language}`,
    `Accent notes: ${project.voice.accentNotes.trim() || 'None'}`,
    '',
    '----------------------------------------',
    '',
  ];

  if (sorted.length === 0) {
    lines.push('No scenes added yet.');
  } else {
    sorted.forEach((scene, i) => {
      const words = scene.voiceover
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
      const budget = Math.floor(scene.durationSec * project.voice.paceWps);
      lines.push(
        `Scene ${i + 1}: ${scene.title} (${scene.durationSec}s · ${words}/${budget} words)`
      );
      lines.push(scene.voiceover.trim() || '(no voiceover line)');
      lines.push('');
    });
  }

  return lines.join('\n');
}

export function buildCharacterTxt(project: Project): string {
  const c = project.character;
  return [
    `7PICTURES VIDEO STUDIO — CHARACTER SHEET`,
    `Project: ${project.title}`,
    `Status: ${c.locked ? 'LOCKED' : 'UNLOCKED'}`,
    `Seed: ${c.seed}`,
    '',
    `Name: ${c.name || '(not set)'}`,
    `Age: ${c.age || '(not set)'}`,
    `Appearance: ${c.appearance || '(not set)'}`,
    `Outfit: ${c.outfit || '(not set)'}`,
    `Voice traits: ${c.voiceTraits || '(not set)'}`,
    `Key prop: ${c.keyProp || '(not set)'}`,
    `Setting: ${c.setting || '(not set)'}`,
    `Reference-image notes: ${c.referenceNotes || '(not set)'}`,
    `Reference image saved: ${c.referenceImageDataUrl ? 'Yes (stored inside character.json / project.json)' : 'No'}`,
    '',
    'Note: A seed and text do not guarantee consistency; attach the same reference image in Flow for every scene.',
  ].join('\n');
}

export function buildCharacterJson(project: Project): string {
  return JSON.stringify(project.character, null, 2);
}

export function buildProjectJson(project: Project): string {
  return JSON.stringify(project, null, 2);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(
  content: string,
  filename: string,
  mime = 'text/plain;charset=utf-8'
): void {
  const blob = new Blob([content], { type: mime });
  downloadBlob(blob, filename);
}

export async function downloadProjectZip(project: Project): Promise<void> {
  const zip = new JSZip();
  zip.file('script.txt', buildScriptTxt(project));
  zip.file('prompts.txt', buildPromptsTxt(project));
  zip.file('voiceover.txt', buildVoiceoverTxt(project));
  zip.file('captions.srt', buildSrt(project.captions.lines));
  zip.file('character.txt', buildCharacterTxt(project));
  zip.file('character.json', buildCharacterJson(project));
  zip.file('project.json', buildProjectJson(project));

  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, `${slugifyFilename(project.title)}-pack.zip`);
}
