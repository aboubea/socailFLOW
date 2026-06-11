/**
 * Classification IA des réponses (OpenAI) + action CRM associée.
 *
 *   Intéressé   → créer une tâche
 *   À rappeler  → créer un rappel
 *   Refus       → blacklist
 *   Hors cible  → archiver
 */

export type ReplyClassification = 'interesse' | 'a_rappeler' | 'refus' | 'hors_cible';

export interface ClassificationResult {
  classification: ReplyClassification;
  confidence: number;
  /** Rédaction assistée : proposition de réponse */
  suggestedReply: string;
}

export const CLASSIFICATION_ACTIONS: Record<
  ReplyClassification,
  { label: string; action: string }
> = {
  interesse: { label: 'Intéressé', action: 'Créer une tâche' },
  a_rappeler: { label: 'À rappeler', action: 'Créer un rappel' },
  refus: { label: 'Refus', action: 'Blacklister' },
  hors_cible: { label: 'Hors cible', action: 'Archiver' },
};

const SYSTEM_PROMPT = `Tu classifies des réponses à des emails de prospection B2B (audits énergétiques).
Réponds uniquement en JSON : {"classification": "interesse"|"a_rappeler"|"refus"|"hors_cible", "confidence": 0-1, "suggested_reply": "..."}
- interesse : demande d'info, de RDV, question sur l'offre
- a_rappeler : pas maintenant, revenez plus tard, personne en congé
- refus : non explicite, désinscription, agacement
- hors_cible : mauvaise personne, entreprise non concernée, auto-répondeur permanent
suggested_reply : brouillon de réponse courte et professionnelle en français (vide si refus/hors_cible).`;

export async function classifyReply(
  subject: string,
  body: string,
): Promise<ClassificationResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY manquant');

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Objet : ${subject}\n\n${body}` },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI API ${res.status}: ${await res.text()}`);

  const json = await res.json();
  const parsed = JSON.parse(json.choices[0].message.content);
  const classification: ReplyClassification = [
    'interesse',
    'a_rappeler',
    'refus',
    'hors_cible',
  ].includes(parsed.classification)
    ? parsed.classification
    : 'a_rappeler'; // doute → revue humaine via rappel

  return {
    classification,
    confidence: Number(parsed.confidence ?? 0.5),
    suggestedReply: String(parsed.suggested_reply ?? ''),
  };
}
