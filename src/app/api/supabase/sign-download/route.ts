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
  const { data, error } = await supabase.storage
    .from('evidence')
    .createSignedUrl(path, 60);
  if (error || !data) {
    return NextResponse.json(
      { error: 'Failed to sign download URL' },
      { status: 500 },
    );
  }
  return NextResponse.json({
    url: data.signedUrl,
    path,
    expiresAt: new Date(Date.now() + 60 * 1000).toISOString(),
  });
}
