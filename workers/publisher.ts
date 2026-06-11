/**
 * Publisher worker — consomme la queue "publish" et exécute la
 * publication réelle vers LinkedIn / Instagram.
 *
 * Pipeline par job :
 *   1. charger scheduled_post + post + médias + compte social
 *   2. valider / rafraîchir le token OAuth
 *   3. uploader les médias puis publier (API plateforme)
 *   4. enregistrer published_posts + logs, notifier
 *
 * Retries : 3 tentatives (backoff exponentiel) puis dead-letter queue.
 */
import { Worker, type Job } from 'bullmq';
import { getSupabaseAdmin } from '../src/lib/supabase/admin';
import { decryptToken, encryptToken } from '../src/lib/security/tokens';
import { publishToLinkedIn } from '../src/lib/social/linkedin';
import { publishToInstagram, refreshMetaToken } from '../src/lib/social/instagram';
import { connection, deadLetterQueue, PUBLISH_QUEUE, type PublishJobData } from './queue';

const CONCURRENCY = Number(process.env.PUBLISHER_CONCURRENCY ?? 10);

async function loadContext(scheduledPostId: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('scheduled_posts')
    .select(
      `id, workspace_id, scheduled_at, status, attempts,
       post:posts (id, content, instagram_format,
         post_media (id, media_type, storage_path, position),
         mentions (display_text, resolved_external_id, is_resolved, char_start, char_end, platform)
       ),
       account:social_accounts (id, platform, external_id, access_token_enc, refresh_token_enc, token_expires_at)`,
    )
    .eq('id', scheduledPostId)
    .single();
  if (error || !data) throw new Error(`scheduled_post introuvable: ${error?.message}`);
  return data as any;
}

/** Token expiré → refresh automatique (edge case obligatoire). */
async function ensureFreshToken(account: any): Promise<string> {
  const supabase = getSupabaseAdmin();
  const expiresAt = account.token_expires_at ? new Date(account.token_expires_at) : null;
  const aboutToExpire = expiresAt && expiresAt.getTime() - Date.now() < 10 * 60_000;
  let accessToken = decryptToken(account.access_token_enc);

  if (aboutToExpire && account.platform === 'instagram') {
    const refreshed = await refreshMetaToken(accessToken);
    accessToken = refreshed.accessToken;
    await supabase
      .from('social_accounts')
      .update({
        access_token_enc: encryptToken(accessToken),
        token_expires_at: new Date(Date.now() + refreshed.expiresIn * 1000).toISOString(),
      })
      .eq('id', account.id);
  }
  return accessToken;
}

async function signedMediaUrls(workspaceId: string, media: any[]) {
  const supabase = getSupabaseAdmin();
  const urls: { url: string; isVideo?: boolean }[] = [];
  for (const m of [...media].sort((a, b) => a.position - b.position)) {
    const { data, error } = await supabase.storage
      .from('media')
      .createSignedUrl(m.storage_path, 3600);
    if (error || !data) throw new Error(`URL signée impossible pour ${m.storage_path}`);
    urls.push({ url: data.signedUrl, isVideo: m.media_type === 'video' });
  }
  return urls;
}

async function processJob(job: Job<PublishJobData>) {
  const supabase = getSupabaseAdmin();
  const ctx = await loadContext(job.data.scheduledPostId);

  if (ctx.status === 'published') return; // idempotence

  await supabase
    .from('scheduled_posts')
    .update({ status: 'publishing', attempts: ctx.attempts + 1 })
    .eq('id', ctx.id);

  const accessToken = await ensureFreshToken(ctx.account);
  const media = ctx.post.post_media ?? [];
  let result: { externalPostId: string; permalink?: string };

  if (ctx.account.platform === 'linkedin') {
    // Télécharge les binaires depuis le storage pour l'upload LinkedIn
    const urls = await signedMediaUrls(ctx.workspace_id, media);
    const images = await Promise.all(
      urls
        .filter((u) => !u.isVideo)
        .map(async (u) => {
          const res = await fetch(u.url);
          return {
            data: await res.arrayBuffer(),
            contentType: res.headers.get('content-type') ?? 'image/jpeg',
          };
        }),
    );
    result = await publishToLinkedIn({
      accessToken,
      authorUrn: ctx.account.external_id,
      text: ctx.post.content,
      images,
      mentions: (ctx.post.mentions ?? [])
        .filter((m: any) => m.platform === 'linkedin' && m.is_resolved)
        .map((m: any) => ({
          urn: m.resolved_external_id,
          displayText: m.display_text,
          charStart: m.char_start,
          charEnd: m.char_end,
        })),
    });
  } else {
    result = await publishToInstagram({
      accessToken,
      igUserId: ctx.account.external_id,
      caption: ctx.post.content,
      mediaUrls: await signedMediaUrls(ctx.workspace_id, media),
    });
  }

  await supabase.from('published_posts').insert({
    scheduled_post_id: ctx.id,
    workspace_id: ctx.workspace_id,
    platform: ctx.account.platform,
    external_post_id: result.externalPostId,
    permalink: result.permalink,
  });
  await supabase
    .from('scheduled_posts')
    .update({ status: 'published', locked_at: null })
    .eq('id', ctx.id);
  await supabase.from('logs').insert({
    workspace_id: ctx.workspace_id,
    event: 'post.published',
    payload: { scheduled_post_id: ctx.id, external_post_id: result.externalPostId },
  });
}

const worker = new Worker<PublishJobData>(PUBLISH_QUEUE, processJob, {
  connection,
  concurrency: CONCURRENCY,
  limiter: { max: 50, duration: 1_000 }, // rate limiting global API
});

worker.on('completed', (job) => {
  console.log(`[publisher] ✓ ${job.data.scheduledPostId}`);
});

worker.on('failed', async (job, err) => {
  if (!job) return;
  console.error(`[publisher] ✗ ${job.data.scheduledPostId} (tentative ${job.attemptsMade}):`, err.message);
  const supabase = getSupabaseAdmin();

  if (job.attemptsMade >= (job.opts.attempts ?? 3)) {
    // Épuisé → dead-letter queue + statut failed + notification
    await deadLetterQueue.add('dead', { ...job.data, error: err.message });
    await supabase
      .from('scheduled_posts')
      .update({ status: 'failed', last_error: err.message, locked_at: null })
      .eq('id', job.data.scheduledPostId);
    await supabase.from('notifications').insert({
      workspace_id: job.data.workspaceId,
      title: 'Échec de publication',
      body: `La publication ${job.data.scheduledPostId} a échoué après 3 tentatives : ${err.message}`,
    });
  } else {
    await supabase
      .from('scheduled_posts')
      .update({ status: 'queued', last_error: err.message })
      .eq('id', job.data.scheduledPostId);
  }
});

console.log(`[publisher] démarré — concurrence ${CONCURRENCY}`);
