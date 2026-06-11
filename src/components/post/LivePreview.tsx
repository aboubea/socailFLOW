'use client';

import { useState } from 'react';
import { Bookmark, Globe, Heart, MessageCircle, MoreHorizontal, Repeat2, Send, ThumbsUp } from 'lucide-react';
import PlatformIcon from '@/components/ui/PlatformIcon';

/** Met en évidence hashtags et mentions comme sur les plateformes. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(#[\p{L}\p{N}_]+|@[\p{L}\p{N}_.]+)/gu);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('#') || part.startsWith('@') ? (
          <span key={i} className="font-medium text-accent">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export default function LivePreview({
  content,
  medias,
}: {
  content: string;
  medias: string[];
}) {
  const [tab, setTab] = useState<'linkedin' | 'instagram'>('linkedin');

  return (
    <section className="card h-fit p-5">
      <h2 className="text-h3 pb-4">Aperçu</h2>

      <div className="flex gap-1 border-b border-gray-100 pb-0">
        {(
          [
            { id: 'linkedin', label: 'LinkedIn' },
            { id: 'instagram', label: 'Instagram Feed' },
          ] as const
        ).map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition ${
              tab === id
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            <PlatformIcon platform={id} size={14} />
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-card border border-gray-200">
        {tab === 'linkedin' ? (
          <article className="bg-white">
            <header className="flex items-start gap-2.5 p-3.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                M
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold leading-tight">Maloge</p>
                <p className="text-xs text-gray-500">1 234 abonnés</p>
                <p className="flex items-center gap-1 text-xs text-gray-400">
                  À l&apos;instant · <Globe size={10} />
                </p>
              </div>
              <MoreHorizontal size={16} className="text-gray-400" />
            </header>
            <p className="whitespace-pre-wrap px-3.5 pb-3 text-[13px] leading-relaxed">
              <RichText text={content} />
            </p>
            {medias[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={medias[0]} alt="" className="max-h-72 w-full object-cover" />
            )}
            <footer className="flex items-center justify-around border-t border-gray-100 px-2 py-1.5 text-gray-500">
              {[
                { Icon: ThumbsUp, label: 'J’aime' },
                { Icon: MessageCircle, label: 'Commenter' },
                { Icon: Repeat2, label: 'Republier' },
                { Icon: Send, label: 'Envoyer' },
              ].map(({ Icon, label }) => (
                <span key={label} className="flex items-center gap-1.5 px-2 py-1.5 text-xs">
                  <Icon size={14} />
                  {label}
                </span>
              ))}
            </footer>
          </article>
        ) : (
          <article className="bg-white">
            <header className="flex items-center gap-2.5 p-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-xs font-semibold text-white">
                M
              </span>
              <p className="flex-1 text-xs font-semibold">maloge</p>
              <MoreHorizontal size={16} className="text-gray-400" />
            </header>
            {medias[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={medias[0]} alt="" className="aspect-square w-full object-cover" />
            )}
            <div className="flex items-center gap-3.5 px-3 pt-2.5 text-gray-700">
              <Heart size={20} />
              <MessageCircle size={20} />
              <Send size={20} />
              <Bookmark size={20} className="ml-auto" />
            </div>
            <p className="whitespace-pre-wrap px-3 py-2.5 text-xs leading-relaxed">
              <span className="font-semibold">maloge </span>
              <RichText text={content} />
            </p>
          </article>
        )}
      </div>
    </section>
  );
}
