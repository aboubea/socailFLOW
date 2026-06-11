/**
 * Client LinkedIn — UGC Post API + upload d'images.
 * Docs : https://learn.microsoft.com/linkedin/marketing/community-management/shares/ugc-post-api
 */

const API_BASE = 'https://api.linkedin.com/v2';

export interface LinkedInMention {
  /** URN résolu : urn:li:organization:1234 ou urn:li:person:abcd */
  urn: string;
  displayText: string;
  charStart: number;
  charEnd: number;
}

export interface LinkedInPublishInput {
  accessToken: string;
  /** URN de l'auteur : urn:li:organization:… ou urn:li:person:… */
  authorUrn: string;
  text: string;
  mentions?: LinkedInMention[];
  /** Buffers d'images déjà téléchargées depuis le storage */
  images?: { data: ArrayBuffer; contentType: string }[];
}

export interface PublishResult {
  externalPostId: string;
  permalink?: string;
}

async function liFetch(path: string, accessToken: string, init: RequestInit = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'X-Restli-Protocol-Version': '2.0.0',
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`LinkedIn API ${res.status} sur ${path}: ${body}`);
  }
  return res;
}

/** Étape 1 — enregistrer l'upload, étape 2 — PUT binaire, retourne l'URN de l'asset. */
async function uploadImage(
  accessToken: string,
  authorUrn: string,
  image: { data: ArrayBuffer; contentType: string },
): Promise<string> {
  const register = await liFetch('/assets?action=registerUpload', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      registerUploadRequest: {
        recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
        owner: authorUrn,
        serviceRelationships: [
          { relationshipType: 'OWNER', identifier: 'urn:li:userGeneratedContent' },
        ],
      },
    }),
  });
  const json = await register.json();
  const uploadUrl: string =
    json.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest']
      .uploadUrl;
  const asset: string = json.value.asset;

  const put = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': image.contentType,
    },
    body: image.data,
  });
  if (!put.ok) throw new Error(`LinkedIn upload image ${put.status}`);
  return asset;
}

/** Encode les mentions dans le texte au format annotations LinkedIn. */
function buildShareCommentary(text: string, mentions: LinkedInMention[] = []) {
  return {
    text,
    attributes: mentions.map((m) => ({
      start: m.charStart,
      length: m.charEnd - m.charStart,
      value: {
        'com.linkedin.common.CompanyAttributedEntity': m.urn.includes(':organization:')
          ? { company: m.urn }
          : undefined,
        'com.linkedin.common.MemberAttributedEntity': m.urn.includes(':person:')
          ? { member: m.urn }
          : undefined,
      },
    })),
  };
}

export async function publishToLinkedIn(input: LinkedInPublishInput): Promise<PublishResult> {
  const assets: string[] = [];
  for (const image of input.images ?? []) {
    assets.push(await uploadImage(input.accessToken, input.authorUrn, image));
  }

  const res = await liFetch('/ugcPosts', input.accessToken, {
    method: 'POST',
    body: JSON.stringify({
      author: input.authorUrn,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: buildShareCommentary(input.text, input.mentions),
          shareMediaCategory: assets.length > 0 ? 'IMAGE' : 'NONE',
          media: assets.map((asset) => ({ status: 'READY', media: asset })),
        },
      },
      visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
    }),
  });

  const id = res.headers.get('x-restli-id') ?? (await res.json()).id;
  return {
    externalPostId: id,
    permalink: `https://www.linkedin.com/feed/update/${id}`,
  };
}

/** Recherche d'organisations pour le système de mentions (@Entreprise). */
export async function searchOrganizations(accessToken: string, query: string) {
  const res = await liFetch(
    `/organizations?q=vanityName&vanityName=${encodeURIComponent(query)}`,
    accessToken,
  );
  return res.json();
}
