import { UploadCloud } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';

const medias = [
  'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=400&fit=crop',
];

export default function MediasPage() {
  return (
    <>
      <PageHeader title="Bibliothèque de médias" subtitle="342 médias · 24 nouveaux cette semaine" />
      <div className="px-8 pb-10 pt-4">
        <div className="card mb-5 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-200 bg-white/60 py-10 text-gray-400 transition hover:border-primary hover:text-primary">
          <UploadCloud size={28} />
          <p className="text-sm font-medium">Glissez-déposez vos images et vidéos ici</p>
          <p className="text-xs">JPG, PNG, MP4 — 100 Mo max</p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {medias.map((src) => (
            <div key={src} className="group relative overflow-hidden rounded-card shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt=""
                className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
