import { CheckCircle2, Mail, ShieldCheck, TrendingUp } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { pilotKpis, rampPlan, sendHistory } from '@/lib/coldmail/data';

const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export default function ProspectionPage() {
  const max = Math.max(...sendHistory);
  return (
    <>
      <PageHeader
        title="Prospection — Pilotage"
        subtitle="Relevé du matin : délivrabilité d'abord, business ensuite."
      />
      <div className="space-y-5 px-8 pb-10 pt-4">
        {/* Délivrabilité */}
        <section>
          <h2 className="flex items-center gap-2 pb-3 text-h3">
            <ShieldCheck size={18} className="text-primary" />
            Délivrabilité
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {pilotKpis.deliverability.map((kpi) => (
              <article key={kpi.label} className="card p-5">
                <p className="text-xs text-gray-500">{kpi.label}</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <p className="text-2xl font-bold tracking-tight">{kpi.value}</p>
                  <span className={`chip ${kpi.ok ? 'bg-emerald-50 text-success' : 'bg-red-50 text-danger'}`}>
                    <CheckCircle2 size={12} />
                    objectif {kpi.target}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Business */}
        <section>
          <h2 className="flex items-center gap-2 pb-3 text-h3">
            <TrendingUp size={18} className="text-primary" />
            Business
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
            {pilotKpis.business.map((kpi) => (
              <article key={kpi.label} className="card p-5">
                <p className="text-xs text-gray-500">{kpi.label}</p>
                <p className="mt-1 text-2xl font-bold tracking-tight">{kpi.value}</p>
                <p className="mt-1 text-xs text-gray-400">cible : {kpi.target}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {/* Volume d'envoi */}
          <section className="card p-5">
            <h2 className="flex items-center gap-2 pb-5 text-h3">
              <Mail size={18} className="text-primary" />
              Emails envoyés — 7 derniers jours
            </h2>
            <div className="flex h-44 items-end gap-3">
              {sendHistory.map((v, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[11px] font-medium text-gray-500">{v}</span>
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-primary to-primary-300 transition hover:opacity-80"
                    style={{ height: `${(v / max) * 100}%` }}
                  />
                  <span className="text-[11px] text-gray-400">{days[i]}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Montée en charge */}
          <section className="card p-5">
            <h2 className="text-h3 pb-4">Montée en charge — 10 boîtes</h2>
            <ul className="space-y-3">
              {rampPlan.map((stage) => (
                <li
                  key={stage.month}
                  className={`flex items-center justify-between rounded-card border px-4 py-3 ${
                    stage.current ? 'border-primary bg-primary-50' : 'border-gray-100'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {stage.month}
                      {stage.current && <span className="chip ml-2 bg-primary text-white">en cours</span>}
                    </p>
                    <p className="text-xs text-gray-500">{stage.perBox} emails/jour par boîte</p>
                  </div>
                  <p className="text-xl font-bold text-primary">{stage.total}/j</p>
                </li>
              ))}
            </ul>
            <p className="pt-3 text-xs text-gray-400">
              La rampe est appliquée automatiquement par le worker d&apos;envoi : une boîte dont
              l&apos;Inbox Rate Mailreach passe sous 90 % est mise en pause.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
