export enum ReportCategory {
  ACCIDENT = 'ACCIDENT',
  POTHOLE = 'POTHOLE',
  FIRE = 'FIRE',
  MEDICAL = 'MEDICAL',
  SUSPICIOUS = 'SUSPICIOUS',
  UTILITY = 'UTILITY',
  OTHER = 'OTHER'
}

export enum ReportSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface AIAnalysisResult {
  severity: ReportSeverity;
  summary: string;
  recommendedAction: string;
  estimatedResponseTime: string;
  tags: string[];
  isAuthentic: boolean;
  authenticityReason: string;
}

export interface RewardTransaction {
  id: string;
  amount: number;
  description: string;
  timestamp: string;
  type: 'EARNED' | 'SPENT';
}

export interface User {
  name: string;
  phone: string;
  address: string;
  language: string; 
  rewards: number; 
  rewardHistory: RewardTransaction[];
}

export interface StatusUpdate {
  timestamp: string;
  message: string;
  progress: number;
}

export interface ReportData {
  id: string;
  category: ReportCategory;
  description: string;
  location: { lat: number; lng: number, address?: string } | null;
  image: string | null; 
  timestamp: string; 
  status: 'pending' | 'synced' | 'resolved'; 
  aiAnalysis?: AIAnalysisResult;
  user?: string;
  progress?: number;
  statusUpdates?: StatusUpdate[];
  estimatedCompletionTime?: string;
  pointsEarned?: number;
  completionDuration?: string;
}

export type ViewState = 'LOGIN' | 'DASHBOARD' | 'REPORT_SELECT' | 'REPORT_FORM' | 'SUCCESS' | 'LIVE_REPORTS' | 'SETTINGS';

export interface StatMetric {
  label: string;
  value: string;
  trend: number; // percentage
  trendUp: boolean;
}

export interface AppSettings {
  simulateOffline: boolean;
  dataSaver: boolean;
  notifications: boolean;
}