import PageHeader from '@/components/layout/PageHeader';
import PlatformIcon from '@/components/ui/PlatformIcon';

const metrics = [
  { label: 'Impressions', value: '128 4k', delta: '+14%' },
  { label: 'J’aime', value: '8 942', delta: '+9%' },
  { label: 'Commentaires', value: '1 203', delta: '+22%' },
  { label: 'Partages', value: '486', delta: '+5%' },
  { label: 'CTR estimé', value: '3,8%', delta: '+0,4 pt' },
];

const weekly = [42, 58, 35, 71, 64, 89, 53];
const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

const topPosts = [
  { platform: 'linkedin' as const, title: 'Étude de cas : +40% de leads pour Maloge', impressions: '24,1k', engagement: '6,2%' },
  { platform: 'instagram' as const, title: 'Reel - Behind the scenes', impressions: '18,7k', engagement: '8,9%' },
  { platform: 'linkedin' as const, title: 'Les tendances IA en 2024', impressions: '15,3k', engagement: '4,1%' },
  { platform: 'instagram' as const, title: 'Carrousel · 5 erreurs à éviter', impressions: '12,8k', engagement: '7,4%' },
];

export default function AnalyticsPage() {
  const max = Math.max(...weekly);
  return (
    <>
      <PageHeader title="Analytics" subtitle="Performance des 7 derniers jours · tous comptes confondus" />
      <div className="space-y-5 px-8 pb-10 pt-4">
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {metrics.map((m) => (
            <article key={m.label} className="card p-5">
              <p className="text-xs text-gray-500">{m.label}</p>
              <p className="mt-1 text-2xl font-bold tracking-tight">{m.value}</p>
              <p className="mt-1 text-xs font-medium text-success">{m.delta} vs S-1</p>
            </article>
          ))}
        </section>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <section className="card p-5">
            <h2 className="text-h3 pb-5">Impressions par jour</h2>
            <div className="flex h-48 items-end gap-3">
              {weekly.map((v, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-2">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-primary to-primary-300 transition hover:opacity-80"
                    style={{ height: `${(v / max) * 100}%` }}
                    title={`${v * 100} impressions`}
                  />
                  <span className="text-[11px] text-gray-400">{days[i]}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-h3 pb-4">Top publications</h2>
            <ul className="divide-y divide-gray-50">
              {topPosts.map((post) => (
                <li key={post.title} className="flex items-center gap-3 py-3">
                  <PlatformIcon platform={post.platform} size={22} />
                  <p className="min-w-0 flex-1 truncate text-sm font-medium text-gray-800">{post.title}</p>
                  <span className="text-xs text-gray-500">{post.impressions} imp.</span>
                  <span className="chip bg-emerald-50 text-success">{post.engagement}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
