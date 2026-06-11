import { Upload } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { demoProspects, pipelineStages } from '@/lib/coldmail/data';

export default function CrmPage() {
  return (
    <>
      <PageHeader
        title="CRM Prospects"
        subtitle="Pipeline : Nouveau → Contacté → Répondu → RDV pris → Audit réalisé → Client signé."
      />
      <div className="space-y-5 px-8 pb-10 pt-4">
        <div className="flex justify-end">
          <button className="btn-secondary text-primary">
            <Upload size={14} />
            Importer un export Apollo (CSV)
          </button>
        </div>

        {/* Kanban pipeline */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {pipelineStages.map((stage) => {
            const items = demoProspects.filter((p) => p.stage === stage.id);
            return (
              <section key={stage.id} className="rounded-card bg-gray-50/80 p-2.5">
                <p className="flex items-center justify-between px-1.5 pb-2 text-xs font-semibold text-gray-600">
                  {stage.label}
                  <span className="chip bg-white text-gray-500 shadow-soft">{items.length}</span>
                </p>
                <div className="space-y-2">
                  {items.map((prospect) => (
                    <article
                      key={prospect.email}
                      draggable
                      className="card cursor-grab p-3 transition hover:shadow-soft-lg active:cursor-grabbing"
                    >
                      <p className="text-xs font-semibold leading-snug">{prospect.company}</p>
                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {prospect.contact} · {prospect.jobTitle}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="chip bg-primary-50 text-[10px] text-primary">{prospect.segment}</span>
                        <span className="text-[10px] text-gray-400">{prospect.lastContact}</span>
                      </div>
                    </article>
                  ))}
                  {items.length === 0 && (
                    <p className="px-1.5 py-4 text-center text-[11px] text-gray-300">Vide</p>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Table détail */}
        <section className="card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
                <th className="px-5 py-3.5 font-medium">Société</th>
                <th className="px-5 py-3.5 font-medium">Contact</th>
                <th className="px-5 py-3.5 font-medium">Fonction</th>
                <th className="px-5 py-3.5 font-medium">Email</th>
                <th className="px-5 py-3.5 font-medium">Statut</th>
                <th className="px-5 py-3.5 font-medium">Dernier contact</th>
                <th className="px-5 py-3.5 font-medium">Source</th>
              </tr>
            </thead>
            <tbody>
              {demoProspects.map((prospect) => (
                <tr key={prospect.email} className="border-b border-gray-50 transition hover:bg-gray-50/60">
                  <td className="px-5 py-3 font-medium text-gray-800">{prospect.company}</td>
                  <td className="px-5 py-3 text-gray-600">{prospect.contact}</td>
                  <td className="px-5 py-3 text-gray-500">{prospect.jobTitle}</td>
                  <td className="px-5 py-3 font-mono text-xs text-gray-500">{prospect.email}</td>
                  <td className="px-5 py-3">
                    <span className="chip bg-primary-50 text-primary">
                      {pipelineStages.find((s) => s.id === prospect.stage)?.label}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs text-gray-500">{prospect.lastContact}</td>
                  <td className="px-5 py-3">
                    <span className="chip bg-gray-100 text-gray-600">Apollo</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
