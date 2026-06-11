/** Données de démonstration du module Prospection (ML Énergie). */

export interface DemoDomain {
  domain: string;
  role: 'principal' | 'prospection';
  spf: boolean;
  dkim: boolean;
  dmarc: 'none' | 'quarantine';
  tracking: boolean;
  health: number;
}

export const demoDomains: DemoDomain[] = [
  { domain: 'mlenergie.fr', role: 'principal', spf: true, dkim: true, dmarc: 'quarantine', tracking: false, health: 100 },
  { domain: 'mlenergie-pro.fr', role: 'prospection', spf: true, dkim: true, dmarc: 'quarantine', tracking: true, health: 96 },
  { domain: 'monauditenergie.fr', role: 'prospection', spf: true, dkim: true, dmarc: 'quarantine', tracking: true, health: 94 },
  { domain: 'audit-energie-france.fr', role: 'prospection', spf: true, dkim: true, dmarc: 'none', tracking: true, health: 88 },
  { domain: 'conseil-energie-france.fr', role: 'prospection', spf: true, dkim: false, dmarc: 'none', tracking: false, health: 62 },
  { domain: 'experts-energie.fr', role: 'prospection', spf: true, dkim: true, dmarc: 'none', tracking: true, health: 91 },
];

export interface DemoMailbox {
  email: string;
  week: number; // semaine de warm-up (5 = terminé)
  inboxRate: number;
  spamRate: number;
  sentToday: number;
  quota: number;
}

export const demoMailboxes: DemoMailbox[] = [
  { email: 'antoine@mlenergie-pro.fr', week: 5, inboxRate: 96.2, spamRate: 1.1, sentToday: 38, quota: 40 },
  { email: 'contact@mlenergie-pro.fr', week: 5, inboxRate: 94.8, spamRate: 1.6, sentToday: 40, quota: 40 },
  { email: 'audit@monauditenergie.fr', week: 5, inboxRate: 93.1, spamRate: 2.0, sentToday: 36, quota: 40 },
  { email: 'conseil@monauditenergie.fr', week: 5, inboxRate: 95.4, spamRate: 0.9, sentToday: 40, quota: 40 },
  { email: 'etude@audit-energie-france.fr', week: 4, inboxRate: 91.7, spamRate: 2.4, sentToday: 0, quota: 0 },
  { email: 'contact@audit-energie-france.fr', week: 4, inboxRate: 92.3, spamRate: 2.1, sentToday: 0, quota: 0 },
  { email: 'contact@conseil-energie-france.fr', week: 2, inboxRate: 84.5, spamRate: 6.8, sentToday: 0, quota: 0 },
  { email: 'info@conseil-energie-france.fr', week: 2, inboxRate: 86.0, spamRate: 5.2, sentToday: 0, quota: 0 },
  { email: 'experts@experts-energie.fr', week: 3, inboxRate: 90.4, spamRate: 3.0, sentToday: 0, quota: 0 },
  { email: 'contact@experts-energie.fr', week: 3, inboxRate: 89.8, spamRate: 3.3, sentToday: 0, quota: 0 },
];

export const demoSegments = [
  { name: 'Industrie', prospects: 412, titles: ['CEO', 'DG', 'Resp. Maintenance'] },
  { name: 'Transport', prospects: 268, titles: ['CEO', 'DAF', 'Resp. Achats'] },
  { name: 'Logistique', prospects: 305, titles: ['Founder', 'DG', 'Resp. Achats'] },
  { name: 'Agroalimentaire', prospects: 197, titles: ['CEO', 'DAF', 'Resp. Maintenance'] },
];

export type PipelineStage =
  | 'nouveau'
  | 'contacte'
  | 'repondu'
  | 'rdv_pris'
  | 'audit_realise'
  | 'client_signe';

export const pipelineStages: { id: PipelineStage; label: string }[] = [
  { id: 'nouveau', label: 'Nouveau' },
  { id: 'contacte', label: 'Contacté' },
  { id: 'repondu', label: 'Répondu' },
  { id: 'rdv_pris', label: 'RDV pris' },
  { id: 'audit_realise', label: 'Audit réalisé' },
  { id: 'client_signe', label: 'Client signé' },
];

export interface DemoProspect {
  company: string;
  contact: string;
  jobTitle: string;
  email: string;
  segment: string;
  stage: PipelineStage;
  lastContact: string;
}

export const demoProspects: DemoProspect[] = [
  { company: 'Fonderie Lorraine SAS', contact: 'Pierre Moreau', jobTitle: 'DG', email: 'p.moreau@fonderie-lorraine.fr', segment: 'Industrie', stage: 'nouveau', lastContact: '—' },
  { company: 'TransEst Logistique', contact: 'Julie Lambert', jobTitle: 'DAF', email: 'j.lambert@transest.fr', segment: 'Transport', stage: 'nouveau', lastContact: '—' },
  { company: 'Ateliers Vosgiens', contact: 'Hugo Schneider', jobTitle: 'Resp. Maintenance', email: 'h.schneider@ateliers-vosgiens.fr', segment: 'Industrie', stage: 'contacte', lastContact: 'Hier' },
  { company: 'FraisExpress', contact: 'Nadia Benali', jobTitle: 'Resp. Achats', email: 'n.benali@fraisexpress.fr', segment: 'Logistique', stage: 'contacte', lastContact: 'Il y a 2 j' },
  { company: 'Biscuiterie du Nord', contact: 'Marc Vandamme', jobTitle: 'CEO', email: 'm.vandamme@biscuiterie-nord.fr', segment: 'Agroalimentaire', stage: 'repondu', lastContact: "Aujourd'hui" },
  { company: 'MetalPro 57', contact: 'Sophie Klein', jobTitle: 'DAF', email: 's.klein@metalpro57.fr', segment: 'Industrie', stage: 'repondu', lastContact: 'Hier' },
  { company: 'Groupe Translor', contact: 'Antoine Ferry', jobTitle: 'CEO', email: 'a.ferry@translor.fr', segment: 'Transport', stage: 'rdv_pris', lastContact: 'Il y a 3 j' },
  { company: 'LaiterieCoop Est', contact: 'Camille Royer', jobTitle: 'DG', email: 'c.royer@laiteriecoop.fr', segment: 'Agroalimentaire', stage: 'rdv_pris', lastContact: 'Il y a 4 j' },
  { company: 'Plasturgie Meuse', contact: 'David Hoffmann', jobTitle: 'Founder', email: 'd.hoffmann@plasturgie-meuse.fr', segment: 'Industrie', stage: 'audit_realise', lastContact: 'Il y a 1 sem' },
  { company: 'Scierie des Ardennes', contact: 'Léa Martin', jobTitle: 'DG', email: 'l.martin@scierie-ardennes.fr', segment: 'Industrie', stage: 'client_signe', lastContact: 'Il y a 2 sem' },
];

export interface DemoReply {
  from: string;
  company: string;
  excerpt: string;
  classification: 'interesse' | 'a_rappeler' | 'refus' | 'hors_cible';
  confidence: number;
  action: string;
  time: string;
}

export const demoReplies: DemoReply[] = [
  { from: 'Marc Vandamme', company: 'Biscuiterie du Nord', excerpt: "Bonjour, votre audit m'intéresse. Pouvez-vous m'appeler cette semaine pour en discuter ?", classification: 'interesse', confidence: 0.97, action: 'Tâche créée', time: 'il y a 25 min' },
  { from: 'Sophie Klein', company: 'MetalPro 57', excerpt: 'Nous bouclons le budget en ce moment, revenez vers moi début juillet.', classification: 'a_rappeler', confidence: 0.92, action: 'Rappel créé (J+7)', time: 'il y a 2 h' },
  { from: 'Bruno Lopez', company: 'Garage Lopez', excerpt: 'Nous sommes un garage de 3 personnes, je ne pense pas être concerné.', classification: 'hors_cible', confidence: 0.95, action: 'Archivé', time: 'il y a 5 h' },
  { from: 'Isabelle Garnier', company: 'Tissages de l’Est', excerpt: 'Merci de ne plus me contacter, nous avons déjà un prestataire.', classification: 'refus', confidence: 0.99, action: 'Blacklisté', time: 'hier' },
  { from: 'Camille Royer', company: 'LaiterieCoop Est', excerpt: 'OK pour un rendez-vous mardi à 10h, envoyez-moi une invitation.', classification: 'interesse', confidence: 0.98, action: 'Tâche créée', time: 'hier' },
];

/** KPIs du dashboard de pilotage (relevé du matin). */
export const pilotKpis = {
  deliverability: [
    { label: 'Inbox Rate (Mailreach)', value: '93,4%', target: '> 90%', ok: true },
    { label: 'Bounce Rate', value: '1,8%', target: '< 3%', ok: true },
    { label: 'Spam Rate', value: '2,6%', target: '< 5%', ok: true },
  ],
  business: [
    { label: 'Emails envoyés (jour)', value: '154', target: '200' },
    { label: 'Réponses (semaine)', value: '31', target: '20-60' },
    { label: 'Réponses positives', value: '12', target: '—' },
    { label: 'RDV (semaine)', value: '7', target: '5-15' },
    { label: 'Audits (semaine)', value: '3', target: '2-5' },
    { label: 'Clients signés (mois)', value: '2', target: '1-3' },
  ],
};

export const rampPlan = [
  { month: 'Mois 1', perBox: 20, total: 200, current: true },
  { month: 'Mois 2', perBox: 40, total: 400, current: false },
  { month: 'Mois 3', perBox: 60, total: 600, current: false },
];

export const sendHistory = [112, 126, 134, 98, 145, 150, 154];
