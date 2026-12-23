import { NextResponse } from 'next/server';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export async function GET() {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('election_settings').select('id').eq('id', 1).maybeSingle();
    if (error) {
      return NextResponse.json({ ok: false, mode: 'supabase', error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, mode: 'supabase', timestamp: new Date().toISOString() });
  }

  return NextResponse.json({ ok: true, mode: 'demo', timestamp: new Date().toISOString() });
}
