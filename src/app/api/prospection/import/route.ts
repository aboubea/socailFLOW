import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { parseApolloCsv } from '@/lib/coldmail/apollo';

export const dynamic = 'force-dynamic';

/**
 * POST /api/prospection/import
 * Workflow n°1 : Apollo → Export CSV → vérification email → CRM.
 *
 * Body : { workspaceId, segmentId?, csv }
 */
export async function POST(req: Request) {
  let body: { workspaceId?: string; segmentId?: string; csv?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON invalide' }, { status: 400 });
  }
  if (!body.workspaceId || !body.csv) {
    return NextResponse.json({ error: 'workspaceId et csv sont requis' }, { status: 400 });
  }

  const report = parseApolloCsv(body.csv);
  if (report.valid.length === 0) {
    return NextResponse.json({ imported: 0, rejected: report.rejected }, { status: 422 });
  }

  const supabase = getSupabaseAdmin();

  // Exclut les emails déjà blacklistés
  const { data: blacklist } = await supabase
    .from('email_blacklist')
    .select('email')
    .eq('workspace_id', body.workspaceId);
  const blocked = new Set((blacklist ?? []).map((b) => b.email));
  const rows = report.valid.filter((r) => !blocked.has(r.email));

  const { data, error } = await supabase
    .from('prospects')
    .upsert(
      rows.map((row) => ({
        workspace_id: body.workspaceId,
        segment_id: body.segmentId ?? null,
        company: row.company,
        contact_name: row.contactName,
        job_title: row.jobTitle,
        email: row.email,
        phone: row.phone ?? null,
        source: 'apollo',
        email_verified: true,
      })),
      { onConflict: 'workspace_id,email', ignoreDuplicates: true },
    )
    .select('id');
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    imported: data?.length ?? 0,
    blacklisted: report.valid.length - rows.length,
    rejected: report.rejected,
  });
}
