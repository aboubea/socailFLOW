import { Bot } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { demoReplies } from '@/lib/coldmail/data';

const classificationUi = {
  interesse: { label: 'Intéressé', cls: 'bg-emerald-50 text-success' },
  a_rappeler: { label: 'À rappeler', cls: 'bg-amber-50 text-warning' },
  refus: { label: 'Refus', cls: 'bg-red-50 text-danger' },
  hors_cible: { label: 'Hors cible', cls: 'bg-gray-100 text-gray-600' },
} as const;

export default function ReponsesPage() {
  return (
    <>
      <PageHeader
        title="Réponses"
        subtitle="Chaque réponse entrante est classifiée par IA, puis l'action CRM est appliquée automatiquement."
      />
      <div className="px-8 pb-10 pt-4">
        <div className="card divide-y divide-gray-50">
          {demoReplies.map((reply) => {
            const ui = classificationUi[reply.classification];
            return (
              <article key={reply.from + reply.time} className="flex items-start gap-4 px-5 py-4 transition hover:bg-gray-50/60">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary">
                  {reply.from.split(' ').map((w) => w[0]).join('')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">
                    {reply.from} <span className="font-normal text-gray-400">· {reply.company}</span>
                  </p>
                  <p className="mt-0.5 text-sm text-gray-600">« {reply.excerpt} »</p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-gray-400">
                    <Bot size={12} />
                    Classifié par IA · confiance {Math.round(reply.confidence * 100)}% · {reply.action}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className={`chip ${ui.cls}`}>{ui.label}</span>
                  <p className="mt-1.5 text-[11px] text-gray-400">{reply.time}</p>
                </div>
              </article>
            );
          })}
        </div>
        <p className="pt-3 text-xs text-gray-400">
          Une réponse classée avec une confiance faible est convertie en rappel pour revue humaine.
          Les refus sont blacklistés définitivement et leurs relances en attente sont annulées.
        </p>
      </div>
    </>
  );
}
