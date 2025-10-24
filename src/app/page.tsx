"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import EmailLinkAuthHandler from '@/components/EmailLinkAuthHandler';

export default function HomePage() {
  const [timeOfDay, setTimeOfDay] = useState('day');

  useEffect(() => {
    const hour = new Date().getHours();
    setTimeOfDay(hour >= 18 || hour < 6 ? 'night' : 'day');
  }, []);

  return (
    <div className="flex flex-1 flex-col gap-10">
      <EmailLinkAuthHandler />
      <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-10 shadow-xl">
        <h1 className="text-4xl font-bold text-white md:text-5xl">
          SafeSpeak: Confidential support, whenever you need it.
        </h1>
        <p className="mt-6 text-lg text-slate-300">
          Report safely, blur identities, encrypt evidence, and connect with
          trusted advocates. Everything is protected with end-to-end
          safeguards.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/report/new"
            className="rounded-full bg-accent px-6 py-3 text-lg font-semibold text-white shadow-md transition hover:bg-accent/90"
          >
            Start Anonymous Report
          </Link>
          <Link
            href="/chat/lobby"
            className="rounded-full border border-slate-700 px-6 py-3 text-lg font-semibold text-white transition hover:border-accent hover:text-accent"
          >
            Join Support Chat
          </Link>
          <Link
            href="/resources"
            className="rounded-full border border-slate-700 px-6 py-3 text-lg font-semibold text-white transition hover:border-safe hover:text-safe"
          >
            Verified Resources
          </Link>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-2xl font-semibold text-white">Private by design</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li>On-device face blurring with TensorFlow.js</li>
            <li>AES-GCM encryption before evidence ever leaves your device</li>
            <li>Signed Supabase storage URLs with auto-expiring access</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-2xl font-semibold text-white">
            Integrity you can verify
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li>AI-assisted redaction and classification with safe fallbacks</li>
            <li>
              Blockchain anchoring on Sepolia/Amoy so evidence hashes cannot be
              altered
            </li>
            <li>Disappearing chat secured with NaCl secretbox encryption</li>
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6">
        <h3 className="text-xl font-semibold text-white">
          Safety tip of the {timeOfDay}
        </h3>
        <p className="mt-3 text-sm text-slate-400">
          Keep this tab discreet. Use the Quick Exit button anytime to jump to a
          neutral site and clear session hints.
        </p>
      </section>
    </div>
  );
}
