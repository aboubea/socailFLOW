import { AlertTriangle, CheckCircle2, Loader2, RotateCcw } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import PlatformIcon from '@/components/ui/PlatformIcon';
import type { Platform } from '@/lib/types';

const jobs: {
  id: string;
  title: string;
  platform: Platform;
  scheduledAt: string;
  attempts: number;
  state: 'waiting' | 'active' | 'completed' | 'failed';
  error?: string;
}[] = [
  { id: 'job-8f21', title: "Pourquoi l'automatisation est essentielle en 2024 ?", platform: 'linkedin', scheduledAt: "Aujourd'hui 12:00", attempts: 0, state: 'waiting' },
  { id: 'job-7c43', title: 'Reel - Behind the scenes', platform: 'instagram', scheduledAt: "Aujourd'hui 18:30", attempts: 0, state: 'waiting' },
  { id: 'job-6b09', title: 'Promo du jour', platform: 'instagram', scheduledAt: "Aujourd'hui 09:45", attempts: 1, state: 'completed' },
  { id: 'job-5a77', title: 'Story - Promo flash week-end', platform: 'instagram', scheduledAt: 'Hier 17:00', attempts: 3, state: 'failed', error: 'Meta Graph API : token expiré (code 190)' },
];

const stateUi = {
  waiting: { label: 'En attente', cls: 'bg-primary-50 text-primary', Icon: Loader2 },
  active: { label: 'Publication…', cls: 'bg-amber-50 text-warning', Icon: Loader2 },
  completed: { label: 'Publié', cls: 'bg-emerald-50 text-success', Icon: CheckCircle2 },
  failed: { label: 'Échec (DLQ)', cls: 'bg-red-50 text-danger', Icon: AlertTriangle },
} as const;

export default function FileAttentePage() {
  return (
    <>
      <PageHeader
        title="File d'attente"
        subtitle="Queue Redis / BullMQ — le scheduler vérifie les publications dues toutes les 30 secondes."
      />
      <div className="space-y-4 px-8 pb-10 pt-4">
        <div className="card border-l-4 border-l-danger p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-danger">
            <AlertTriangle size={16} />1 publication en dead-letter queue
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Après 3 tentatives en échec, les jobs sont déplacés en DLQ et une notification est envoyée.
          </p>
        </div>

        <div className="card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
                <th className="px-5 py-3.5 font-medium">Job</th>
                <th className="px-5 py-3.5 font-medium">Publication</th>
                <th className="px-5 py-3.5 font-medium">Prévu</th>
                <th className="px-5 py-3.5 font-medium">Tentatives</th>
                <th className="px-5 py-3.5 font-medium">État</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => {
                const ui = stateUi[job.state];
                return (
                  <tr key={job.id} className="border-b border-gray-50 align-top transition hover:bg-gray-50/60">
                    <td className="px-5 py-3.5 font-mono text-xs text-gray-400">{job.id}</td>
                    <td className="max-w-sm px-5 py-3.5">
                      <span className="flex items-center gap-2.5">
                        <PlatformIcon platform={job.platform} size={20} />
                        <span className="truncate font-medium text-gray-800">{job.title}</span>
                      </span>
                      {job.error && <p className="mt-1 pl-8 font-mono text-[11px] text-danger">{job.error}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">{job.scheduledAt}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">{job.attempts} / 3</td>
                    <td className="px-5 py-3.5">
                      <span className={`chip ${ui.cls}`}>
                        <ui.Icon size={12} />
                        {ui.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {job.state === 'failed' && (
                        <button className="btn-secondary px-2.5 py-1.5 text-xs">
                          <RotateCcw size={12} />
                          Relancer
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
