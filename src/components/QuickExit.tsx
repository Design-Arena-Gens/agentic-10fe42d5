"use client";

import { useCallback } from 'react';

const neutralUrl =
  process.env.NEXT_PUBLIC_APP_STEALTH_NEUTRAL_URL || 'https://weather.com';

export default function QuickExit() {
  const handleExit = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.location.replace(neutralUrl);
  }, []);

  return (
    <button
      type="button"
      aria-label="Quick exit to a neutral website"
      className="rounded-full bg-danger px-4 py-2 text-sm font-semibold text-white shadow hover:bg-danger/90"
      onClick={handleExit}
    >
      Quick Exit
    </button>
  );
}
