'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Calendar,
  Gauge,
  Hash,
  Home,
  Image as ImageIcon,
  Inbox,
  KanbanSquare,
  ListOrdered,
  MailCheck,
  PenLine,
  Send,
  Server,
  Settings,
  Sparkles,
} from 'lucide-react';
import { socialAccounts } from '@/lib/data';
import PlatformIcon from '@/components/ui/PlatformIcon';

const nav = [
  { href: '/', label: 'Tableau de bord', icon: Home },
  { href: '/calendrier', label: 'Calendrier', icon: Calendar },
  { href: '/publications', label: 'Publications', icon: PenLine },
  { href: '/medias', label: 'Médias', icon: ImageIcon },
  { href: '/file-attente', label: "File d'attente", icon: ListOrdered },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/inbox', label: 'Inbox', icon: Inbox },
  { href: '/hashtags', label: 'Hashtags', icon: Hash },
  { href: '/ia', label: 'IA Rédaction', icon: Sparkles },
  { href: '/parametres', label: 'Paramètres', icon: Settings },
];

const prospectionNav = [
  { href: '/prospection', label: 'Pilotage', icon: Gauge },
  { href: '/prospection/infrastructure', label: 'Infrastructure', icon: Server },
  { href: '/prospection/campagnes', label: 'Campagnes', icon: Send },
  { href: '/prospection/crm', label: 'CRM Prospects', icon: KanbanSquare },
  { href: '/prospection/reponses', label: 'Réponses', icon: MailCheck },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-gray-100 bg-white">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-instagram text-sm font-bold text-white">
          S
        </span>
        <span className="text-base font-extrabold tracking-tight">SOCIALFLOW</span>
      </div>

      {/* Workspace switcher */}
      <div className="mx-3 mb-4 flex items-center gap-2.5 rounded-card border border-gray-100 bg-surface-light px-3 py-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-white">
          M
        </span>
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-wide text-gray-400">Workspace</p>
          <p className="truncate text-sm font-semibold">Maloge Agency</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`sidebar-link ${active ? 'sidebar-link-active' : ''}`}
            >
              <Icon size={17} strokeWidth={2} />
              {label}
            </Link>
          );
        })}

        <p className="px-3 pb-1 pt-5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
          Prospection
        </p>
        {prospectionNav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`sidebar-link ${active ? 'sidebar-link-active' : ''}`}
            >
              <Icon size={17} strokeWidth={2} />
              {label}
            </Link>
          );
        })}

        <p className="px-3 pb-1 pt-5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
          Comptes connectés
        </p>
        {socialAccounts.map((account) => (
          <div key={account.id} className="flex items-center gap-3 rounded-lg px-3 py-1.5">
            <PlatformIcon platform={account.platform} size={22} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-gray-700">{account.displayName}</p>
              <p className="truncate text-[10px] text-gray-400">{account.accountKind}</p>
            </div>
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
          </div>
        ))}
      </nav>

      {/* Plan */}
      <div className="m-3 rounded-card bg-surface-light p-4">
        <p className="text-sm font-semibold">Plan Pro</p>
        <p className="mt-0.5 text-xs text-gray-500">12 / 25 comptes connectés</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-primary to-instagram" />
        </div>
        <button className="btn-secondary mt-3 w-full justify-center text-primary">
          Gérer mon abonnement
        </button>
      </div>
    </aside>
  );
}
