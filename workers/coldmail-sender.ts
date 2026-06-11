/**
 * Cold mailing sender worker — envoie les emails de prospection dus en
 * respectant la rampe de montée en charge par boîte (20 → 40 → 60/jour)
 * et la santé de délivrabilité (Inbox Rate Mailreach > 90 %).
 *
 *   outbound_emails (status = queued, scheduled_at <= now)
 *     → quota restant de la boîte ? blacklist ? prospect actif ?
 *     → Mailjet Send API (texte brut, tracking désactivé)
 *     → stats de délivrabilité + last_contacted_at
 *
 * Tick toutes les 60 s, envois espacés (comportement humain).
 */
import { getSupabaseAdmin } from '../src/lib/supabase/admin';
import { sendColdEmail } from '../src/lib/coldmail/mailjet';
import { campaignDailyQuota } from '../src/lib/coldmail/warmup';

const TICK_MS = 60_000;
const DELAY_BETWEEN_SENDS_MS = [4_000, 12_000]; // jitter humain

function jitter(): number {
  const [min, max] = DELAY_BETWEEN_SENDS_MS;
  return min + Math.random() * (max - min);
}

async function tick() {
  const supabase = getSupabaseAdmin();

  const { data: due, error } = await supabase
    .from('outbound_emails')
    .select(
      `id, workspace_id, scheduled_at,
       prospect:prospects (id, email, contact_name, company, status),
       mailbox:mailboxes (id, email, display_name, is_active, warmup_started_at,
         inbox_rate, sent_today, sent_today_date, daily_quota_override),
       step:campaign_steps (subject, body)`,
    )
    .eq('status', 'queued')
    .lte('scheduled_at', new Date().toISOString())
    .order('scheduled_at')
    .limit(100);

  if (error) {
    console.error('[coldmail] erreur de lecture:', error.message);
    return;
  }

  for (const row of (due ?? []) as any[]) {
    const { prospect, mailbox, step } = row;
    if (!prospect || !mailbox || !step) continue;

    // Prospect blacklisté ou sorti du pipeline → on annule l'envoi
    const { data: blacklisted } = await supabase
      .from('email_blacklist')
      .select('email')
      .eq('workspace_id', row.workspace_id)
      .eq('email', prospect.email)
      .maybeSingle();
    if (blacklisted || ['refus', 'archive', 'client_signe'].includes(prospect.status)) {
      await supabase
        .from('outbound_emails')
        .update({ status: 'failed', error: 'Prospect blacklisté ou sorti du pipeline' })
        .eq('id', row.id);
      continue;
    }

    // Quota du jour : rampe mois 1/2/3 + pause auto si Inbox Rate < 90 %
    const today = new Date().toISOString().slice(0, 10);
    const sentToday = mailbox.sent_today_date === today ? mailbox.sent_today : 0;
    const quota =
      mailbox.daily_quota_override ??
      campaignDailyQuota(
        mailbox.warmup_started_at ? new Date(mailbox.warmup_started_at) : null,
        Number(mailbox.inbox_rate),
      );
    if (!mailbox.is_active || sentToday >= quota) continue;

    // Personnalisation {{prenom}} / {{societe}}
    const firstName = String(prospect.contact_name).split(' ')[0] ?? '';
    const fill = (tpl: string) =>
      tpl.replaceAll('{{prenom}}', firstName).replaceAll('{{societe}}', prospect.company);

    try {
      const { messageId } = await sendColdEmail({
        fromEmail: mailbox.email,
        fromName: mailbox.display_name,
        toEmail: prospect.email,
        toName: prospect.contact_name,
        subject: fill(step.subject),
        textBody: fill(step.body),
        customId: row.id,
      });

      await supabase
        .from('outbound_emails')
        .update({ status: 'sent', sent_at: new Date().toISOString(), mailjet_message_id: messageId })
        .eq('id', row.id);
      await supabase
        .from('mailboxes')
        .update({ sent_today: sentToday + 1, sent_today_date: today })
        .eq('id', mailbox.id);
      await supabase
        .from('prospects')
        .update({ status: 'contacte', last_contacted_at: new Date().toISOString() })
        .eq('id', prospect.id)
        .eq('status', 'nouveau');

      console.log(`[coldmail] ✓ ${prospect.email} via ${mailbox.email} (${sentToday + 1}/${quota})`);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[coldmail] ✗ ${prospect.email}:`, message);
      await supabase
        .from('outbound_emails')
        .update({ status: 'failed', error: message })
        .eq('id', row.id);
    }

    await new Promise((r) => setTimeout(r, jitter()));
  }
}

async function main() {
  console.log(`[coldmail] démarré — tick toutes les ${TICK_MS / 1000}s`);
  for (;;) {
    try {
      await tick();
    } catch (err) {
      console.error('[coldmail] tick en échec:', err);
    }
    await new Promise((r) => setTimeout(r, TICK_MS));
  }
}

main();
