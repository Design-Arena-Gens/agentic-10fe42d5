"use client";

import { FormEvent, useEffect, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { firestoreClient, ensureAnonymousUser } from '@/lib/firebase';
import { blurFacesInImage } from '@/lib/imageBlur';
import {
  encryptBytes,
  encryptText,
  base64Encode,
  exportAesKey,
} from '@/lib/crypto';
import { sha256Hex } from '@/lib/hash';
import {
  getSignedUploadUrl,
  getSignedDownloadUrl,
} from '@/lib/supabaseUpload';

type SubmitState = 'idle' | 'encrypting' | 'uploading' | 'anchoring' | 'done';

export default function NewReportPage() {
  const [description, setDescription] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [status, setStatus] = useState<SubmitState>('idle');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    ensureAnonymousUser().catch((error) => console.error(error));
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setAttachment(null);
      return;
    }
    setAttachment(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);

    if (!description.trim()) {
      setMessage('Please describe what happened.');
      return;
    }

    try {
      setStatus('encrypting');
      if (!firestoreClient) {
        throw new Error('Firebase unavailable');
      }

      const redactionResponse = await fetch('/api/redact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: description }),
      });
      const redacted = await redactionResponse.json();

      const classificationResponse = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: redacted.redacted ?? description }),
      });
      const classification = await classificationResponse.json();

      const encryptedNarrative = await encryptText(description);
      const narrativeKey = base64Encode(
        new Uint8Array(await exportAesKey(encryptedNarrative.key)),
      );
      const narrativePayload = {
        ciphertext: base64Encode(encryptedNarrative.ciphertext),
        iv: base64Encode(encryptedNarrative.iv),
      };

      let evidencePath: string | null = null;
      let evidenceKey: string | null = null;
      let evidenceIv: string | null = null;
      let evidenceDownloadUrl: string | null = null;
      let evidenceHashHex: string | null = null;

      if (attachment) {
        let fileBlob: Blob = attachment;
        if (attachment.type.startsWith('image/')) {
          fileBlob = await blurFacesInImage(attachment);
        }

        const arrayBuffer = await fileBlob.arrayBuffer();
        const encryptedEvidence = await encryptBytes(new Uint8Array(arrayBuffer));
        const uploadFile = new File(
          [encryptedEvidence.ciphertext],
          `${crypto.randomUUID()}.bin`,
          {
            type: 'application/octet-stream',
          },
        );

        const signed = await getSignedUploadUrl(uploadFile.name, uploadFile.type);
        setStatus('uploading');
        const uploadResponse = await fetch(signed.url, {
          method: 'PUT',
          headers: { 'Content-Type': uploadFile.type },
          body: uploadFile,
        });
        if (!uploadResponse.ok) {
          throw new Error('Failed to upload encrypted evidence.');
        }
        evidencePath = signed.path;
        evidenceDownloadUrl = (await getSignedDownloadUrl(signed.path)).url;
        evidenceKey = base64Encode(
          new Uint8Array(await exportAesKey(encryptedEvidence.key)),
        );
        evidenceIv = base64Encode(encryptedEvidence.iv);
        evidenceHashHex = await sha256Hex(encryptedEvidence.ciphertext);
      }

      const anchorPayload =
        evidenceHashHex ?? (await sha256Hex(redacted.redacted ?? description));
      setStatus('anchoring');
      const anchorResponse = await fetch('/api/anchor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hash: anchorPayload }),
      });
      const anchor = await anchorResponse.json();

      await addDoc(collection(firestoreClient, 'reports'), {
        narrative: narrativePayload,
        narrativeKey,
        redactedNarrative: redacted.redacted ?? description,
        detectedPii: redacted.detected ?? [],
        categories: classification.categories ?? [],
        priority: classification.priority ?? 'standard',
        summary: classification.summary ?? description.slice(0, 200),
        evidence:
          evidencePath && evidenceKey
            ? {
                path: evidencePath,
                key: evidenceKey,
                iv: evidenceIv,
                downloadUrl: evidenceDownloadUrl,
              }
            : null,
        blockchain: anchor,
        createdAt: serverTimestamp(),
        status: 'submitted',
      });

      setMessage('Report submitted securely. Thank you for trusting SafeSpeak.');
      setDescription('');
      setAttachment(null);
      setStatus('idle');
    } catch (error) {
      console.error(error);
      setMessage('Something went wrong while submitting your report.');
      setStatus('idle');
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-6">
      <h1 className="text-3xl font-semibold text-white">Submit a new report</h1>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
      >
        <label className="flex flex-col gap-2 text-slate-200">
          <span className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Incident Description
          </span>
          <textarea
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="min-h-[180px] rounded-lg border border-slate-700 bg-slate-950/60 p-3 text-sm text-white shadow-inner outline-none focus:border-accent"
            placeholder="Describe what happened. Avoid sharing names if possible—our redaction assistant will help."
          />
        </label>

        <label className="flex flex-col gap-2 text-slate-200">
          <span className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Evidence (optional)
          </span>
          <input
            type="file"
            accept="image/*,video/*,application/pdf"
            onChange={handleFileChange}
            className="rounded-lg border border-dashed border-slate-700 bg-slate-950/60 p-3 text-sm text-white focus:border-accent"
          />
        </label>

        <button
          type="submit"
          disabled={status !== 'idle' && status !== 'done'}
          className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:bg-slate-700"
        >
          {status === 'encrypting' && 'Encrypting evidence…'}
          {status === 'uploading' && 'Uploading securely…'}
          {status === 'anchoring' && 'Anchoring hash…'}
          {(status === 'idle' || status === 'done') && 'Submit report securely'}
        </button>
      </form>
      {message && (
        <div className="rounded-xl border border-slate-700 bg-slate-900/40 p-4 text-sm text-slate-200">
          {message}
        </div>
      )}
    </div>
  );
}
