import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

interface ScheduleBody {
  workspaceId: string;
  content: string;
  socialAccountIds: string[];
  scheduledAt: string; // ISO 8601
  timezone?: string;
  recurrenceRule?: string; // RRULE iCal, ex. FREQ=WEEKLY;BYDAY=MO;BYHOUR=9
  mediaPaths?: { path: string; type: 'image' | 'video' }[];
}

/**
 * POST /api/posts/schedule
 * Crée le post (draft) puis un scheduled_post par compte sélectionné.
 * Le scheduler worker (workers/scheduler.ts) prendra le relais à l'échéance.
 */
export async function POST(req: Request) {
  let body: ScheduleBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON invalide' }, { status: 400 });
  }

  if (!body.workspaceId || !body.content || !body.socialAccountIds?.length || !body.scheduledAt) {
    return NextResponse.json(
      { error: 'workspaceId, content, socialAccountIds et scheduledAt sont requis' },
      { status: 400 },
    );
  }
  if (Number.isNaN(Date.parse(body.scheduledAt))) {
    return NextResponse.json({ error: 'scheduledAt doit être une date ISO 8601' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  const { data: post, error: postError } = await supabase
    .from('posts')
    .insert({ workspace_id: body.workspaceId, content: body.content, status: 'scheduled' })
    .select('id')
    .single();
  if (postError || !post) {
    return NextResponse.json({ error: postError?.message }, { status: 500 });
  }

  if (body.mediaPaths?.length) {
    const { error: mediaError } = await supabase.from('post_media').insert(
      body.mediaPaths.map((m, i) => ({
        post_id: post.id,
        workspace_id: body.workspaceId,
        media_type: m.type,
        storage_path: m.path,
        position: i,
      })),
    );
    if (mediaError) {
      // rollback : un échec d'enregistrement média annule le post
      await supabase.from('posts').delete().eq('id', post.id);
      return NextResponse.json({ error: mediaError.message }, { status: 500 });
    }
  }

  const { data: scheduled, error: scheduleError } = await supabase
    .from('scheduled_posts')
    .insert(
      body.socialAccountIds.map((accountId) => ({
        post_id: post.id,
        workspace_id: body.workspaceId,
        social_account_id: accountId,
        scheduled_at: body.scheduledAt,
        timezone: body.timezone ?? 'Europe/Paris',
        recurrence_rule: body.recurrenceRule ?? null,
      })),
    )
    .select('id, social_account_id, scheduled_at');
  if (scheduleError) {
    await supabase.from('posts').delete().eq('id', post.id);
    return NextResponse.json({ error: scheduleError.message }, { status: 500 });
  }

  return NextResponse.json({ postId: post.id, scheduled }, { status: 201 });
}
