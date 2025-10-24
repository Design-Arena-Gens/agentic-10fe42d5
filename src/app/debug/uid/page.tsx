"use client";

import { useEffect, useState } from 'react';
import { listenForAuthChanges } from '@/lib/firebase';

export default function DebugUidPage() {
  const [uid, setUid] = useState<string>('loading...');

  useEffect(() => {
    const unsubscribe = listenForAuthChanges((user) => {
      setUid(user?.uid ?? 'anonymous');
    });
    return unsubscribe;
  }, []);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 text-sm text-white">
      Current UID: <span className="font-mono text-accent">{uid}</span>
    </div>
  );
}
