import { Bell, ChevronDown, Plus } from 'lucide-react';

export default function PageHeader({
  title,
  subtitle,
}: {
  title: React.ReactNode;
  subtitle?: string;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-8 pb-2 pt-7">
      <div>
        <h1 className="text-h1">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <button className="btn-primary">
          <Plus size={16} />
          Créer une publication
        </button>
        <button className="relative rounded-full p-2 text-gray-500 transition hover:bg-gray-100">
          <Bell size={19} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" />
        </button>
        <button className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-semibold text-white">
            TM
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-sm font-semibold">Thomas Martin</span>
            <span className="block text-xs text-gray-400">Admin</span>
          </span>
          <ChevronDown size={15} className="text-gray-400" />
        </button>
      </div>
    </header>
  );
}
