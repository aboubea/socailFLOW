import PageHeader from '@/components/layout/PageHeader';
import PlatformIcon from '@/components/ui/PlatformIcon';

const messages = [
  { platform: 'linkedin' as const, author: 'Claire Dubois', text: 'Super article, est-ce que vous proposez un audit gratuit ?', time: 'il y a 12 min', unread: true },
  { platform: 'instagram' as const, author: '@studio.kova', text: '🔥🔥 Le reel est top, on peut collaborer ?', time: 'il y a 1 h', unread: true },
  { platform: 'linkedin' as const, author: 'Marc Lefèvre', text: "Merci pour le partage, très pertinent sur l'IA.", time: 'il y a 3 h', unread: false },
  { platform: 'instagram' as const, author: '@emma.design', text: 'Quel outil utilisez-vous pour planifier ?', time: 'hier', unread: false },
];

export default function InboxPage() {
  return (
    <>
      <PageHeader title="Inbox" subtitle="Commentaires et messages de tous vos comptes, centralisés." />
      <div className="px-8 pb-10 pt-4">
        <div className="card divide-y divide-gray-50">
          {messages.map((message) => (
            <button
              key={message.author}
              className="flex w-full items-start gap-3.5 px-5 py-4 text-left transition hover:bg-gray-50/60"
            >
              <PlatformIcon platform={message.platform} size={26} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  {message.author}
                  {message.unread && <span className="h-2 w-2 rounded-full bg-primary" />}
                </p>
                <p className="truncate text-sm text-gray-500">{message.text}</p>
              </div>
              <span className="shrink-0 text-xs text-gray-400">{message.time}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
