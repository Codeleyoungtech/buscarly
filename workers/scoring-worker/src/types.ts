export interface Env {
  DB: D1Database;
  AI_QUEUE: Queue;
  USER_SKILLS?: string;
  MIN_BUDGET?: string;
  SCORE_THRESHOLD?: string;
}

export interface ScannerQueueMessage {
  id: string;
  platform: "upwork" | "freelancer" | "linkedin" | "reddit";
  title: string;
  description: string;
  budget: number;
  paymentVerified: boolean;
  postedAt: string;
  clientHireRate?: number;
  scannedAt: string;
}

export interface ScoreBreakdown {
  skillMatch: number;
  budgetFit: number;
  paymentVerified: number;
  recency: number;
  clientHireRate: number;
}

export interface ScoreResult {
  total: number;
  breakdown: ScoreBreakdown;
}

export interface AIQueueMessage extends ScannerQueueMessage {
  score: number;
  scoreBreakdown: ScoreBreakdown;
}
