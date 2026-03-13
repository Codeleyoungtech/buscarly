export interface PlatformJob {
  id: string;
  platform: "upwork" | "freelancer" | "linkedin" | "reddit";
  title: string;
  description: string;
  budget: number;
  paymentVerified: boolean;
  postedAt: string;
  clientHireRate?: number;
}
