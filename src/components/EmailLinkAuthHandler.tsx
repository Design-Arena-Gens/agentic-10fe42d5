"use client";

import { useEffect, useState } from 'react';
import {
  completeEmailLinkSignIn,
  ensureAnonymousUser,
  isEmailLink,
} from '@/lib/firebase';

const EMAIL_STORAGE_KEY = 'safespeak-auth-email';

export default function EmailLinkAuthHandler() {
  const [status, setStatus] = useState<'idle' | 'verifying' | 'signed-in'>(
    'idle',
  );

  useEffect(() => {
    const run = async () => {
      await ensureAnonymousUser();
      if (typeof window === 'undefined') return;
      if (!isEmailLink(window.location.href)) return;
      setStatus('verifying');
      try {
        const email =
          window.localStorage.getItem(EMAIL_STORAGE_KEY) ??
          window.prompt('Please provide your email for verification') ??
          '';
        if (!email) {
          setStatus('idle');
          return;
        }
        await completeEmailLinkSignIn(email, window.location.href);
        window.localStorage.removeItem(EMAIL_STORAGE_KEY);
        setStatus('signed-in');
      } catch (error) {
        console.error('Email link sign-in failed', error);
        setStatus('idle');
      }
    };
    run();
  }, []);

  if (status === 'verifying') {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200">
        Verifying your secure sign-in link…
      </div>
    );
  }

  if (status === 'signed-in') {
    return (
      <div className="rounded-xl border border-safe/40 bg-safe/20 p-4 text-sm text-safe">
        Secure email link verified. Welcome back.
      </div>
    );
  }

  return null;
}
