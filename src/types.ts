export interface UserProfile {
  id: number;
  fullName: string;
  username: string;
  email: string;
  role: string;
  bio: string;
  createdAt: string;
}

export interface FamousWork {
  title: string;
  subtitle: string;
  description: string;
}

export interface InfoFact {
  label: string;
  value: string;
}

export interface HistoricalFigure {
  id: string;
  slug: string;
  name: string;
  roleType: 'poet' | 'ruler';
  birthYear: string;
  deathYear: string;
  yearsDisplay: string;
  stateName: string;
  reignPeriod: string;
  portraitUrl: string;
  shortBio: string;
  lifeContent: string;
  worksOrActivityTitle: string;
  worksOrActivityContent: string;
  famousWorks: FamousWork[];
  achievements: string[];
  infoFacts: InfoFact[];
  sortOrder: number;
  isFeaturedHome: boolean;
}

export interface Ghazal {
  id: number;
  number: number;
  title: string;
  category: string;
  excerpt: string;
  fullText: string;
  commentary: string;
  authorId: string;
  createdAt: string;
}

export interface SiteSettings {
  site_name: string;
  site_tagline: string;
  home_section_title: string;
  rulers_section_title: string;
  ghazals_section_title: string;
  footer_note: string;
}

export interface FavoritesState {
  figures: string[];
  ghazals: number[];
}

export interface AdminUserRecord {
  id: number;
  fullName: string;
  username: string;
  email: string;
  role: string;
  isActive: boolean;
  bio: string;
  createdAt: string;
}

export type BottomNavTab = 'home' | 'search' | 'saved' | 'settings';
export type HomeSubView = 'navoiy' | 'ghazals' | 'rulers' | 'figure-detail';
