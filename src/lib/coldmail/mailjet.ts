/**
 * Client Mailjet — envoi (Send API v3.1) + parsing des webhooks
 * (Event API : bounce/spam/open · Parse API : réponses entrantes).
 * Docs : https://dev.mailjet.com/email/guides/send-api-v31/
 */

const SEND_URL = 'https://api.mailjet.com/v3.1/send';

function authHeader(): string {
  const key = process.env.MAILJET_API_KEY;
  const secret = process.env.MAILJET_SECRET_KEY;
  if (!key || !secret) throw new Error('MAILJET_API_KEY / MAILJET_SECRET_KEY manquants');
  return `Basic ${Buffer.from(`${key}:${secret}`).toString('base64')}`;
}

export interface SendColdEmailInput {
  fromEmail: string;       // boîte de prospection (domaine secondaire)
  fromName: string;
  toEmail: string;
  toName?: string;
  subject: string;
  /** Texte brut volontairement : pas de pixels ni tracking agressif au départ */
  textBody: string;
  /** ID interne (outbound_emails.id) pour corréler les webhooks */
  customId: string;
}

export async function sendColdEmail(input: SendColdEmailInput): Promise<{ messageId: string }> {
  const res = await fetch(SEND_URL, {
    method: 'POST',
    headers: { Authorization: authHeader(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      Messages: [
        {
          From: { Email: input.fromEmail, Name: input.fromName },
          To: [{ Email: input.toEmail, Name: input.toName ?? '' }],
          Subject: input.subject,
          TextPart: input.textBody,
          CustomID: input.customId,
          // Délivrabilité : pas de tracking de clics ni de pixel d'ouverture
          TrackOpens: 'disabled',
          TrackClicks: 'disabled',
        },
      ],
    }),
  });
  const json = await res.json();
  if (!res.ok || json.Messages?.[0]?.Status !== 'success') {
    throw new Error(`Mailjet Send API ${res.status}: ${JSON.stringify(json)}`);
  }
  return { messageId: String(json.Messages[0].To[0].MessageID) };
}

/** Événement Mailjet (Event API). */
export interface MailjetEvent {
  event: 'sent' | 'open' | 'click' | 'bounce' | 'blocked' | 'spam' | 'unsub';
  email: string;
  CustomID?: string;
  error?: string;
}

export function parseMailjetEvents(payload: unknown): MailjetEvent[] {
  const items = Array.isArray(payload) ? payload : [payload];
  return items
    .filter((e): e is Record<string, unknown> => !!e && typeof e === 'object' && 'event' in e)
    .map((e) => ({
      event: e.event as MailjetEvent['event'],
      email: String(e.email ?? ''),
      CustomID: e.CustomID ? String(e.CustomID) : undefined,
      error: e.error ? String(e.error) : undefined,
    }));
}

/** Réponse entrante (Parse API). */
export interface InboundReply {
  fromEmail: string;
  subject: string;
  textBody: string;
  customId?: string;
}

export function parseInboundReply(payload: Record<string, unknown>): InboundReply {
  return {
    fromEmail: String(payload.Sender ?? payload.From ?? ''),
    subject: String(payload.Subject ?? ''),
    textBody: String(payload['Text-part'] ?? payload.TextPart ?? ''),
    customId: payload.CustomID ? String(payload.CustomID) : undefined,
  };
}
