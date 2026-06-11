# SocialFlow

Plateforme SaaS de planification et publication automatique de contenus sociaux multi-réseaux (**LinkedIn + Instagram**), multi-tenant, pensée pour les agences.

![Stack](https://img.shields.io/badge/Next.js%2014-black) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E) ![BullMQ](https://img.shields.io/badge/BullMQ%20%2B%20Redis-red)

## ✨ Fonctionnalités

- **Tableau de bord** : KPIs (programmées, publiées, taux de réussite…), calendrier éditorial, publications à venir
- **Post creator** : éditeur riche, multi-comptes, médias, hashtags/mentions, **aperçu live LinkedIn & Instagram**
- **Calendrier** : vues jour / semaine / mois, drag & drop, code couleur par plateforme et statut
- **Scheduling engine** : cron worker (30 s) → queue Redis/BullMQ → publication automatique
- **Publishing engine** : LinkedIn UGC Post API + Meta Graph API (Instagram Business Publishing), upload média, retries ×3, dead-letter queue
- **IA Rédaction** : génération de posts structurés (objectif / audience / ton → JSON)
- **Analytics** : impressions, likes, commentaires, partages, CTR estimé
- **Multi-tenant** : workspaces isolés par Row Level Security (Supabase)
- **Prospection / Cold mailing** : domaines cloisonnés, warm-up Mailreach, segments ICP Apollo, séquences Mailjet, classification IA des réponses, CRM pipeline

## 🏗️ Architecture

```
Post créé → Draft saved
      ↓
scheduled_posts (Postgres)
      ↓
Scheduler worker (cron 30s)        workers/scheduler.ts
      ↓  verrou optimiste (locked_at)
Queue Redis / BullMQ               workers/queue.ts
      ↓  3 retries + backoff exponentiel
Worker publish engine              workers/publisher.ts
      ↓  refresh OAuth · upload médias · format par plateforme
API LinkedIn / Instagram           src/lib/social/{linkedin,instagram}.ts
      ↓
published_posts + logs + analytics + notifications
```

| Couche | Techno |
|---|---|
| Frontend | Next.js 14 (App Router), Tailwind CSS, lucide-react |
| Backend | Supabase (PostgreSQL + Auth + Storage), API routes Next.js |
| Queue / scheduling | Redis + BullMQ |
| Sécurité | RLS par workspace, JWT, tokens OAuth chiffrés AES-256-GCM |
| Cold mailing | Mailjet (envoi + webhooks), Mailreach (warm-up), Apollo (acquisition), OpenAI (classification) |

## 📬 Module Prospection / Cold Mailing

```
Apollo → Export CSV → /api/prospection/import
   (vérification email : format, doublons, blacklist)
        ↓
CRM Prospects (pipeline Nouveau → … → Client signé)
        ↓
Campagnes / séquences (J0, J+4, J+9 · variables {{prenom}} {{societe}})
        ↓
workers/coldmail-sender.ts
   · rampe automatique : mois 1 = 20/j/boîte → mois 2 = 40 → mois 3 = 60
   · 10 boîtes = 200 → 400 → 600 emails/jour
   · pause auto si Inbox Rate Mailreach < 90 %
   · texte brut, tracking ouvertures/clics désactivé
        ↓
Mailjet Send API (domaines secondaires uniquement — jamais le domaine principal)
        ↓
Réponse → Webhook Mailjet → /api/prospection/webhooks/mailjet → OpenAI
   · Intéressé   → tâche CRM
   · À rappeler  → rappel (J+7)
   · Refus       → blacklist + relances annulées
   · Hors cible  → archive
```

**Infrastructure recommandée** (gérée dans `/prospection/infrastructure`) :
- 5 domaines secondaires (~50 €/an) × 2 boîtes Google Workspace = 10 boîtes
- SPF `v=spf1 include:spf.mailjet.com include:_spf.google.com ~all`, DKIM signé partout, DMARC `p=none` → `p=quarantine` après 30 jours
- Sous-domaines de tracking `track.` / `mail.` / `link.` (Mailjet)
- Warm-up Mailreach permanent : S1 5-10 → S2 15-25 → S3 25-40 → S4 40-60 emails/jour
- 2FA sur Google, Mailjet et Apollo

## 📂 Structure

```
src/
  app/                  pages (tableau de bord, calendrier, publications, médias,
                        file d'attente, analytics, inbox, hashtags, ia, paramètres)
  app/prospection/      pilotage, infrastructure, campagnes, crm, réponses
  app/api/posts/schedule/        endpoint de planification
  app/api/prospection/import/    import CSV Apollo → CRM
  app/api/prospection/webhooks/  webhook Mailjet (réponses + bounces)
  components/           UI (sidebar, calendrier, post creator, aperçus live…)
  lib/social/           clients LinkedIn UGC API & Meta Graph API
  lib/coldmail/         Mailjet, warm-up, classification OpenAI, import Apollo
  lib/security/         chiffrement des tokens OAuth
  lib/supabase/         clients browser / service-role
workers/
  scheduler.ts          cron 30 s → enqueue des posts dus
  publisher.ts          consommation queue → publication réelle
  coldmail-sender.ts    envoi prospection (rampe + quotas + jitter humain)
  queue.ts              définition BullMQ + dead-letter queue
supabase/migrations/    schéma SQL complet + RLS
```

## 🚀 Démarrage

```bash
cp .env.example .env.local      # renseigner Supabase, Redis, LinkedIn, Meta
npm install
npm run dev                     # app sur http://localhost:3000

# workers (nécessitent Redis + Supabase configurés)
npm run worker:scheduler
npm run worker:publisher
npm run worker:coldmail
```

Appliquer le schéma : `supabase db push` (ou exécuter `supabase/migrations/0001_init.sql`).

> Sans variables d'environnement, l'interface fonctionne avec des données de démonstration.

## 🧪 Edge cases gérés

- Token expiré → refresh automatique avant publication
- Échec API → 3 retries (backoff exponentiel) puis dead-letter queue + notification
- Échec d'upload média → rollback du post (route `/api/posts/schedule`)
- Double-publication → verrou optimiste `locked_at` + jobId idempotent
- Mention non résolue → fallback texte brut

## 📈 Roadmap V2

TikTok API · YouTube Shorts · AI hashtag optimizer · Viral score prediction · Workflow d'approbation d'équipe · Content recycling
