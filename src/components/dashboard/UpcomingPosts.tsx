import { upcomingPosts } from '@/lib/data';
import PlatformIcon from '@/components/ui/PlatformIcon';

export default function UpcomingPosts() {
  return (
    <section className="card p-5">
      <div className="flex items-center justify-between pb-4">
        <h2 className="text-h3">À venir</h2>
        <a href="/file-attente" className="text-xs font-medium text-primary hover:underline">
          Voir tout
        </a>
      </div>
      <ul className="space-y-4">
        {upcomingPosts.map((post) => (
          <li key={post.id} className="flex items-start gap-3">
            <div className="w-16 shrink-0 border-l-2 border-primary/60 pl-2">
              <p className="text-[11px] font-medium text-gray-500">{post.dateLabel}</p>
              <p className="text-sm font-semibold">{post.timeLabel}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.thumbnail}
              alt=""
              className="h-14 w-14 shrink-0 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-1.5">
                <PlatformIcon platform={post.platform} size={16} />
                <p className="line-clamp-2 text-xs font-medium leading-snug text-gray-700">
                  {post.title}
                </p>
              </div>
              <span className="chip mt-1.5 bg-primary-50 text-primary">Programmé</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
