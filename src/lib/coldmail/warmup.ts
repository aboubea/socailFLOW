/**
 * Rampe de warm-up (Mailreach) et montée en charge des envois.
 *
 * Warm-up par boîte (emails warm-up/jour) :
 *   Semaine 1 : 5-10 · Semaine 2 : 15-25 · Semaine 3 : 25-40 · Semaine 4 : 40-60
 *
 * Prospection par boîte (emails de campagne/jour) :
 *   Mois 1 : 20 · Mois 2 : 40 · Mois 3+ : 60
 *   → 10 boîtes = 200 / 400 / 600 emails/jour
 */

export const WARMUP_RAMP = [
  { week: 1, min: 5, max: 10 },
  { week: 2, min: 15, max: 25 },
  { week: 3, min: 25, max: 40 },
  { week: 4, min: 40, max: 60 },
] as const;

export const CAMPAIGN_RAMP = [
  { month: 1, perMailbox: 20 },
  { month: 2, perMailbox: 40 },
  { month: 3, perMailbox: 60 },
] as const;

/** Objectif Mailreach : Inbox Rate > 90 %. */
export const INBOX_RATE_TARGET = 90;

/** Une boîte est prête pour la prospection après 4 semaines de warm-up. */
export const WARMUP_READY_WEEKS = 4;

function weeksSince(date: Date, now = new Date()): number {
  return Math.floor((now.getTime() - date.getTime()) / (7 * 24 * 3600 * 1000)) + 1;
}

function monthsSince(date: Date, now = new Date()): number {
  return Math.floor((now.getTime() - date.getTime()) / (30 * 24 * 3600 * 1000)) + 1;
}

/** Volume de warm-up du jour pour une boîte (borne haute de la rampe). */
export function warmupDailyVolume(warmupStartedAt: Date, now = new Date()): number {
  const week = weeksSince(warmupStartedAt, now);
  const stage = WARMUP_RAMP.find((s) => s.week === week);
  if (stage) return stage.max;
  return week > WARMUP_RAMP.length ? WARMUP_RAMP[WARMUP_RAMP.length - 1].max : 0;
}

/**
 * Quota de prospection du jour pour une boîte.
 * 0 tant que le warm-up initial (4 semaines) n'est pas terminé,
 * ou si l'Inbox Rate Mailreach passe sous l'objectif.
 */
export function campaignDailyQuota(
  warmupStartedAt: Date | null,
  inboxRate: number,
  now = new Date(),
): number {
  if (!warmupStartedAt) return 0;
  const week = weeksSince(warmupStartedAt, now);
  if (week <= WARMUP_READY_WEEKS) return 0;
  if (inboxRate > 0 && inboxRate < INBOX_RATE_TARGET) return 0; // pause auto délivrabilité

  const month = monthsSince(warmupStartedAt, now);
  const stage =
    CAMPAIGN_RAMP.find((s) => s.month === month) ?? CAMPAIGN_RAMP[CAMPAIGN_RAMP.length - 1];
  return stage.perMailbox;
}

/** Étiquette de la phase de warm-up pour l'UI. */
export function warmupStageLabel(warmupStartedAt: Date | null, now = new Date()): string {
  if (!warmupStartedAt) return 'Non démarré';
  const week = weeksSince(warmupStartedAt, now);
  if (week <= WARMUP_READY_WEEKS) {
    const stage = WARMUP_RAMP.find((s) => s.week === week)!;
    return `Semaine ${week} · ${stage.min}-${stage.max}/jour`;
  }
  return 'Warm-up permanent';
}
