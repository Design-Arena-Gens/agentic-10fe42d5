"use client";

import { useState } from 'react';
import { createLegalPack, type LegalPackPayload } from '@/lib/legalPack';

export default function LegalPackButton({ payload }: { payload: LegalPackPayload }) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const blob = await createLegalPack(payload);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `SafeSpeak-LegalPack-${payload.reportId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:bg-slate-700"
      disabled={downloading}
    >
      {downloading ? 'Preparing legal pack…' : 'Download Legal Pack'}
    </button>
  );
}
