import { ArrowUpRight, CalendarCheck, CheckCircle2, Image as ImageIcon, TrendingUp, Users } from 'lucide-react';
import { kpis } from '@/lib/data';

const icons = {
  scheduled: { Icon: CalendarCheck, bg: 'bg-primary-50 text-primary' },
  published: { Icon: CheckCircle2, bg: 'bg-emerald-50 text-success' },
  accounts: { Icon: Users, bg: 'bg-blue-50 text-accent' },
  success: { Icon: TrendingUp, bg: 'bg-amber-50 text-warning' },
  media: { Icon: ImageIcon, bg: 'bg-pink-50 text-instagram' },
} as const;

export default function KpiCards() {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {kpis.map((kpi) => {
        const { Icon, bg } = icons[kpi.id as keyof typeof icons];
        return (
          <article key={kpi.id} className="card p-5 transition hover:shadow-soft-lg">
            <div className="flex items-start gap-3">
              <span className={`flex h-10 w-10 items-center justify-center rounded-card ${bg}`}>
                <Icon size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-gray-500">{kpi.label}</p>
                <p className="mt-1 text-2xl font-bold tracking-tight">{kpi.value}</p>
              </div>
            </div>
            {kpi.delta && (
              <p
                className={`mt-3 flex items-center gap-1 text-xs font-medium ${
                  kpi.deltaPositive ? 'text-success' : 'text-danger'
                }`}
              >
                <ArrowUpRight size={13} />
                {kpi.delta}
              </p>
            )}
            {kpi.sublabel && <p className="mt-3 text-xs text-gray-400">{kpi.sublabel}</p>}
          </article>
        );
      })}
    </section>
  );
}
