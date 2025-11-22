import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, pgEnum, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", ["customer", "technician", "admin"]);
export const serviceCategoryEnum = pgEnum("service_category", ["EV", "Solar", "AC", "Refrigerator", "Washing Machine"]);
export const jobStatusEnum = pgEnum("job_status", ["open", "in_progress", "completed", "cancelled"]);
export const bidStatusEnum = pgEnum("bid_status", ["pending", "accepted", "rejected"]);
export const subscriptionPlanEnum = pgEnum("subscription_plan", ["basic", "plus", "elite", "starter", "pro"]);
export const subscriptionStatusEnum = pgEnum("subscription_status", ["active", "cancelled", "expired"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "completed", "failed", "refunded"]);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: userRoleEnum("role").notNull().default("customer"),
  name: text("name").notNull(),
  phone: text("phone"),
  avatar: text("avatar"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Technician profiles
export const technicianProfiles = pgTable("technician_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  skills: text("skills").array().notNull().default(sql`ARRAY[]::text[]`),
  certifications: text("certifications").array().notNull().default(sql`ARRAY[]::text[]`),
  serviceAreas: text("service_areas").array().notNull().default(sql`ARRAY[]::text[]`),
  verified: boolean("verified").notNull().default(false),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalJobs: integer("total_jobs").notNull().default(0),
  bio: text("bio"),
  experience: text("experience"),
  whatsappNumber: text("whatsapp_number"),
});

// Jobs table
export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  serviceCategory: serviceCategoryEnum("service_category").notNull(),
  city: text("city").notNull(),
  pinCode: text("pin_code").notNull(),
  photos: text("photos").array().notNull().default(sql`ARRAY[]::text[]`),
  budgetMin: decimal("budget_min", { precision: 10, scale: 2 }).notNull(),
  budgetMax: decimal("budget_max", { precision: 10, scale: 2 }).notNull(),
  status: jobStatusEnum("status").notNull().default("open"),
  acceptedBidId: varchar("accepted_bid_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Bids table
export const bids = pgTable("bids", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  technicianId: varchar("technician_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  message: text("message"),
  status: bidStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Subscriptions table
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  plan: subscriptionPlanEnum("plan").notNull(),
  status: subscriptionStatusEnum("status").notNull().default("active"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  stripeCustomerId: text("stripe_customer_id"),
  currentPeriodEnd: timestamp("current_period_end"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Reviews table
export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  customerId: varchar("customer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  technicianId: varchar("technician_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Payments table
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").references(() => jobs.id, { onDelete: "set null" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  status: paymentStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  technicianProfile: one(technicianProfiles, {
    fields: [users.id],
    references: [technicianProfiles.userId],
  }),
  jobsAsCustomer: many(jobs),
  bidsAsTechnician: many(bids),
  reviewsAsCustomer: many(reviews, { relationName: "customerReviews" }),
  reviewsAsTechnician: many(reviews, { relationName: "technicianReviews" }),
  subscriptions: many(subscriptions),
  payments: many(payments),
}));

export const technicianProfilesRelations = relations(technicianProfiles, ({ one }) => ({
  user: one(users, {
    fields: [technicianProfiles.userId],
    references: [users.id],
  }),
}));

export const jobsRelations = relations(jobs, ({ one, many }) => ({
  customer: one(users, {
    fields: [jobs.customerId],
    references: [users.id],
  }),
  bids: many(bids),
  reviews: many(reviews),
  payment: one(payments),
}));

export const bidsRelations = relations(bids, ({ one }) => ({
  job: one(jobs, {
    fields: [bids.jobId],
    references: [jobs.id],
  }),
  technician: one(users, {
    fields: [bids.technicianId],
    references: [users.id],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  job: one(jobs, {
    fields: [reviews.jobId],
    references: [jobs.id],
  }),
  customer: one(users, {
    fields: [reviews.customerId],
    references: [users.id],
    relationName: "customerReviews",
  }),
  technician: one(users, {
    fields: [reviews.technicianId],
    references: [users.id],
    relationName: "technicianReviews",
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  job: one(jobs, {
    fields: [payments.jobId],
    references: [jobs.id],
  }),
  user: one(users, {
    fields: [payments.userId],
    references: [users.id],
  }),
}));

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users, {
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  phone: z.string().optional(),
  role: z.enum(["customer", "technician", "admin"]).default("customer"),
}).omit({ id: true, createdAt: true });

export const insertTechnicianProfileSchema = createInsertSchema(technicianProfiles, {
  skills: z.array(z.string()).default([]),
  certifications: z.array(z.string()).default([]),
  serviceAreas: z.array(z.string()).default([]),
  whatsappNumber: z.string().optional(),
}).omit({ id: true });

export const insertJobSchema = createInsertSchema(jobs, {
  title: z.string().min(5),
  description: z.string().min(20),
  city: z.string().min(2),
  pinCode: z.string().regex(/^\d{6}$/),
  photos: z.array(z.string()).default([]),
  budgetMin: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0),
  budgetMax: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0),
}).omit({ id: true, createdAt: true, updatedAt: true, acceptedBidId: true, status: true });

export const insertBidSchema = createInsertSchema(bids, {
  amount: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0),
  message: z.string().optional(),
}).omit({ id: true, createdAt: true, status: true });

export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  createdAt: true,
  status: true,
});

export const insertReviewSchema = createInsertSchema(reviews, {
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
}).omit({ id: true, createdAt: true });

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  status: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type TechnicianProfile = typeof technicianProfiles.$inferSelect;
export type InsertTechnicianProfile = z.infer<typeof insertTechnicianProfileSchema>;
export type Job = typeof jobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Bid = typeof bids.$inferSelect;
export type InsertBid = z.infer<typeof insertBidSchema>;
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
