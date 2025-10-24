import { NextResponse } from 'next/server';
import { performRedaction } from '@/lib/ai';

export async function POST(request: Request) {
  const { text } = await request.json();
  if (typeof text !== 'string' || text.length === 0) {
    return NextResponse.json(
      { error: 'Text is required for redaction.' },
      { status: 400 },
    );
  }
  const result = await performRedaction(text);
  return NextResponse.json(result);
}
