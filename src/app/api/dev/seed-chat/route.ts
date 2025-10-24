import { NextResponse } from 'next/server';
import { getAdminFirestore } from '@/lib/admin';
import { encodeBase64, generateChatKey, encryptChatMessage } from '@/lib/chatCrypto';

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
  const chatKey = generateChatKey();
  const message = encryptChatMessage('Welcome to SafeSpeak support.', chatKey);

  const chatDoc = firestore.collection('chats').doc('lobby');
  await chatDoc.set(
    {
      chatId: 'lobby',
      key: encodeBase64(chatKey),
      createdAt: new Date().toISOString(),
      messages: [
        {
          id: 'seed-message',
          ciphertext: message.ciphertext,
          nonce: message.nonce,
          sender: 'advocate',
          expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
        },
      ],
    },
    { merge: true },
  );

  return NextResponse.json({ ok: true, chatId: 'lobby' });
}
