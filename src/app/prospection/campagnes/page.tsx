import { Filter, Play, Target, Workflow } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { demoSegments } from '@/lib/coldmail/data';

const sequence = [
  { step: 'Étape 1 — J0', subject: 'Votre facture énergie {{societe}}', note: 'Email texte brut, sans tracking' },
  { step: 'Relance 1 — J+4', subject: 'Re: Votre facture énergie {{societe}}', note: 'Question courte, 3 lignes' },
  { step: 'Relance 2 — J+9', subject: 'Audit énergétique — dernière relance', note: 'Break-up email, opt-out clair' },
];

export default function CampagnesPage() {
  return (
    <>
      <PageHeader
        title="Campagnes"
        subtitle="Segments ICP Apollo → séquences Mailjet → classification automatique des réponses."
      />
      <div className="space-y-5 px-8 pb-10 pt-4">
        {/* Segments ICP */}
        <section>
          <h2 className="flex items-center gap-2 pb-3 text-h3">
            <Target size={18} className="text-primary" />
            Segments ICP (Apollo)
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {demoSegments.map((segment) => (
              <article key={segment.name} className="card p-5 transition hover:shadow-soft-lg">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">{segment.name}</h3>
                  <span className="chip bg-primary-50 text-primary">{segment.prospects} prospects</span>
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                  <Filter size={12} />
                  France · 10-500 employés
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {segment.titles.map((title) => (
                    <span key={title} className="chip bg-gray-100 text-gray-600">
                      {title}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {/* Séquence active */}
          <section className="card p-5">
            <div className="flex items-center justify-between pb-4">
              <h2 className="text-h3">Séquence — Audit énergétique Industrie</h2>
              <span className="chip bg-emerald-50 text-success">
                <Play size={11} />
                Active
              </span>
            </div>
            <ol className="space-y-3">
              {sequence.map((step, i) => (
                <li key={step.step} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <div className="flex-1 rounded-card border border-gray-100 p-3">
                    <p className="text-xs font-semibold text-gray-500">{step.step}</p>
                    <p className="mt-0.5 font-mono text-xs">{step.subject}</p>
                    <p className="mt-1 text-[11px] text-gray-400">{step.note}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="pt-3 text-xs text-gray-400">
              Variables : <span className="font-mono">{'{{prenom}}'}</span> ·{' '}
              <span className="font-mono">{'{{societe}}'}</span>. Les relances sont annulées
              automatiquement dès qu&apos;un prospect répond.
            </p>
          </section>

          {/* Workflows d'automatisation */}
          <section className="card p-5">
            <h2 className="flex items-center gap-2 pb-4 text-h3">
              <Workflow size={18} className="text-primary" />
              Automatisations (style n8n)
            </h2>
            <div className="space-y-4">
              <div className="rounded-card border border-gray-100 p-4">
                <p className="text-xs font-semibold text-gray-500">Workflow n°1 — Acquisition</p>
                <p className="mt-2 font-mono text-xs leading-relaxed text-gray-600">
                  Apollo → Export CSV → <span className="text-primary">/api/prospection/import</span> →
                  vérification email (format, doublons, blacklist) → CRM
                </p>
              </div>
              <div className="rounded-card border border-gray-100 p-4">
                <p className="text-xs font-semibold text-gray-500">Workflow n°2 — Réponses</p>
                <p className="mt-2 font-mono text-xs leading-relaxed text-gray-600">
                  Prospect répond → Webhook Mailjet →{' '}
                  <span className="text-primary">/api/prospection/webhooks/mailjet</span> → GPT →
                  classification
                </p>
                <ul className="mt-3 space-y-1 text-xs text-gray-500">
                  <li>✅ Intéressé → créer une tâche</li>
                  <li>📞 À rappeler → créer un rappel (J+7)</li>
                  <li>🚫 Refus → blacklist + relances annulées</li>
                  <li>📂 Hors cible → archiver</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
