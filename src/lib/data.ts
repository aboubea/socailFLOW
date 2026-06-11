import type { CalendarEvent, Kpi, SocialAccount, UpcomingPost } from './types';

/**
 * Données de démonstration affichées tant que le workspace n'est pas
 * connecté à Supabase (voir src/lib/supabase et supabase/migrations).
 */

export const kpis: Kpi[] = [
  {
    id: 'scheduled',
    label: 'Publications programmées',
    value: '28',
    delta: '12% vs la semaine dernière',
    deltaPositive: true,
  },
  {
    id: 'published',
    label: 'Publications publiées',
    value: '156',
    delta: '18% vs la semaine dernière',
    deltaPositive: true,
  },
  {
    id: 'accounts',
    label: 'Comptes connectés',
    value: '4',
    sublabel: 'LinkedIn 2 · Instagram 2',
  },
  {
    id: 'success',
    label: 'Taux de réussite',
    value: '98,6%',
    delta: '2,1% vs la semaine dernière',
    deltaPositive: true,
  },
  {
    id: 'media',
    label: 'Médias dans la bibliothèque',
    value: '342',
    delta: '24 nouveaux',
    deltaPositive: true,
  },
];

export const socialAccounts: SocialAccount[] = [
  {
    id: 'li-1',
    platform: 'linkedin',
    displayName: 'LinkedIn - Maloge',
    accountKind: 'Page entreprise',
    isActive: true,
  },
  {
    id: 'li-2',
    platform: 'linkedin',
    displayName: 'LinkedIn - Thomas',
    accountKind: 'Profil personnel',
    isActive: true,
  },
  {
    id: 'ig-1',
    platform: 'instagram',
    displayName: 'Instagram - @maloge',
    accountKind: 'Compte business',
    isActive: true,
  },
  {
    id: 'ig-2',
    platform: 'instagram',
    displayName: 'Instagram - @maloge.co',
    accountKind: 'Compte creator',
    isActive: true,
  },
];

export const calendarEvents: CalendarEvent[] = [
  { id: 'e1', platform: 'linkedin', title: 'Les tendances IA en 2024…', day: 0, hour: 9.5, status: 'scheduled' },
  { id: 'e2', platform: 'instagram', title: 'Carrousel · 5 erreurs à éviter', day: 0, hour: 11.5, status: 'scheduled' },
  { id: 'e3', platform: 'instagram', title: 'Photo · Nouvel article de blog', day: 1, hour: 10, status: 'scheduled' },
  { id: 'e4', platform: 'linkedin', title: 'Notre nouvelle offre est là !', day: 1, hour: 14, status: 'scheduled' },
  { id: 'e5', platform: 'instagram', title: 'Reel · Behind the scenes', day: 2, hour: 9, status: 'scheduled' },
  { id: 'e6', platform: 'linkedin', title: "Pourquoi l'automatisation ?", day: 3, hour: 12, status: 'scheduled' },
  { id: 'e7', platform: 'linkedin', title: 'Étude de cas Maloge', day: 4, hour: 10.5, status: 'scheduled' },
  { id: 'e8', platform: 'instagram', title: 'Promo du jour', day: 5, hour: 9.75, status: 'published' },
  { id: 'e9', platform: 'instagram', title: 'Post · Inspiration du dimanche', day: 6, hour: 11, status: 'scheduled' },
];

export const upcomingPosts: UpcomingPost[] = [
  {
    id: 'u1',
    platform: 'linkedin',
    title: "Pourquoi l'automatisation est essentielle en 2024 ?",
    dateLabel: "Aujourd'hui",
    timeLabel: '12:00',
    status: 'scheduled',
    thumbnail:
      'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=160&h=160&fit=crop',
  },
  {
    id: 'u2',
    platform: 'instagram',
    title: 'Reel - Behind the scenes de notre dernier projet',
    dateLabel: "Aujourd'hui",
    timeLabel: '18:30',
    status: 'scheduled',
    thumbnail:
      'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=160&h=160&fit=crop',
  },
  {
    id: 'u3',
    platform: 'linkedin',
    title: 'Les tendances IA à suivre en 2024',
    dateLabel: 'Demain',
    timeLabel: '09:30',
    status: 'scheduled',
    thumbnail:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=160&h=160&fit=crop',
  },
  {
    id: 'u4',
    platform: 'instagram',
    title: 'Story - Promo du jour',
    dateLabel: 'Demain',
    timeLabel: '17:00',
    status: 'scheduled',
    thumbnail:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=160&h=160&fit=crop',
  },
];

export const defaultPostContent = `L'automatisation n'est plus une option, c'est une nécessité. 🌐

Elle permet aux entreprises de gagner du temps, réduire les erreurs et se concentrer sur ce qui compte vraiment : la croissance. 🚀

Et vous, quelles tâches avez-vous déjà automatisées ? 👇

#automatisation #productivite #entreprise #ia`;

export const postCreatorMedias = [
  'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=300&fit=crop',
];
