
export interface AEOPost {
  id: string;
  keyword: string;
  title: string;
  content: string;
  score: AEOScore;
  hashtags?: string[];
  createdAt: string;
  sources?: Array<{ web: { uri: string; title: string } }>;
}

export interface AEOScore {
  total: number;
  seo: number;
  aeo: number;
  reliability: number;
  feedback: string;
}

export enum AppRoute {
  DASHBOARD = 'dashboard',
  GENERATOR = 'generator',
  LIVE_COACH = 'live_coach',
  HISTORY = 'history',
  SETTINGS = 'settings'
}

export interface UserProfile {
  id: string;
  email: string;
  role: string;
}
