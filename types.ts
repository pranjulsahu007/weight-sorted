
export interface WaterLog {
  id: string;
  timestamp: number;
  amount: number; // in Liters
}

export interface DailyStats {
  caloriesIn: number;
  caloriesInTarget: number;
  activeCalories: number;
  activeCaloriesTarget: number;
  steps: number;
  stepsTarget: number;
  sleepHours: number;
  sleepMinutes: number;
  sleepTargetHours: number;
  waterL: number;
  waterTargetL: number;
  waterLogs: WaterLog[];
  weightCurrent: number;
  weightStart: number;
  isRestDay?: boolean;
  isFasting?: boolean;
}

export interface Suggestion {
  id: string;
  action: string;
  icon: 'water' | 'moon' | 'footprints' | 'sun';
}

export interface MetricEvaluation {
  id: string;
  label: string;
  valueDisplay: string;
  status: 'success' | 'warning' | 'danger' | 'neutral';
  color: string; // Tailwind class prefix e.g. 'emerald', 'amber', 'rose'
  message: string;
  percentage: number;
  icon: 'water' | 'footprints' | 'flame' | 'utensils' | 'moon';
}

export interface DailySummaryData {
  metrics: MetricEvaluation[];
  insight: string;
  suggestions: Suggestion[];
}

export enum Tab {
  TODAY = 'Today',
  LAST_WEEK = 'Last Week',
  LAST_MONTH = 'Last Month',
  LIFETIME = 'Lifetime' // inferred
}