import { ArrowRight } from 'lucide-react';
import { ReactNode } from 'react';

export const inputBaseClass =
  'w-full min-h-[44px] rounded-[10px] border border-[#2A2A33] bg-[#0B0B0D] px-3 py-2.5 text-sm text-[#F4F4F5] placeholder:text-[#71717A] disabled:cursor-not-allowed disabled:opacity-65 disabled:bg-[#141418] focus:border-[#D71920] focus:outline-none';

export const textareaBaseClass =
  'w-full rounded-[10px] border border-[#2A2A33] bg-[#0B0B0D] px-3 py-2.5 text-sm leading-relaxed text-[#F4F4F5] placeholder:text-[#71717A] disabled:cursor-not-allowed disabled:opacity-65 disabled:bg-[#141418] focus:border-[#D71920] focus:outline-none';

export const primaryBtnClass =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[#D71920] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#B8151B] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0';

export const secondaryBtnClass =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border border-[#2A2A33] bg-[#1C1C22] px-4 py-2 text-sm font-medium text-[#F4F4F5] transition-colors hover:bg-[#26262F] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0';

export const ghostBtnClass =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] px-3 py-2 text-sm font-medium text-[#A1A1AA] transition-colors hover:bg-[#1C1C22] hover:text-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0';

export const cardClass =
  'rounded-[12px] border border-[#2A2A33] bg-[#141418] p-4 sm:p-5';

interface FieldProps {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}

export function Field({ label, htmlFor, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium text-[#D4D4D8]"
      >
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs leading-relaxed text-[#A1A1AA]">{hint}</p> : null}
    </div>
  );
}

interface ScreenHeaderProps {
  step?: string;
  title: string;
  subtitle: string;
  actions?: ReactNode;
}

export function ScreenHeader({
  step,
  title,
  subtitle,
  actions,
}: ScreenHeaderProps) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {step ? (
          <p className="mb-1 text-xs font-medium text-[#A1A1AA]">{step}</p>
        ) : null}
        <h1 className="text-xl font-bold tracking-tight text-[#F4F4F5] sm:text-2xl">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#A1A1AA]">
          {subtitle}
        </p>
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

interface NextStepBarProps {
  label: string;
  description: string;
  onClick: () => void;
}

export function NextStepBar({
  label,
  description,
  onClick,
}: NextStepBarProps) {
  return (
    <div className="mt-6 flex flex-col gap-3 rounded-[12px] border border-[#2A2A33] bg-[#141418] p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-[#A1A1AA]">{description}</p>
      <button
        type="button"
        onClick={onClick}
        className={primaryBtnClass}
      >
        <span>{label}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
