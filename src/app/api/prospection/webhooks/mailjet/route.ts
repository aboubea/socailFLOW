import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { parseInboundReply, parseMailjetEvents } from '@/lib/coldmail/mailjet';
import { classifyReply } from '@/lib/coldmail/classify';

export const dynamic = 'force-dynamic';

/**
 * POST /api/prospection/webhooks/mailjet
 *
 * Workflow n°2 : Prospect répond → Webhook Mailjet → classification GPT →
 * action CRM (Intéressé → tâche · À rappeler → rappel · Refus → blacklist ·
 * Hors cible → archive).
 *
 * Le même endpoint reçoit aussi l'Event API (bounce / spam / open) pour
 * alimenter les statistiques de délivrabilité.
 */
export async function POST(req: Request) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON invalide' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  // ── Event API (tableau d'événements) ────────────────────────────
  const events = parseMailjetEvents(payload);
  if (Array.isArray(payload) && events.length > 0) {
    for (const event of events) {
      if (!event.CustomID) continue;
      const statusMap = { bounce: 'bounced', blocked: 'bounced', spam: 'spam', open: 'opened' } as const;
      const status = statusMap[event.event as keyof typeof statusMap];
      if (status) {
        await supabase
          .from('outbound_emails')
          .update({ status, error: event.error ?? null })
          .eq('id', event.CustomID);
      }
      if (event.event === 'unsub') {
        const { data: outbound } = await supabase
          .from('outbound_emails')
          .select('workspace_id')
          .eq('id', event.CustomID)
          .maybeSingle();
        if (outbound) {
          await supabase.from('email_blacklist').upsert({
            workspace_id: outbound.workspace_id,
            email: event.email,
            reason: 'desinscription',
          });
        }
      }
    }
    return NextResponse.json({ processed: events.length });
  }

  // ── Parse API (réponse entrante) ─────────────────────────────────
  const reply = parseInboundReply(payload as Record<string, unknown>);
  if (!reply.fromEmail) {
    return NextResponse.json({ error: 'Expéditeur manquant' }, { status: 400 });
  }

  const { data: prospect } = await supabase
    .from('prospects')
    .select('id, workspace_id, company, contact_name, status')
    .eq('email', reply.fromEmail.toLowerCase())
    .maybeSingle();
  if (!prospect) {
    return NextResponse.json({ skipped: 'Expéditeur inconnu du CRM' });
  }

  const result = await classifyReply(reply.subject, reply.textBody);

  await supabase.from('email_replies').insert({
    workspace_id: prospect.workspace_id,
    prospect_id: prospect.id,
    from_email: reply.fromEmail.toLowerCase(),
    subject: reply.subject,
    body: reply.textBody,
    classification: result.classification,
    classification_confidence: result.confidence,
    classified_by: 'ai',
    suggested_reply: result.suggestedReply || null,
  });

  switch (result.classification) {
    case 'interesse':
      await supabase.from('prospects').update({ status: 'repondu' }).eq('id', prospect.id);
      await supabase.from('crm_tasks').insert({
        workspace_id: prospect.workspace_id,
        prospect_id: prospect.id,
        kind: 'tache',
        title: `Répondre à ${prospect.contact_name} (${prospect.company}) — intéressé`,
      });
      break;
    case 'a_rappeler':
      await supabase.from('prospects').update({ status: 'repondu' }).eq('id', prospect.id);
      await supabase.from('crm_tasks').insert({
        workspace_id: prospect.workspace_id,
        prospect_id: prospect.id,
        kind: 'rappel',
        title: `Rappeler ${prospect.contact_name} (${prospect.company})`,
        due_at: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
      });
      break;
    case 'refus':
      await supabase.from('email_blacklist').upsert({
        workspace_id: prospect.workspace_id,
        email: reply.fromEmail.toLowerCase(),
        reason: 'refus',
      });
      await supabase.from('prospects').update({ status: 'archive' }).eq('id', prospect.id);
      break;
    case 'hors_cible':
      await supabase.from('prospects').update({ status: 'archive' }).eq('id', prospect.id);
      break;
  }

  // Annule les relances en attente pour ce prospect
  await supabase
    .from('outbound_emails')
    .update({ status: 'failed', error: 'Annulé : le prospect a répondu' })
    .eq('prospect_id', prospect.id)
    .eq('status', 'queued');

  return NextResponse.json({ classification: result.classification });
}
