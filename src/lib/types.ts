export type Platform = 'linkedin' | 'instagram';

export type PostStatus =
  | 'draft'
  | 'scheduled'
  | 'queued'
  | 'publishing'
  | 'published'
  | 'failed';

export type InstagramFormat = 'feed' | 'story' | 'reel' | 'carousel';

export interface SocialAccount {
  id: string;
  platform: Platform;
  displayName: string;
  username?: string;
  accountKind: string;
  isActive: boolean;
}

export interface CalendarEvent {
  id: string;
  platform: Platform;
  title: string;
  /** 0 = lundi … 6 = dimanche */
  day: number;
  /** heure de début, ex. 9.5 = 09:30 */
  hour: number;
  status: PostStatus;
}

export interface UpcomingPost {
  id: string;
  platform: Platform;
  title: string;
  dateLabel: string;
  timeLabel: string;
  status: PostStatus;
  thumbnail: string;
}

export interface Kpi {
  id: string;
  label: string;
  value: string;
  delta?: string;
  deltaPositive?: boolean;
  sublabel?: string;
}
