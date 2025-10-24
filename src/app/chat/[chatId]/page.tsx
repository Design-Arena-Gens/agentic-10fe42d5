"use client";

import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { firestoreClient, ensureAnonymousUser } from '@/lib/firebase';
import {
  decodeBase64,
  encodeBase64,
  encryptChatMessage,
  decryptChatMessage,
  generateChatKey,
} from '@/lib/chatCrypto';

type ChatRecord = {
  id: string;
  ciphertext: string;
  nonce: string;
  sender: string;
  createdAt?: { toDate: () => Date };
  expiresAt?: { toDate: () => Date };
};

const STORAGE_KEY_PREFIX = 'safespeak-chat-key';

function useChatKey(chatId: string) {
  return useMemo(() => {
    if (typeof window === 'undefined') return new Uint8Array();
    const storageKey = `${STORAGE_KEY_PREFIX}:${chatId}`;
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      return decodeBase64(stored);
    }
    const key = generateChatKey();
    window.localStorage.setItem(storageKey, encodeBase64(key));
    return key;
  }, [chatId]);
}

export default function ChatPage({ params }: { params: { chatId: string } }) {
  const { chatId } = params;
  const secretKey = useChatKey(chatId);
  const [messages, setMessages] = useState<ChatRecord[]>([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    ensureAnonymousUser().catch(console.error);
    const db = firestoreClient;
    if (!db) {
      return () => {};
    }
    const ref = collection(db, 'chats', chatId, 'messages');
    const q = query(ref, orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: ChatRecord[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as ChatRecord;
        items.push({ ...data, id: doc.id });
      });
      setMessages(items);
    });
    return unsubscribe;
  }, [chatId]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim()) return;
    const db = firestoreClient;
    if (!db) return;
    const { ciphertext, nonce } = encryptChatMessage(input.trim(), secretKey);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      ciphertext,
      nonce,
      sender: 'user',
      createdAt: serverTimestamp(),
      expiresAt,
    });
    setInput('');
  };

  return (
    <div className="flex h-full flex-1 flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold text-white">
          Encrypted chat: {chatId}
        </h1>
        <p className="text-xs text-slate-500">
          Messages auto-expire after 1 hour.
        </p>
      </div>
      <section className="flex-1 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
        <ul className="flex flex-col gap-3">
          {messages.map((message) => {
            let text = 'Encrypted message';
            let expired = false;
            try {
              const expiresField = message.expiresAt as
                | { toDate: () => Date }
                | string
                | undefined;
              const expiresDate =
                typeof expiresField === 'string'
                  ? new Date(expiresField)
                  : expiresField?.toDate();
              if (expiresDate && expiresDate.getTime() < Date.now()) {
                expired = true;
              } else {
                text = decryptChatMessage(
                  message.ciphertext,
                  message.nonce,
                  secretKey,
                );
              }
            } catch (error) {
              text = 'Unable to decrypt message with current key.';
            }
            return (
              <li
                key={message.id}
                className={`w-fit max-w-[70%] rounded-lg px-4 py-2 text-sm ${
                  message.sender === 'user'
                    ? 'self-end bg-accent text-white'
                    : 'bg-slate-800 text-slate-100'
                } ${expired ? 'opacity-50' : ''}`}
              >
                {text}
              </li>
            );
          })}
        </ul>
      </section>
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-3 rounded-full border border-slate-800 bg-slate-900/60 p-2"
      >
        <input
          type="text"
          className="flex-1 rounded-full bg-transparent px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none"
          placeholder="Send a secure message…"
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <button
          type="submit"
          className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white"
        >
          Send
        </button>
      </form>
    </div>
  );
}
