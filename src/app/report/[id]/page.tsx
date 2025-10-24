import { cache } from 'react';
import Link from 'next/link';
import LegalPackButton from '@/components/LegalPackButton';
import { getAdminFirestore } from '@/lib/admin';

export const dynamic = 'force-dynamic';

type ReportRecord = {
  narrative: { ciphertext: string; iv: string };
  narrativeKey: string;
  redactedNarrative: string;
  detectedPii: string[];
  categories: string[];
  priority: string;
  summary: string;
  evidence?: { path: string; key: string; iv: string; downloadUrl: string };
  blockchain?: { txHash?: string; explorer?: string };
  createdAt?: { toDate: () => Date };
};

const fetchReport = cache(async (id: string) => {
  try {
    const firestore = getAdminFirestore();
    const snapshot = await firestore.collection('reports').doc(id).get();
    if (!snapshot.exists) {
      return null;
    }
    return snapshot.data() as ReportRecord;
  } catch (error) {
    console.error('Failed to load report', error);
    return null;
  }
});

export default async function ReportDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const data = await fetchReport(params.id);
  if (!data) {
    return (
      <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
        <h1 className="text-2xl font-semibold text-white">Report not found</h1>
        <p className="mt-2 text-sm text-slate-400">
          This secure report could not be located or you do not have access.
        </p>
      </section>
    );
  }
  const createdAt =
    typeof data.createdAt?.toDate === 'function'
      ? data.createdAt.toDate().toISOString()
      : new Date().toISOString();

  const categories = Array.isArray(data.categories) ? data.categories : [];

  return (
    <div className="flex flex-1 flex-col gap-6">
      <header className="flex flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
        <h1 className="text-3xl font-semibold text-white">
          Secure Report {params.id}
        </h1>
        <p className="text-sm text-slate-400">
          Submitted on {new Date(createdAt).toLocaleString()} • Priority:{' '}
          <span className="uppercase text-accent">
            {data.priority ?? 'standard'}
          </span>
        </p>
        {data.blockchain?.txHash && data.blockchain?.explorer && (
          <Link
            href={data.blockchain.explorer ?? '#'}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-accent underline"
          >
            View anchor on Etherscan
          </Link>
        )}
      </header>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
        <h2 className="text-xl font-semibold text-white">Redacted narrative</h2>
        <p className="mt-4 text-sm text-slate-200 whitespace-pre-wrap">
          {data.redactedNarrative ?? 'No narrative available.'}
        </p>
        <p className="mt-4 text-xs text-slate-500">
          PII detected: {data.detectedPii?.join(', ') || 'None'}
        </p>
      </section>

      <section className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6 md:grid-cols-2">
        <div>
          <h3 className="text-lg font-semibold text-white">Categories</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {categories.map((category) => (
              <li
                key={category}
                className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-wide text-slate-200"
              >
                {category}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold text-white">Actions</h3>
          <LegalPackButton
            payload={{
              reportId: params.id,
              createdAt,
              summary: data.summary ?? 'No summary available.',
              classification: categories.join(', ') || 'general',
              blockchainTx: data.blockchain?.txHash,
            }}
          />
          {data.evidence?.downloadUrl && (
            <Link
              href={data.evidence.downloadUrl}
              className="text-sm text-accent underline"
            >
              Retrieve encrypted evidence (requires key)
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
