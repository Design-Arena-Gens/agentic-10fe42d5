import { NextResponse } from 'next/server';
import { getAdminFirestore } from '@/lib/admin';

function authorize(request: Request) {
  const token = process.env.DEV_SEED_TOKEN;
  if (!token) return false;
  const header = request.headers.get('x-seed-token');
  return header === token;
}

export async function POST(request: Request) {
  if (!authorize(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const firestore = getAdminFirestore();
  const docId = 'seed-report';
  await firestore.collection('reports').doc(docId).set(
    {
      narrative: {
        ciphertext: 'seed-ciphertext',
        iv: 'seed-iv',
      },
      narrativeKey: 'seed-key',
      redactedNarrative:
        '[REDACTED] reported a harassment incident in the workplace.',
      detectedPii: ['email'],
      categories: ['harassment'],
      priority: 'high',
      summary: 'Harassment incident in the workplace',
      evidence: null,
      blockchain: {
        txHash: '0xseedtransaction',
        explorer: 'https://sepolia.etherscan.io/tx/0xseedtransaction',
      },
      createdAt: new Date().toISOString(),
      status: 'submitted',
    },
    { merge: true },
  );

  return NextResponse.json({ ok: true, reportId: docId });
}
