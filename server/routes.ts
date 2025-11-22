import type { Express } from "express";
import { createServer, type Server } from "http";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { authenticateJWT, requireRole, generateToken, type AuthRequest } from "./middleware";
import {
  insertUserSchema,
  insertJobSchema,
  insertBidSchema,
  insertTechnicianProfileSchema,
  insertReviewSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication Routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, name, role } = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existing = await storage.getUserByEmail(email);
      if (existing) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Create user
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        name,
        role,
      });

      // Create technician profile if role is technician
      if (role === "technician") {
        await storage.createTechnicianProfile({
          userId: user.id,
          skills: [],
          certifications: [],
          serviceAreas: [],
        });
      }

      const token = generateToken(user.id, user.role, user.email);

      // Don't send password back
      const { password: _, ...userWithoutPassword } = user;
      
      res.json({ token, user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password, role } = req.body;

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check role matches
      if (role && user.role !== role) {
        return res.status(401).json({ message: "Invalid credentials for this role" });
      }

      const token = generateToken(user.id, user.role, user.email);

      // Don't send password back
      const { password: _, ...userWithoutPassword } = user;
      
      res.json({ token, user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Job Routes
  app.post("/api/jobs", authenticateJWT, requireRole(["customer"]), async (req: AuthRequest, res) => {
    try {
      const jobData = insertJobSchema.parse(req.body);
      const job = await storage.createJob({
        ...jobData,
        customerId: req.user!.id,
      });
      res.json(job);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(job);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/jobs/my-jobs", authenticateJWT, requireRole(["customer"]), async (req: AuthRequest, res) => {
    try {
      const jobs = await storage.getJobsByCustomer(req.user!.id);
      res.json(jobs);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/jobs/available", authenticateJWT, requireRole(["technician"]), async (req: AuthRequest, res) => {
    try {
      const jobs = await storage.getAvailableJobs();
      res.json(jobs);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/jobs/:id/bids", authenticateJWT, requireRole(["technician"]), async (req: AuthRequest, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }

      if (job.status !== "open") {
        return res.status(400).json({ message: "Job is not open for bidding" });
      }

      const bidData = insertBidSchema.parse(req.body);
      const bid = await storage.createBid({
        ...bidData,
        jobId: req.params.id,
        technicianId: req.user!.id,
      });
      
      res.json(bid);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/jobs/:id/bids", async (req, res) => {
    try {
      const bids = await storage.getBidsByJob(req.params.id);
      res.json(bids);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/jobs/:id/accept-bid", authenticateJWT, requireRole(["customer"]), async (req: AuthRequest, res) => {
    try {
      const { bidId } = req.body;

      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }

      if (job.customerId !== req.user!.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const bid = await storage.getBid(bidId);
      if (!bid || bid.jobId !== req.params.id) {
        return res.status(404).json({ message: "Bid not found" });
      }

      // Update bid status
      await storage.updateBid(bidId, { status: "accepted" });
      
      // Update job status
      await storage.updateJob(req.params.id, {
        status: "in_progress",
        acceptedBidId: bidId,
      });

      res.json({ message: "Bid accepted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Technician Routes
  app.get("/api/technicians", async (req, res) => {
    try {
      const technicians = await storage.getAllTechnicians();
      res.json(technicians);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/technicians/:id", async (req, res) => {
    try {
      const profile = await storage.getTechnicianProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ message: "Technician not found" });
      }
      res.json(profile);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/technicians/:id/reviews", async (req, res) => {
    try {
      const reviews = await storage.getReviewsByTechnician(req.params.id);
      res.json(reviews);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/technicians/profile", authenticateJWT, requireRole(["technician"]), async (req: AuthRequest, res) => {
    try {
      const profile = await storage.getTechnicianProfileByUserId(req.user!.id);
      if (!profile) {
        return res.status(404).json({ message: "Technician profile not found" });
      }

      const updateData = insertTechnicianProfileSchema.partial().parse(req.body);
      const updated = await storage.updateTechnicianProfile(profile.id, updateData);
      
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Bid Routes
  app.get("/api/bids/my-bids", authenticateJWT, requireRole(["technician"]), async (req: AuthRequest, res) => {
    try {
      const bids = await storage.getBidsByTechnician(req.user!.id);
      res.json(bids);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Subscription Routes (placeholders for Stripe integration)
  app.post("/api/subscriptions/checkout", authenticateJWT, async (req: AuthRequest, res) => {
    try {
      // TODO: Implement Stripe checkout session
      res.status(501).json({ message: "Stripe integration not yet implemented" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/subscriptions/webhook", async (req, res) => {
    try {
      // TODO: Implement Stripe webhook handler
      res.status(501).json({ message: "Stripe webhook not yet implemented" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/subscriptions/current", authenticateJWT, async (req: AuthRequest, res) => {
    try {
      const subscription = await storage.getSubscriptionByUser(req.user!.id);
      res.json(subscription || null);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Review Routes
  app.post("/api/reviews", authenticateJWT, requireRole(["customer"]), async (req: AuthRequest, res) => {
    try {
      const reviewData = insertReviewSchema.parse(req.body);
      const review = await storage.createReview({
        ...reviewData,
        customerId: req.user!.id,
      });
      res.json(review);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Admin Routes
  app.get("/api/admin/stats", authenticateJWT, requireRole(["admin"]), async (req: AuthRequest, res) => {
    try {
      // TODO: Implement proper stats aggregation
      res.json({
        totalUsers: 0,
        technicians: 0,
        customers: 0,
        totalJobs: 0,
        openJobs: 0,
        completedJobs: 0,
        revenue: 0,
        activeSubscriptions: 0,
        subscriptionRevenue: 0,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/admin/recent-jobs", authenticateJWT, requireRole(["admin"]), async (req: AuthRequest, res) => {
    try {
      const jobs = await storage.getRecentJobs(10);
      res.json(jobs);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/admin/pending-technicians", authenticateJWT, requireRole(["admin"]), async (req: AuthRequest, res) => {
    try {
      const technicians = await storage.getPendingTechnicians();
      res.json(technicians);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/admin/verify-technician/:id", authenticateJWT, requireRole(["admin"]), async (req: AuthRequest, res) => {
    try {
      const updated = await storage.updateTechnicianProfile(req.params.id, { verified: true });
      if (!updated) {
        return res.status(404).json({ message: "Technician not found" });
      }
      res.json({ message: "Technician verified successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
