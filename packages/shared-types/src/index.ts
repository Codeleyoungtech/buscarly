export type ProposalTone = "formal" | "conversational" | "bold";
export type ProposalLength = "short" | "medium" | "long";

export interface UserProfile {
  userId: string;
  headline?: string;
  skills: string[];
  minBudget: number;
  tonePreference: ProposalTone;
  dailyConnectBudget: number;
}

export interface PortfolioItem {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  url?: string;
}

export interface JobListing {
  id: string;
  platform: string;
  title: string;
  description: string;
  budget: number;
  paymentVerified: boolean;
  postedAt: string;
  clientHireRate?: number;
}
