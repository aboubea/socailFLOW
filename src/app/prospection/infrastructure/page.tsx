import { AlertTriangle, CheckCircle2, Flame, Globe2, ShieldCheck, XCircle } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { demoDomains, demoMailboxes } from '@/lib/coldmail/data';
import { WARMUP_RAMP } from '@/lib/coldmail/warmup';

function DnsBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className={`chip ${ok ? 'bg-emerald-50 text-success' : 'bg-red-50 text-danger'}`}>
      {ok ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
      {label}
    </span>
  );
}

export default function InfrastructurePage() {
  return (
    <>
      <PageHeader
        title="Infrastructure d'envoi"
        subtitle="Domaines cloisonnés · DNS (SPF / DKIM / DMARC) · boîtes Google Workspace · warm-up Mailreach permanent."
      />
      <div className="space-y-5 px-8 pb-10 pt-4">
        {/* Règle n°1 */}
        <div className="card border-l-4 border-l-warning p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-warning">
            <AlertTriangle size={16} />
            Règle n°1 — jamais le domaine principal pour la prospection
          </p>
          <p className="mt-1 text-xs text-gray-500">
            <span className="font-mono">mlenergie.fr</span> est réservé au site internet, à la
            signature et à la facturation. Les envois passent uniquement par les domaines
            secondaires ci-dessous (~10 €/an chacun).
          </p>
        </div>

        {/* Domaines */}
        <section className="card overflow-hidden">
          <h2 className="flex items-center gap-2 px-5 pt-5 text-h3">
            <Globe2 size={18} className="text-primary" />
            Domaines
          </h2>
          <table className="mt-3 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
                <th className="px-5 py-3 font-medium">Domaine</th>
                <th className="px-5 py-3 font-medium">Rôle</th>
                <th className="px-5 py-3 font-medium">DNS</th>
                <th className="px-5 py-3 font-medium">Tracking (Mailjet)</th>
                <th className="px-5 py-3 font-medium">Santé</th>
              </tr>
            </thead>
            <tbody>
              {demoDomains.map((d) => (
                <tr key={d.domain} className="border-b border-gray-50 transition hover:bg-gray-50/60">
                  <td className="px-5 py-3 font-mono text-xs font-medium">{d.domain}</td>
                  <td className="px-5 py-3">
                    {d.role === 'principal' ? (
                      <span className="chip bg-gray-100 text-gray-600">Vitrine — exclu des envois</span>
                    ) : (
                      <span className="chip bg-primary-50 text-primary">Prospection</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span className="flex flex-wrap gap-1.5">
                      <DnsBadge ok={d.spf} label="SPF" />
                      <DnsBadge ok={d.dkim} label="DKIM" />
                      <span
                        className={`chip ${
                          d.dmarc === 'quarantine' ? 'bg-emerald-50 text-success' : 'bg-amber-50 text-warning'
                        }`}
                      >
                        DMARC p={d.dmarc}
                      </span>
                    </span>
                  </td>
                  <td className="px-5 py-3 font-mono text-[11px] text-gray-500">
                    {d.role === 'principal' ? '—' : d.tracking ? `track. · mail. · link.` : 'à configurer'}
                  </td>
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-2">
                      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-100">
                        <span
                          className={`block h-full rounded-full ${
                            d.health >= 90 ? 'bg-success' : d.health >= 70 ? 'bg-warning' : 'bg-danger'
                          }`}
                          style={{ width: `${d.health}%` }}
                        />
                      </span>
                      <span className="text-xs font-medium">{d.health}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-5 pb-4 pt-2 text-xs text-gray-400">
            SPF : <span className="font-mono">v=spf1 include:spf.mailjet.com include:_spf.google.com ~all</span> ·
            DMARC : <span className="font-mono">p=none</span> au départ puis <span className="font-mono">p=quarantine</span> après 30 jours.
          </p>
        </section>

        {/* Boîtes + warm-up */}
        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
            <h2 className="flex items-center gap-2 text-h3">
              <Flame size={18} className="text-primary" />
              Boîtes & warm-up Mailreach
            </h2>
            <span className="flex flex-wrap gap-1.5">
              {WARMUP_RAMP.map((s) => (
                <span key={s.week} className="chip bg-gray-100 font-mono text-gray-600">
                  S{s.week} : {s.min}-{s.max}/j
                </span>
              ))}
            </span>
          </div>
          <table className="mt-3 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
                <th className="px-5 py-3 font-medium">Boîte</th>
                <th className="px-5 py-3 font-medium">Warm-up</th>
                <th className="px-5 py-3 font-medium">Inbox Rate</th>
                <th className="px-5 py-3 font-medium">Spam Rate</th>
                <th className="px-5 py-3 font-medium">Prospection (jour)</th>
              </tr>
            </thead>
            <tbody>
              {demoMailboxes.map((m) => {
                const ready = m.week > 4;
                const inboxOk = m.inboxRate >= 90;
                return (
                  <tr key={m.email} className="border-b border-gray-50 transition hover:bg-gray-50/60">
                    <td className="px-5 py-3 font-mono text-xs font-medium">{m.email}</td>
                    <td className="px-5 py-3">
                      <span className={`chip ${ready ? 'bg-emerald-50 text-success' : 'bg-amber-50 text-warning'}`}>
                        {ready ? 'Permanent' : `Semaine ${m.week}/4`}
                      </span>
                    </td>
                    <td className={`px-5 py-3 text-sm font-semibold ${inboxOk ? 'text-success' : 'text-danger'}`}>
                      {m.inboxRate.toFixed(1).replace('.', ',')}%
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-600">{m.spamRate.toFixed(1).replace('.', ',')}%</td>
                    <td className="px-5 py-3">
                      {m.quota > 0 ? (
                        <span className="flex items-center gap-2">
                          <span className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
                            <span
                              className="block h-full rounded-full bg-primary"
                              style={{ width: `${(m.sentToday / m.quota) * 100}%` }}
                            />
                          </span>
                          <span className="font-mono text-xs text-gray-500">
                            {m.sentToday}/{m.quota}
                          </span>
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">en warm-up — pas d&apos;envoi</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="flex items-center gap-1.5 px-5 pb-4 pt-2 text-xs text-gray-400">
            <ShieldCheck size={13} />
            Double authentification activée sur Google Workspace, Mailjet et Apollo. Objectif Mailreach : Inbox Rate &gt; 90 %.
          </p>
        </section>
      </div>
    </>
  );
}
