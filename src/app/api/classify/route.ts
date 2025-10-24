import { NextResponse } from 'next/server';
import { classifyText } from '@/lib/ai';

export async function POST(request: Request) {
  const { text } = await request.json();
  if (typeof text !== 'string' || text.length === 0) {
    return NextResponse.json(
      { error: 'Text is required for classification.' },
      { status: 400 },
    );
  }
  const result = await classifyText(text);
  return NextResponse.json(result);
}
