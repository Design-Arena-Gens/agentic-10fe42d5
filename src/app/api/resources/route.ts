import { NextResponse } from 'next/server';
import { getAdminFirestore } from '@/lib/admin';

export async function GET() {
  try {
    const firestore = getAdminFirestore();
    const snapshot = await firestore.collection('ngos').get();
    const resources = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return NextResponse.json({ resources });
  } catch (error) {
    console.error('Failed to load NGO resources', error);
    return NextResponse.json({ resources: [] });
  }
}
