import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';

export async function POST(request: Request) {
  const { path } = await request.json();
  if (!path) {
    return NextResponse.json(
      { error: 'path is required' },
      { status: 400 },
    );
  }
  const supabase = getSupabaseServerClient();
  const { error } = await supabase.storage.from('evidence').remove([path]);
  if (error) {
    return NextResponse.json(
      { error: 'Failed to remove object' },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true });
}
