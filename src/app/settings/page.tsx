"use client";

import { useState } from 'react';
import { sendEmailLink } from '@/lib/firebase';

export default function SettingsPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSendLink = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    if (!email) {
      setMessage('Enter an email to receive a secure sign-in link.');
      return;
    }
    setLoading(true);
    try {
      await sendEmailLink(email);
      window.localStorage.setItem('safespeak-auth-email', email);
      setMessage('Secure sign-in link sent. Check your inbox.');
    } catch (error) {
      console.error(error);
      setMessage('Failed to send secure link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-6">
      <h1 className="text-3xl font-semibold text-white">Account & safety</h1>
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-xl font-semibold text-white">Secure sign-in</h2>
        <p className="mt-2 text-sm text-slate-300">
          Send yourself a one-time email link to resume encrypted chats on another
          device. We never store passwords.
        </p>
        <form onSubmit={handleSendLink} className="mt-4 flex flex-col gap-3">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="rounded-lg border border-slate-700 bg-slate-950/60 p-3 text-sm text-white focus:border-accent"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-fit rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:bg-slate-700"
          >
            {loading ? 'Sending…' : 'Email me a secure link'}
          </button>
        </form>
        {message && (
          <p className="mt-3 text-sm text-slate-200" role="status">
            {message}
          </p>
        )}
      </section>
    </div>
  );
}
