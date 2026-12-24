import { AlertTriangle, ExternalLink } from 'lucide-react';
import { ScreenId } from '../types';
import {
  cardClass,
  NextStepBar,
  ScreenHeader,
  secondaryBtnClass,
} from '../components/UiControls';

interface WorkflowScreenProps {
  onNavigate: (screen: ScreenId) => void;
}

export function WorkflowScreen({ onNavigate }: WorkflowScreenProps) {
  const steps = [
    {
      num: '1',
      title: 'Write and structure your script here',
      detail:
        'Start in Script Studio with Quick draft (English or Nigerian Pidgin) or copy the master prompt into Gemini to get a structured JSON reply.',
      internalAction: { label: 'Open Script Studio', screen: 'script' as ScreenId },
      externalLink: { label: 'Open Gemini', href: 'https://gemini.google.com' },
    },
    {
      num: '2',
      title: 'Lock your character details',
      detail:
        'Fill in name, appearance, outfit, key prop, setting, and a reference image if you have one. Lock the sheet so every scene prompt stays consistent.',
      internalAction: { label: 'Open Character Lock', screen: 'character' as ScreenId },
    },
    {
      num: '3',
      title: 'Generate video scenes in Google Flow',
      detail:
        'Copy each composed prompt from the Scenes Board and paste it into Google Flow. Attach the exact same reference image for every scene clip.',
      internalAction: { label: 'Open Scenes Board', screen: 'scenes' as ScreenId },
      externalLink: { label: 'Open Google Flow', href: 'https://labs.google/flow' },
    },
    {
      num: '4',
      title: 'Alternative video generator: Uvera',
      detail:
        'If Flow is unavailable or out of credits, try Uvera as an alternative clip generator using the same scene prompts.',
      externalLink: { label: 'Open Uvera', href: 'https://uvera.ai' },
    },
    {
      num: '5',
      title: 'Record or generate voiceover',
      detail:
        'Use Google AI Studio speech generation where available, or record directly on your phone in a quiet room using your downloaded voiceover.txt.',
      internalAction: { label: 'Open Voice', screen: 'voice' as ScreenId },
      externalLink: { label: 'Open Google AI Studio', href: 'https://aistudio.google.com' },
    },
    {
      num: '6',
      title: 'Prepare timed captions here',
      detail:
        'Split your voiceover lines to match each scene duration, check timing and safe margins, and export captions.srt.',
      internalAction: { label: 'Open Captions', screen: 'captions' as ScreenId },
    },
    {
      num: '7',
      title: 'Assemble in CapCut or another editor',
      detail:
        'Import your generated clips, your voiceover audio, and captions.srt into CapCut (or any editor you prefer). Style your captions and verify audio before exporting.',
      internalAction: { label: 'Open Export Pack', screen: 'export' as ScreenId },
    },
  ];

  return (
    <div>
      <ScreenHeader
        title="Free Workflow"
        subtitle="A practical 7-step path from idea to finished short video using free or low-cost external tools."
      />

      <div className="mb-5 flex items-start gap-3 rounded-[12px] border border-[#F97316]/40 bg-[#F97316]/10 p-4 text-sm text-[#F4F4F5]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" aria-hidden="true" />
        <p className="text-xs leading-relaxed sm:text-sm">
          This app does not render AI video. Free credits, usage limits, and regional availability on external tools change over time.
        </p>
      </div>

      <ol className="space-y-3">
        {steps.map((step) => (
          <li key={step.num} className={cardClass}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#2A2A33] bg-[#1C1C22] font-[family-name:var(--font-mono)] text-sm font-semibold text-[#F4F4F5] tabular-nums">
                  {step.num}
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-[#F4F4F5]">
                    {step.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#A1A1AA]">
                    {step.detail}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 sm:pl-3">
                {step.internalAction ? (
                  <button
                    type="button"
                    onClick={() => onNavigate(step.internalAction!.screen)}
                    className={secondaryBtnClass}
                  >
                    {step.internalAction.label}
                  </button>
                ) : null}
                {step.externalLink ? (
                  <a
                    href={step.externalLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={secondaryBtnClass}
                  >
                    <span>{step.externalLink.label}</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ol>

      <NextStepBar
        description="Check browser storage usage or manage backups in Settings."
        label="Open Settings"
        onClick={() => onNavigate('settings')}
      />
    </div>
  );
}
