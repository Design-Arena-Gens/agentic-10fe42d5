import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';

export async function POST(request: Request) {
  const { filename, contentType } = await request.json();
  if (!filename || !contentType) {
    return NextResponse.json(
      { error: 'filename and contentType are required' },
      { status: 400 },
    );
  }

  const supabase = getSupabaseServerClient();
  const path = `${Date.now()}-${filename}`;
  const { data, error } = await supabase.storage
    .from('evidence')
    .createSignedUploadUrl(path);

  if (error || !data) {
    return NextResponse.json(
      { error: 'Failed to create signed upload URL' },
      { status: 500 },
    );
  }

  return NextResponse.json({
    url: data.signedUrl,
    path,
    token: data.token,
    expiresAt: new Date(Date.now() + 60 * 1000).toISOString(),
  });
}
