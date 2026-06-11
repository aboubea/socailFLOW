/**
 * Client Instagram — Meta Graph API (Instagram Business Publishing).
 * Docs : https://developers.facebook.com/docs/instagram-api/guides/content-publishing
 *
 * Flux : créer un container média → (carrousel : container parent) →
 * attendre FINISHED → media_publish.
 */

const GRAPH = 'https://graph.facebook.com/v19.0';

export interface InstagramPublishInput {
  accessToken: string;
  /** ID du compte Instagram Business */
  igUserId: string;
  caption: string;
  /** URLs publiques des médias (Supabase Storage URL signée) */
  mediaUrls: { url: string; isVideo?: boolean }[];
  /** Tags utilisateurs — comptes business uniquement (règle API Meta) */
  userTags?: { username: string; x?: number; y?: number }[];
}

export interface PublishResult {
  externalPostId: string;
  permalink?: string;
}

async function graphPost(path: string, params: Record<string, string>) {
  const res = await fetch(`${GRAPH}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params),
  });
  const json = await res.json();
  if (!res.ok || json.error) {
    throw new Error(`Meta Graph API: ${JSON.stringify(json.error ?? json)}`);
  }
  return json;
}

async function graphGet(path: string, params: Record<string, string>) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${GRAPH}${path}?${qs}`);
  const json = await res.json();
  if (!res.ok || json.error) {
    throw new Error(`Meta Graph API: ${JSON.stringify(json.error ?? json)}`);
  }
  return json;
}

/** Attend que le container média soit prêt (statut FINISHED). */
async function waitForContainer(containerId: string, accessToken: string, timeoutMs = 90_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const { status_code } = await graphGet(`/${containerId}`, {
      fields: 'status_code',
      access_token: accessToken,
    });
    if (status_code === 'FINISHED') return;
    if (status_code === 'ERROR') throw new Error('Container média Instagram en erreur');
    await new Promise((r) => setTimeout(r, 2_000));
  }
  throw new Error('Timeout de préparation du container média Instagram');
}

export async function publishToInstagram(input: InstagramPublishInput): Promise<PublishResult> {
  const { accessToken, igUserId, caption, mediaUrls, userTags } = input;
  if (mediaUrls.length === 0) {
    throw new Error('Instagram exige au moins un média par publication');
  }

  const userTagsParam =
    userTags && userTags.length > 0
      ? JSON.stringify(userTags.map((t) => ({ username: t.username, x: t.x ?? 0.5, y: t.y ?? 0.5 })))
      : undefined;

  let creationId: string;

  if (mediaUrls.length === 1) {
    const media = mediaUrls[0];
    const params: Record<string, string> = {
      access_token: accessToken,
      caption,
      ...(media.isVideo
        ? { media_type: 'REELS', video_url: media.url }
        : { image_url: media.url }),
      ...(userTagsParam && !media.isVideo ? { user_tags: userTagsParam } : {}),
    };
    creationId = (await graphPost(`/${igUserId}/media`, params)).id;
  } else {
    // Carrousel : un container enfant par média, puis un container parent
    const children: string[] = [];
    for (const media of mediaUrls) {
      const child = await graphPost(`/${igUserId}/media`, {
        access_token: accessToken,
        is_carousel_item: 'true',
        ...(media.isVideo
          ? { media_type: 'VIDEO', video_url: media.url }
          : { image_url: media.url }),
      });
      children.push(child.id);
    }
    for (const childId of children) {
      await waitForContainer(childId, accessToken);
    }
    creationId = (
      await graphPost(`/${igUserId}/media`, {
        access_token: accessToken,
        media_type: 'CAROUSEL',
        caption,
        children: children.join(','),
      })
    ).id;
  }

  await waitForContainer(creationId, accessToken);

  const published = await graphPost(`/${igUserId}/media_publish`, {
    access_token: accessToken,
    creation_id: creationId,
  });

  const { permalink } = await graphGet(`/${published.id}`, {
    fields: 'permalink',
    access_token: accessToken,
  });

  return { externalPostId: published.id, permalink };
}

/** Rafraîchit un token longue durée Meta (60 jours). */
export async function refreshMetaToken(currentToken: string): Promise<{
  accessToken: string;
  expiresIn: number;
}> {
  const json = await graphGet('/oauth/access_token', {
    grant_type: 'fb_exchange_token',
    client_id: process.env.META_APP_ID!,
    client_secret: process.env.META_APP_SECRET!,
    fb_exchange_token: currentToken,
  });
  return { accessToken: json.access_token, expiresIn: json.expires_in ?? 5184000 };
}
