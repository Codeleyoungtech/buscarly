import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  providerCredentials: text("provider_credentials"),
  planTier: text("plan_tier").notNull().default("free"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const profiles = sqliteTable("profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id),
  skills: text("skills").notNull(),
  minBudget: integer("min_budget").notNull().default(0),
  tonePreference: text("tone_preference").notNull().default("conversational"),
  dailyConnectBudget: integer("daily_connect_budget").notNull().default(10),
});

export const portfolioItems = sqliteTable("portfolio_items", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  techStack: text("tech_stack").notNull(),
  tags: text("tags").notNull(),
  link: text("link"),
});

export const jobs = sqliteTable("jobs", {
  id: text("id").primaryKey(),
  externalId: text("external_id").notNull().unique(),
  platform: text("platform").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  budget: integer("budget").notNull().default(0),
  clientScore: integer("client_score").notNull().default(0),
  matchScore: integer("match_score").notNull().default(0),
  postedAt: integer("posted_at", { mode: "timestamp" }).notNull(),
});

export const proposals = sqliteTable("proposals", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  jobId: text("job_id")
    .notNull()
    .references(() => jobs.id),
  content: text("content").notNull(),
  aiModel: text("ai_model").notNull(),
  status: text("status").notNull().default("pending"),
  sentAt: integer("sent_at", { mode: "timestamp" }),
  responseAt: integer("response_at", { mode: "timestamp" }),
});

export const analyticsEvents = sqliteTable("analytics_events", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  proposalId: text("proposal_id").references(() => proposals.id),
  eventType: text("event_type").notNull(),
  metadata: text("metadata").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
