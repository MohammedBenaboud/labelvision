export interface UserData {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: 'male' | 'female' | 'other';
}

export interface ReportData {
  reportId: string;
  userId: string;
  date: string;
  results: string[];
  interpretation: string;
}

export interface LanguageKeys {
  welcome: string;
  uploadReport: string;
  healthMetrics: string;
  dailyGoals: string;
  settings: string;
}