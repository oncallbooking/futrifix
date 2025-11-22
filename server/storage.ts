import { eq, and, desc, or } from "drizzle-orm";
import { db } from "./db";
import * as schema from "@shared/schema";
import type {
  User,
  InsertUser,
  TechnicianProfile,
  InsertTechnicianProfile,
  Job,
  InsertJob,
  Bid,
  InsertBid,
  Subscription,
  InsertSubscription,
  Review,
  InsertReview,
  Payment,
  InsertPayment,
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Technician profile operations
  getTechnicianProfile(id: string): Promise<(TechnicianProfile & { user: User }) | undefined>;
  getTechnicianProfileByUserId(userId: string): Promise<TechnicianProfile | undefined>;
  createTechnicianProfile(profile: InsertTechnicianProfile): Promise<TechnicianProfile>;
  updateTechnicianProfile(id: string, profile: Partial<InsertTechnicianProfile>): Promise<TechnicianProfile | undefined>;
  getAllTechnicians(): Promise<(TechnicianProfile & { user: User })[]>;
  
  // Job operations
  getJob(id: string): Promise<(Job & { customer: User }) | undefined>;
  getJobsByCustomer(customerId: string): Promise<Job[]>;
  getAvailableJobs(): Promise<(Job & { customer: User })[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, job: Partial<Job>): Promise<Job | undefined>;
  
  // Bid operations
  getBid(id: string): Promise<(Bid & { technician: User; job: Job }) | undefined>;
  getBidsByJob(jobId: string): Promise<(Bid & { technician: User })[]>;
  getBidsByTechnician(technicianId: string): Promise<(Bid & { job: Job })[]>;
  createBid(bid: InsertBid): Promise<Bid>;
  updateBid(id: string, bid: Partial<Bid>): Promise<Bid | undefined>;
  
  // Subscription operations
  getSubscription(id: string): Promise<Subscription | undefined>;
  getSubscriptionByUser(userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(id: string, subscription: Partial<Subscription>): Promise<Subscription | undefined>;
  
  // Review operations
  getReviewsByTechnician(technicianId: string): Promise<(Review & { customer: User })[]>;
  createReview(review: InsertReview): Promise<Review>;
  
  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, payment: Partial<Payment>): Promise<Payment | undefined>;
  
  // Admin operations
  getRecentJobs(limit: number): Promise<(Job & { customer: User })[]>;
  getPendingTechnicians(): Promise<(TechnicianProfile & { user: User })[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(schema.users).where(eq(schema.users.id, id));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(schema.users).where(eq(schema.users.email, email));
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(schema.users).values(user).returning();
    return result[0];
  }

  // Technician profile operations
  async getTechnicianProfile(id: string): Promise<(TechnicianProfile & { user: User }) | undefined> {
    const result = await db
      .select()
      .from(schema.technicianProfiles)
      .leftJoin(schema.users, eq(schema.technicianProfiles.userId, schema.users.id))
      .where(eq(schema.technicianProfiles.id, id));
    
    if (!result[0] || !result[0].users) return undefined;
    
    return {
      ...result[0].technician_profiles,
      user: result[0].users,
    };
  }

  async getTechnicianProfileByUserId(userId: string): Promise<TechnicianProfile | undefined> {
    const result = await db
      .select()
      .from(schema.technicianProfiles)
      .where(eq(schema.technicianProfiles.userId, userId));
    return result[0];
  }

  async createTechnicianProfile(profile: InsertTechnicianProfile): Promise<TechnicianProfile> {
    const result = await db.insert(schema.technicianProfiles).values(profile).returning();
    return result[0];
  }

  async updateTechnicianProfile(id: string, profile: Partial<InsertTechnicianProfile>): Promise<TechnicianProfile | undefined> {
    const result = await db
      .update(schema.technicianProfiles)
      .set(profile)
      .where(eq(schema.technicianProfiles.id, id))
      .returning();
    return result[0];
  }

  async getAllTechnicians(): Promise<(TechnicianProfile & { user: User })[]> {
    const result = await db
      .select()
      .from(schema.technicianProfiles)
      .leftJoin(schema.users, eq(schema.technicianProfiles.userId, schema.users.id))
      .where(eq(schema.technicianProfiles.verified, true));
    
    return result
      .filter(r => r.users)
      .map(r => ({
        ...r.technician_profiles,
        user: r.users!,
      }));
  }

  // Job operations
  async getJob(id: string): Promise<(Job & { customer: User }) | undefined> {
    const result = await db
      .select()
      .from(schema.jobs)
      .leftJoin(schema.users, eq(schema.jobs.customerId, schema.users.id))
      .where(eq(schema.jobs.id, id));
    
    if (!result[0] || !result[0].users) return undefined;
    
    return {
      ...result[0].jobs,
      customer: result[0].users,
    };
  }

  async getJobsByCustomer(customerId: string): Promise<Job[]> {
    return await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.customerId, customerId))
      .orderBy(desc(schema.jobs.createdAt));
  }

  async getAvailableJobs(): Promise<(Job & { customer: User })[]> {
    const result = await db
      .select()
      .from(schema.jobs)
      .leftJoin(schema.users, eq(schema.jobs.customerId, schema.users.id))
      .where(eq(schema.jobs.status, "open"))
      .orderBy(desc(schema.jobs.createdAt));
    
    return result
      .filter(r => r.users)
      .map(r => ({
        ...r.jobs,
        customer: r.users!,
      }));
  }

  async createJob(job: InsertJob): Promise<Job> {
    const result = await db.insert(schema.jobs).values(job).returning();
    return result[0];
  }

  async updateJob(id: string, job: Partial<Job>): Promise<Job | undefined> {
    const result = await db
      .update(schema.jobs)
      .set({ ...job, updatedAt: new Date() })
      .where(eq(schema.jobs.id, id))
      .returning();
    return result[0];
  }

  // Bid operations
  async getBid(id: string): Promise<(Bid & { technician: User; job: Job }) | undefined> {
    const result = await db
      .select()
      .from(schema.bids)
      .leftJoin(schema.users, eq(schema.bids.technicianId, schema.users.id))
      .leftJoin(schema.jobs, eq(schema.bids.jobId, schema.jobs.id))
      .where(eq(schema.bids.id, id));
    
    if (!result[0] || !result[0].users || !result[0].jobs) return undefined;
    
    return {
      ...result[0].bids,
      technician: result[0].users,
      job: result[0].jobs,
    };
  }

  async getBidsByJob(jobId: string): Promise<(Bid & { technician: User })[]> {
    const result = await db
      .select()
      .from(schema.bids)
      .leftJoin(schema.users, eq(schema.bids.technicianId, schema.users.id))
      .where(eq(schema.bids.jobId, jobId))
      .orderBy(desc(schema.bids.createdAt));
    
    return result
      .filter(r => r.users)
      .map(r => ({
        ...r.bids,
        technician: r.users!,
      }));
  }

  async getBidsByTechnician(technicianId: string): Promise<(Bid & { job: Job })[]> {
    const result = await db
      .select()
      .from(schema.bids)
      .leftJoin(schema.jobs, eq(schema.bids.jobId, schema.jobs.id))
      .where(eq(schema.bids.technicianId, technicianId))
      .orderBy(desc(schema.bids.createdAt));
    
    return result
      .filter(r => r.jobs)
      .map(r => ({
        ...r.bids,
        job: r.jobs!,
      }));
  }

  async createBid(bid: InsertBid): Promise<Bid> {
    const result = await db.insert(schema.bids).values(bid).returning();
    return result[0];
  }

  async updateBid(id: string, bid: Partial<Bid>): Promise<Bid | undefined> {
    const result = await db
      .update(schema.bids)
      .set(bid)
      .where(eq(schema.bids.id, id))
      .returning();
    return result[0];
  }

  // Subscription operations
  async getSubscription(id: string): Promise<Subscription | undefined> {
    const result = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, id));
    return result[0];
  }

  async getSubscriptionByUser(userId: string): Promise<Subscription | undefined> {
    const result = await db
      .select()
      .from(schema.subscriptions)
      .where(and(
        eq(schema.subscriptions.userId, userId),
        eq(schema.subscriptions.status, "active")
      ))
      .orderBy(desc(schema.subscriptions.createdAt));
    return result[0];
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const result = await db.insert(schema.subscriptions).values(subscription).returning();
    return result[0];
  }

  async updateSubscription(id: string, subscription: Partial<Subscription>): Promise<Subscription | undefined> {
    const result = await db
      .update(schema.subscriptions)
      .set(subscription)
      .where(eq(schema.subscriptions.id, id))
      .returning();
    return result[0];
  }

  // Review operations
  async getReviewsByTechnician(technicianId: string): Promise<(Review & { customer: User })[]> {
    const result = await db
      .select()
      .from(schema.reviews)
      .leftJoin(schema.users, eq(schema.reviews.customerId, schema.users.id))
      .where(eq(schema.reviews.technicianId, technicianId))
      .orderBy(desc(schema.reviews.createdAt));
    
    return result
      .filter(r => r.users)
      .map(r => ({
        ...r.reviews,
        customer: r.users!,
      }));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const result = await db.insert(schema.reviews).values(review).returning();
    return result[0];
  }

  // Payment operations
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const result = await db.insert(schema.payments).values(payment).returning();
    return result[0];
  }

  async updatePayment(id: string, payment: Partial<Payment>): Promise<Payment | undefined> {
    const result = await db
      .update(schema.payments)
      .set(payment)
      .where(eq(schema.payments.id, id))
      .returning();
    return result[0];
  }

  // Admin operations
  async getRecentJobs(limit: number): Promise<(Job & { customer: User })[]> {
    const result = await db
      .select()
      .from(schema.jobs)
      .leftJoin(schema.users, eq(schema.jobs.customerId, schema.users.id))
      .orderBy(desc(schema.jobs.createdAt))
      .limit(limit);
    
    return result
      .filter(r => r.users)
      .map(r => ({
        ...r.jobs,
        customer: r.users!,
      }));
  }

  async getPendingTechnicians(): Promise<(TechnicianProfile & { user: User })[]> {
    const result = await db
      .select()
      .from(schema.technicianProfiles)
      .leftJoin(schema.users, eq(schema.technicianProfiles.userId, schema.users.id))
      .where(eq(schema.technicianProfiles.verified, false));
    
    return result
      .filter(r => r.users)
      .map(r => ({
        ...r.technician_profiles,
        user: r.users!,
      }));
  }
}

export const storage = new DatabaseStorage();
