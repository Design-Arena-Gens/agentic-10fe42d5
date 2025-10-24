"use client";

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'safespeak-stealth-mode';

export default function StealthToggle() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === '1') {
      setEnabled(true);
      document.documentElement.dataset.stealth = '1';
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    if (enabled) {
      window.localStorage.setItem(STORAGE_KEY, '1');
      document.documentElement.dataset.stealth = '1';
      document.title = 'Calendar';
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
      delete document.documentElement.dataset.stealth;
      document.title = 'SafeSpeak';
    }
  }, [enabled]);

  return (
    <button
      type="button"
      onClick={() => setEnabled((prev) => !prev)}
      className="rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm font-semibold text-white transition hover:border-accent hover:text-accent"
    >
      {enabled ? 'Exit Stealth' : 'Stealth Mode'}
    </button>
  );
}
