import { KeyRound, Plug, ShieldCheck, Users, Webhook } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import PlatformIcon from '@/components/ui/PlatformIcon';
import { socialAccounts } from '@/lib/data';

export default function ParametresPage() {
  return (
    <>
      <PageHeader title="Paramètres" subtitle="Workspace Maloge Agency · Plan Pro" />
      <div className="grid grid-cols-1 gap-5 px-8 pb-10 pt-4 xl:grid-cols-2">
        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-h3 pb-4">
            <Plug size={18} className="text-primary" />
            Comptes connectés
          </h2>
          <ul className="divide-y divide-gray-50">
            {socialAccounts.map((account) => (
              <li key={account.id} className="flex items-center gap-3 py-3">
                <PlatformIcon platform={account.platform} size={26} />
                <div className="flex-1">
                  <p className="text-sm font-medium">{account.displayName}</p>
                  <p className="text-xs text-gray-400">{account.accountKind} · token OAuth chiffré (AES-256-GCM)</p>
                </div>
                <span className="chip bg-emerald-50 text-success">Actif</span>
              </li>
            ))}
          </ul>
          <button className="btn-secondary mt-4 w-full justify-center text-primary">
            + Connecter un compte
          </button>
        </section>

        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-h3 pb-3">
              <Users size={18} className="text-primary" />
              Membres du workspace
            </h2>
            <ul className="divide-y divide-gray-50 text-sm">
              {[
                { name: 'Thomas Martin', role: 'Owner' },
                { name: 'Sarah Bernard', role: 'Admin' },
                { name: 'Lucas Petit', role: 'Editor' },
              ].map((member) => (
                <li key={member.name} className="flex items-center justify-between py-2.5">
                  <span className="font-medium">{member.name}</span>
                  <span className="chip bg-gray-100 text-gray-600">{member.role}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-h3 pb-3">
              <ShieldCheck size={18} className="text-primary" />
              Sécurité
            </h2>
            <ul className="space-y-2.5 text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <KeyRound size={14} className="text-gray-400" />
                Isolation par workspace — Row Level Security (Supabase)
              </li>
              <li className="flex items-center gap-2">
                <KeyRound size={14} className="text-gray-400" />
                Tokens OAuth chiffrés au repos, refresh automatique
              </li>
              <li className="flex items-center gap-2">
                <Webhook size={14} className="text-gray-400" />
                Webhooks d&apos;événements pour les agences (post.published, publish.failed)
              </li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
