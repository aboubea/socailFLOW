import PageHeader from '@/components/layout/PageHeader';

const groups = [
  {
    name: 'Automatisation',
    tags: ['#automatisation', '#productivite', '#entreprise', '#ia', '#nocode'],
    usage: 34,
  },
  {
    name: 'Marque employeur',
    tags: ['#recrutement', '#teamlife', '#behindthescenes', '#culture'],
    usage: 21,
  },
  {
    name: 'Growth',
    tags: ['#marketing', '#socialmedia', '#growth', '#leadgen', '#b2b'],
    usage: 18,
  },
];

export default function HashtagsPage() {
  return (
    <>
      <PageHeader title="Hashtags" subtitle="Groupes de hashtags réutilisables avec autocomplétion dans l'éditeur." />
      <div className="grid grid-cols-1 gap-4 px-8 pb-10 pt-4 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => (
          <article key={group.name} className="card p-5 transition hover:shadow-soft-lg">
            <div className="flex items-center justify-between pb-3">
              <h2 className="text-sm font-semibold">{group.name}</h2>
              <span className="text-xs text-gray-400">{group.usage} utilisations</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {group.tags.map((tag) => (
                <span key={tag} className="chip bg-primary-50 font-mono text-primary">
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
