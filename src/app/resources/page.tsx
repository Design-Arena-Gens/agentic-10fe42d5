"use client";

import { useEffect, useState } from 'react';

type NGO = {
  id: string;
  name: string;
  phone: string;
  website: string;
  languages: string[];
  coverage: string;
};

export default function ResourcesPage() {
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      try {
        const response = await fetch('/api/resources');
        if (response.ok) {
          const body = await response.json();
          setNgos(body.resources ?? []);
        }
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  return (
    <div className="flex flex-1 flex-col gap-6">
      <h1 className="text-3xl font-semibold text-white">Verified support</h1>
      {loading && (
        <div className="rounded-2xl border border-slate-700 bg-slate-900/40 p-4 text-sm text-slate-200">
          Loading trusted organizations…
        </div>
      )}
      {!loading && ngos.length === 0 && (
        <div className="rounded-2xl border border-slate-700 bg-slate-900/40 p-4 text-sm text-slate-200">
          No verified NGOs available yet.
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {ngos.map((ngo) => (
          <article
            key={ngo.id}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
          >
            <h2 className="text-xl font-semibold text-white">{ngo.name}</h2>
            <p className="mt-2 text-sm text-slate-300">Coverage: {ngo.coverage}</p>
            <p className="mt-2 text-sm text-slate-300">
              Languages: {ngo.languages.join(', ')}
            </p>
            <p className="mt-4 text-sm text-slate-200">
              Phone:{' '}
              <a href={`tel:${ngo.phone}`} className="text-accent underline">
                {ngo.phone}
              </a>
            </p>
            <p className="mt-2 text-sm text-slate-200">
              Website:{' '}
              <a
                href={ngo.website}
                target="_blank"
                rel="noreferrer"
                className="text-accent underline"
              >
                {ngo.website}
              </a>
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
