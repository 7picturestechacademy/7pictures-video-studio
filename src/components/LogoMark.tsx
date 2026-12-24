import { useState } from 'react';

interface LogoMarkProps {
  className?: string;
}

export function LogoMark({ className = 'h-7 w-auto' }: LogoMarkProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[#F4F4F5] whitespace-nowrap shrink-0">
        7Pictures
      </span>
    );
  }

  return (
    <img
      src="./H_7P.png"
      alt="7Pictures"
      onError={() => setFailed(true)}
      className={`${className} object-contain shrink-0`}
      referrerPolicy="no-referrer"
    />
  );
}
