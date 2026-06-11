'use client';

import { useMemo, useState } from 'react';
import {
  AtSign,
  Bold,
  Calendar,
  ChevronDown,
  Clock,
  Globe,
  Hash,
  Image as ImageIcon,
  Italic,
  Link2,
  ListChecks,
  Plus,
  Smile,
  Trash2,
  Underline,
  Clapperboard,
  X,
} from 'lucide-react';
import { defaultPostContent, postCreatorMedias, socialAccounts } from '@/lib/data';
import PlatformIcon from '@/components/ui/PlatformIcon';
import LivePreview from './LivePreview';

const MAX_CHARS = 3000;

export default function PostCreator() {
  const [content, setContent] = useState(defaultPostContent);
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>(['li-1', 'ig-1']);
  const [medias, setMedias] = useState(postCreatorMedias);
  const [date, setDate] = useState('2024-05-22');
  const [time, setTime] = useState('12:00');

  const remaining = MAX_CHARS - content.length;
  const accounts = useMemo(
    () => socialAccounts.filter((a) => selectedAccounts.includes(a.id)),
    [selectedAccounts],
  );

  function toggleAccount(id: string) {
    setSelectedAccounts((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_380px]">
      {/* ── Éditeur ───────────────────────────────────────── */}
      <section className="card p-5">
        <h2 className="text-h3 pb-4">Créer une publication</h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            {/* Comptes */}
            <p className="pb-2 text-xs font-medium text-gray-500">Comptes</p>
            <div className="flex flex-wrap items-center gap-2">
              {accounts.map((account) => (
                <span
                  key={account.id}
                  className="chip border border-gray-200 bg-white py-1.5 pl-1.5 pr-2 text-gray-700"
                >
                  <PlatformIcon platform={account.platform} size={18} />
                  <span>
                    <span className="block text-[11px] font-semibold leading-tight">
                      {account.displayName.replace(/^(LinkedIn|Instagram) - /, '')}
                    </span>
                    <span className="block text-[9px] leading-tight text-gray-400">
                      {account.accountKind}
                    </span>
                  </span>
                  <button
                    onClick={() => toggleAccount(account.id)}
                    className="ml-1 text-gray-400 transition hover:text-danger"
                    aria-label="Retirer le compte"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              <div className="group relative">
                <button className="flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-gray-300 text-gray-400 transition hover:border-primary hover:text-primary">
                  <Plus size={14} />
                </button>
                <div className="invisible absolute left-0 top-9 z-30 w-56 rounded-card border border-gray-100 bg-white p-1.5 opacity-0 shadow-soft-lg transition group-hover:visible group-hover:opacity-100">
                  {socialAccounts.map((account) => (
                    <button
                      key={account.id}
                      onClick={() => toggleAccount(account.id)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition hover:bg-gray-50 ${
                        selectedAccounts.includes(account.id) ? 'text-primary' : 'text-gray-600'
                      }`}
                    >
                      <PlatformIcon platform={account.platform} size={16} />
                      {account.displayName}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Contenu */}
            <p className="pb-2 pt-5 text-xs font-medium text-gray-500">Contenu</p>
            <div className="rounded-card border border-gray-200 transition focus-within:border-primary-300 focus-within:ring-2 focus-within:ring-primary-100">
              <div className="flex items-center gap-0.5 border-b border-gray-100 px-2 py-1.5 text-gray-400">
                {[Bold, Italic, Underline, Link2, Smile, ImageIcon, AtSign, Hash].map(
                  (Icon, i) => (
                    <button
                      key={i}
                      className="rounded-md p-1.5 transition hover:bg-gray-100 hover:text-gray-700"
                    >
                      <Icon size={14} />
                    </button>
                  ),
                )}
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={9}
                className="w-full resize-none bg-transparent px-3.5 py-3 text-sm leading-relaxed outline-none placeholder:text-gray-300"
                placeholder="Rédigez votre publication… Tapez @ pour mentionner, # pour les hashtags."
              />
              <div className="flex items-center justify-end gap-1.5 px-3 pb-2">
                <span className="text-[11px] text-gray-400">{content.length}</span>
                <span
                  className={`h-2 w-2 rounded-full ${remaining < 0 ? 'bg-danger' : 'bg-success'}`}
                />
              </div>
            </div>
          </div>

          <div>
            {/* Planification */}
            <p className="pb-2 text-xs font-medium text-gray-500">Planification</p>
            <div className="flex flex-wrap gap-2">
              <label className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-600">
                <Calendar size={14} className="text-gray-400" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-transparent outline-none"
                />
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-600">
                <Clock size={14} className="text-gray-400" />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="bg-transparent outline-none"
                />
              </label>
              <span className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-600">
                <Globe size={14} className="text-gray-400" />
                Europe/Paris
              </span>
            </div>

            {/* Médias */}
            <p className="pb-2 pt-5 text-xs font-medium text-gray-500">Médias</p>
            <div className="grid grid-cols-2 gap-2.5">
              {medias.map((src, i) => (
                <div key={src} className="group relative overflow-hidden rounded-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-28 w-full object-cover" draggable />
                  <button
                    onClick={() => setMedias((m) => m.filter((s) => s !== src))}
                    className="absolute right-2 top-2 rounded-md bg-black/50 p-1.5 text-white opacity-0 transition group-hover:opacity-100"
                    aria-label="Supprimer le média"
                  >
                    <Trash2 size={13} />
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-2 left-2 rounded bg-black/50 px-1.5 py-0.5 text-[10px] text-white">
                      1/{medias.length}
                    </span>
                  )}
                </div>
              ))}
              <button className="flex h-28 flex-col items-center justify-center gap-1.5 rounded-card border-2 border-dashed border-gray-200 text-gray-400 transition hover:border-primary hover:text-primary">
                <Plus size={18} />
                <span className="text-xs font-medium">Ajouter média</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
          <div className="flex gap-2">
            {[
              { icon: Hash, label: 'Hashtags' },
              { icon: AtSign, label: 'Identifier' },
              { icon: ListChecks, label: 'Sondage' },
              { icon: Clapperboard, label: 'GIF' },
            ].map(({ icon: Icon, label }) => (
              <button key={label} className="btn-secondary px-3 py-2 text-xs">
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>
          <div className="flex gap-2.5">
            <button className="btn-secondary text-primary">Enregistrer en brouillon</button>
            <span className="flex">
              <button className="btn-primary rounded-r-none">Programmer</button>
              <button className="btn-primary rounded-l-none border-l border-white/20 px-2.5">
                <ChevronDown size={15} />
              </button>
            </span>
          </div>
        </div>
      </section>

      {/* ── Aperçu live ───────────────────────────────────── */}
      <LivePreview content={content} medias={medias} />
    </div>
  );
}
