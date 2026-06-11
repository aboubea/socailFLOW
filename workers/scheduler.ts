/**
 * Scheduler worker — vérifie toutes les 30 s les scheduled_posts arrivés
 * à échéance et les pousse dans la queue Redis (BullMQ).
 *
 *   scheduled_posts (status = scheduled, scheduled_at <= now)
 *     → verrou (locked_at) pour éviter la double-publication
 *     → enqueue job "publish"
 */
import { getSupabaseAdmin } from '../src/lib/supabase/admin';
import { publishQueue } from './queue';

const TICK_MS = 30_000;
const LOCK_TTL_MS = 5 * 60_000;

async function tick() {
  const supabase = getSupabaseAdmin();
  const now = new Date();
  const staleLock = new Date(now.getTime() - LOCK_TTL_MS).toISOString();

  // Sélectionne les posts dus, non verrouillés (ou verrou expiré)
  const { data: due, error } = await supabase
    .from('scheduled_posts')
    .select('id, workspace_id, scheduled_at')
    .eq('status', 'scheduled')
    .lte('scheduled_at', now.toISOString())
    .or(`locked_at.is.null,locked_at.lt.${staleLock}`)
    .limit(200);

  if (error) {
    console.error('[scheduler] erreur de lecture:', error.message);
    return;
  }
  if (!due || due.length === 0) return;

  for (const row of due) {
    // Verrou optimiste : ne gagne que si personne d'autre n'a verrouillé
    const { data: locked } = await supabase
      .from('scheduled_posts')
      .update({ status: 'queued', locked_at: now.toISOString() })
      .eq('id', row.id)
      .eq('status', 'scheduled')
      .select('id')
      .maybeSingle();

    if (!locked) continue;

    await publishQueue.add(
      'publish',
      { scheduledPostId: row.id, workspaceId: row.workspace_id },
      { jobId: `publish:${row.id}` },
    );
    console.log(`[scheduler] enqueued ${row.id} (prévu à ${row.scheduled_at})`);
  }
}

async function main() {
  console.log(`[scheduler] démarré — tick toutes les ${TICK_MS / 1000}s`);
  // Boucle simple : un tick ne démarre que lorsque le précédent est terminé
  for (;;) {
    try {
      await tick();
    } catch (err) {
      console.error('[scheduler] tick en échec:', err);
    }
    await new Promise((r) => setTimeout(r, TICK_MS));
  }
}

main();
