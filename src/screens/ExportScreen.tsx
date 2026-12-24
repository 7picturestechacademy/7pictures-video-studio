import { useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Check,
  Download,
  Maximize2,
} from 'lucide-react';
import {
  AspectRatio,
  CHECKLIST_ITEMS,
  EXPORT_PRESETS,
  ExportChecklist,
  ExportPresetId,
  Project,
} from '../types';
import { buildSrt } from '../utils/captions';
import {
  buildCharacterJson,
  buildCharacterTxt,
  buildProjectJson,
  buildPromptsTxt,
  buildScriptTxt,
  buildVoiceoverTxt,
  downloadProjectZip,
  downloadText,
  slugifyFilename,
} from '../utils/exporters';
import {
  cardClass,
  NextStepBar,
  primaryBtnClass,
  ScreenHeader,
  secondaryBtnClass,
} from '../components/UiControls';

interface ExportScreenProps {
  project: Project;
  onSelectPreset: (presetId: ExportPresetId) => void;
  onApplyRatioToAllScenes: (ratio: AspectRatio) => void;
  onToggleChecklist: (key: keyof ExportChecklist) => void;
  onNotify: (message: string, kind?: 'success' | 'warning' | 'info') => void;
  onNext: () => void;
}

export function ExportScreen({
  project,
  onSelectPreset,
  onApplyRatioToAllScenes,
  onToggleChecklist,
  onNotify,
  onNext,
}: ExportScreenProps) {
  const [zipping, setZipping] = useState(false);

  const selectedPreset =
    EXPORT_PRESETS.find((p) => p.id === project.exportSettings.presetId) ??
    EXPORT_PRESETS[0];

  const completedCount = CHECKLIST_ITEMS.filter(
    (item) => project.exportSettings.checklist[item.key]
  ).length;

  const baseName = slugifyFilename(project.title);

  const handleZipDownload = async () => {
    setZipping(true);
    try {
      await downloadProjectZip(project);
      onNotify(`Downloaded ${baseName}-pack.zip`, 'success');
    } catch {
      onNotify('Could not build ZIP file in this browser.', 'warning');
    } finally {
      setZipping(false);
    }
  };

  const individualFiles = [
    {
      name: 'script.txt',
      detail: 'Hook, full script, breakdown, shot list',
      onClick: () => {
        downloadText(buildScriptTxt(project), `${baseName}-script.txt`);
        onNotify('Downloaded script.txt', 'success');
      },
    },
    {
      name: 'prompts.txt',
      detail: 'All composed scene prompts',
      onClick: () => {
        downloadText(buildPromptsTxt(project), `${baseName}-prompts.txt`);
        onNotify('Downloaded prompts.txt', 'success');
      },
    },
    {
      name: 'voiceover.txt',
      detail: 'Voiceover lines with pacing direction',
      onClick: () => {
        downloadText(buildVoiceoverTxt(project), `${baseName}-voiceover.txt`);
        onNotify('Downloaded voiceover.txt', 'success');
      },
    },
    {
      name: 'captions.srt',
      detail: 'UTF-8 subtitles (text and timing only)',
      onClick: () => {
        downloadText(buildSrt(project.captions.lines), `${baseName}-captions.srt`);
        onNotify('Downloaded captions.srt', 'success');
      },
    },
    {
      name: 'character.txt',
      detail: 'Readable character lock sheet',
      onClick: () => {
        downloadText(buildCharacterTxt(project), `${baseName}-character.txt`);
        onNotify('Downloaded character.txt', 'success');
      },
    },
    {
      name: 'character.json',
      detail: 'Structured character data and seed',
      onClick: () => {
        downloadText(
          buildCharacterJson(project),
          `${baseName}-character.json`,
          'application/json;charset=utf-8'
        );
        onNotify('Downloaded character.json', 'success');
      },
    },
    {
      name: 'project.json',
      detail: 'Full project backup file',
      onClick: () => {
        downloadText(
          buildProjectJson(project),
          `${baseName}-project.json`,
          'application/json;charset=utf-8'
        );
        onNotify('Downloaded project.json', 'success');
      },
    },
  ];

  return (
    <div>
      <ScreenHeader
        step="Step 6 of 6"
        title="Export"
        subtitle="Pick a target format, review your pre-publish checklist, and download your planning files."
        actions={
          <button
            type="button"
            disabled={zipping}
            onClick={handleZipDownload}
            className={primaryBtnClass}
          >
            <Archive className="h-4 w-4" aria-hidden="true" />
            <span>{zipping ? 'Building ZIP...' : 'Download ZIP pack'}</span>
          </button>
        }
      />

      {/* Explicit no-video disclaimer */}
      <div className="mb-5 flex items-start gap-3 rounded-[12px] border border-[#F97316]/40 bg-[#F97316]/10 p-4 text-sm text-[#F4F4F5]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" aria-hidden="true" />
        <p className="text-xs leading-relaxed sm:text-sm">
          This export pack contains text, subtitle, and JSON planning files only. It contains no video file.
        </p>
      </div>

      {/* Format Presets */}
      <section className={cardClass} aria-labelledby="export-presets-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="export-presets-heading" className="text-base font-semibold text-[#F4F4F5]">
              Platform preset
            </h2>
            <p className="mt-0.5 text-xs text-[#A1A1AA] tabular-nums">
              Selected: {selectedPreset.label} · {selectedPreset.ratio} · {selectedPreset.width}x{selectedPreset.height}
            </p>
          </div>
          <button
            type="button"
            disabled={project.scenes.length === 0}
            onClick={() => onApplyRatioToAllScenes(selectedPreset.ratio)}
            className={secondaryBtnClass}
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
            <span>Apply {selectedPreset.ratio} to all scenes</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {EXPORT_PRESETS.map((preset) => {
            const active = preset.id === selectedPreset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`flex min-h-[64px] flex-col items-start justify-center rounded-[10px] border p-3 text-left transition-colors ${
                  active
                    ? 'border-[#D71920] bg-[#D71920]/12 text-[#F4F4F5]'
                    : 'border-[#2A2A33] bg-[#0B0B0D] text-[#A1A1AA] hover:border-[#3A3A47] hover:text-[#F4F4F5]'
                }`}
              >
                <span className="text-sm font-semibold">{preset.label}</span>
                <span className="mt-0.5 font-[family-name:var(--font-mono)] text-xs tabular-nums">
                  {preset.ratio} · {preset.width}x{preset.height}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Individual Downloads */}
        <section className={`${cardClass} lg:col-span-6`} aria-labelledby="export-files-heading">
          <h2 id="export-files-heading" className="text-base font-semibold text-[#F4F4F5]">
            Individual files
          </h2>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            All 7 files are also bundled inside the ZIP pack.
          </p>
          <ul className="mt-4 divide-y divide-[#2A2A33]">
            {individualFiles.map((file) => (
              <li
                key={file.name}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="font-[family-name:var(--font-mono)] text-xs font-medium text-[#F4F4F5]">
                    {file.name}
                  </p>
                  <p className="text-xs text-[#A1A1AA]">{file.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={file.onClick}
                  className={secondaryBtnClass}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Pre-publish Checklist */}
        <section className={`${cardClass} lg:col-span-6`} aria-labelledby="export-checklist-heading">
          <div className="flex items-center justify-between gap-2">
            <h2 id="export-checklist-heading" className="text-base font-semibold text-[#F4F4F5]">
              Export checklist
            </h2>
            <span className="font-[family-name:var(--font-mono)] text-xs text-[#A1A1AA] tabular-nums">
              {completedCount} / {CHECKLIST_ITEMS.length}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Saved automatically with this project.
          </p>

          <ul className="mt-4 space-y-2">
            {CHECKLIST_ITEMS.map((item) => {
              const checked = project.exportSettings.checklist[item.key];
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => onToggleChecklist(item.key)}
                    className={`flex w-full min-h-[44px] items-center gap-3 rounded-[10px] border px-3 py-2 text-left text-sm transition-colors ${
                      checked
                        ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#F4F4F5]'
                        : 'border-[#2A2A33] bg-[#0B0B0D] text-[#D4D4D8] hover:border-[#3A3A47]'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border ${
                        checked
                          ? 'border-[#22C55E] bg-[#22C55E] text-[#0B0B0D]'
                          : 'border-[#3F3F4B] bg-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      {checked ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : null}
                    </span>
                    <span className="leading-snug">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <NextStepBar
        description="Ready to generate clips and assemble your video using free external tools?"
        label="Next: Free Workflow"
        onClick={onNext}
      />
    </div>
  );
}
