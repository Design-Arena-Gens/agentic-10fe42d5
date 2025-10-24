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
  const ngoCollection = firestore.collection('ngos');
  const payload = [
    {
      id: 'safe-harbor',
      name: 'Safe Harbor Alliance',
      phone: '+1-800-555-1234',
      website: 'https://safeharbor.org',
      languages: ['English', 'Spanish'],
      verified: true,
      coverage: 'National',
    },
    {
      id: 'justice-bright',
      name: 'JusticeBright Legal Aid',
      phone: '+1-800-555-9876',
      website: 'https://justicebright.example',
      languages: ['English', 'French'],
      verified: true,
      coverage: 'International',
    },
  ];
  const batch = firestore.batch();
  payload.forEach((ngo) => {
    batch.set(ngoCollection.doc(ngo.id), ngo, { merge: true });
  });
  await batch.commit();
  return NextResponse.json({ ok: true, count: payload.length });
}
