import PageHeader from '@/components/layout/PageHeader';
import PlatformIcon from '@/components/ui/PlatformIcon';
import type { Platform, PostStatus } from '@/lib/types';

const rows: {
  id: string;
  title: string;
  platform: Platform;
  account: string;
  date: string;
  status: PostStatus;
}[] = [
  { id: 'p1', title: "Pourquoi l'automatisation est essentielle en 2024 ?", platform: 'linkedin', account: 'Maloge', date: "Aujourd'hui · 12:00", status: 'scheduled' },
  { id: 'p2', title: 'Reel - Behind the scenes de notre dernier projet', platform: 'instagram', account: '@maloge', date: "Aujourd'hui · 18:30", status: 'scheduled' },
  { id: 'p3', title: 'Les tendances IA à suivre en 2024', platform: 'linkedin', account: 'Maloge', date: 'Demain · 09:30', status: 'scheduled' },
  { id: 'p4', title: 'Carrousel · 5 erreurs à éviter en social media', platform: 'instagram', account: '@maloge', date: '20/05 · 11:30', status: 'published' },
  { id: 'p5', title: 'Notre nouvelle offre est là !', platform: 'linkedin', account: 'Thomas', date: '21/05 · 14:00', status: 'published' },
  { id: 'p6', title: 'Story - Promo flash week-end', platform: 'instagram', account: '@maloge.co', date: '19/05 · 17:00', status: 'failed' },
  { id: 'p7', title: 'Étude de cas : +40% de leads pour Maloge', platform: 'linkedin', account: 'Maloge', date: '—', status: 'draft' },
];

const statusChip: Record<PostStatus, { label: string; cls: string }> = {
  draft: { label: 'Brouillon', cls: 'bg-gray-100 text-gray-600' },
  scheduled: { label: 'Programmé', cls: 'bg-primary-50 text-primary' },
  queued: { label: 'En file', cls: 'bg-blue-50 text-accent' },
  publishing: { label: 'Publication…', cls: 'bg-amber-50 text-warning' },
  published: { label: 'Publié', cls: 'bg-emerald-50 text-success' },
  failed: { label: 'Erreur', cls: 'bg-red-50 text-danger' },
};

export default function PublicationsPage() {
  return (
    <>
      <PageHeader title="Publications" subtitle="Toutes vos publications, du brouillon à la mise en ligne." />
      <div className="px-8 pb-10 pt-4">
        <div className="card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
                <th className="px-5 py-3.5 font-medium">Publication</th>
                <th className="px-5 py-3.5 font-medium">Compte</th>
                <th className="px-5 py-3.5 font-medium">Date</th>
                <th className="px-5 py-3.5 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const chip = statusChip[row.status];
                return (
                  <tr key={row.id} className="border-b border-gray-50 transition hover:bg-gray-50/60">
                    <td className="max-w-md px-5 py-3.5">
                      <span className="flex items-center gap-2.5">
                        <PlatformIcon platform={row.platform} size={20} />
                        <span className="truncate font-medium text-gray-800">{row.title}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{row.account}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{row.date}</td>
                    <td className="px-5 py-3.5">
                      <span className={`chip ${chip.cls}`}>{chip.label}</span>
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
