import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import session from "express-session";
import multer from "multer";
import { 
  insertRetailerSchema, 
  loginSchema,
  insertCustomerBehaviorSchema 
} from "@shared/schema";
import type { Retailer } from "@shared/schema";

// Extend session data
declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

// Configure multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "retail-sense-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
      },
    })
  );

  // Auth middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // ==================== AUTH ROUTES ====================
  
  // Signup
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const data = insertRetailerSchema.parse(req.body);
      
      // Check if email already exists
      const existing = await storage.getRetailerByEmail(data.email);
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, 10);
      
      // Create retailer
      const retailer = await storage.createRetailer({
        ...data,
        password: hashedPassword,
      });

      // Set session
      req.session.userId = retailer.id;

      // Return without password
      const { password, ...retailerData } = retailer;
      res.json(retailerData);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Signup failed" });
    }
  });

  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      
      // Find retailer
      const retailer = await storage.getRetailerByEmail(data.email);
      if (!retailer) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password
      const validPassword = await bcrypt.compare(data.password, retailer.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Set session
      req.session.userId = retailer.id;

      // Return without password
      const { password, ...retailerData } = retailer;
      res.json(retailerData);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });

  // Get current user
  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const retailer = await storage.getRetailer(req.session.userId);
    if (!retailer) {
      return res.status(404).json({ message: "User not found" });
    }

    const { password, ...retailerData } = retailer;
    res.json(retailerData);
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // ==================== DASHBOARD ROUTES ====================
  
  app.get("/api/dashboard/stats", requireAuth, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats(req.session.userId!);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch stats" });
    }
  });

  // ==================== ANALYTICS ROUTES ====================
  
  app.get("/api/analytics/emotions", requireAuth, async (req, res) => {
    try {
      const emotions = await storage.getEmotionAnalytics(req.session.userId!);
      res.json(emotions);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch emotion analytics" });
    }
  });

  app.get("/api/analytics/heatmap", requireAuth, async (req, res) => {
    try {
      const heatmap = await storage.getHeatmapData(req.session.userId!);
      res.json(heatmap);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch heatmap data" });
    }
  });

  // ==================== PREDICTIONS ROUTES ====================
  
  app.get("/api/predictions", requireAuth, async (req, res) => {
    try {
      const predictions = await storage.getPredictions(req.session.userId!);
      res.json(predictions);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch predictions" });
    }
  });

  // ==================== PRODUCTS ROUTES ====================
  
  app.get("/api/products", requireAuth, async (req, res) => {
    try {
      const products = await storage.getProducts(req.session.userId!);
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch products" });
    }
  });

  // ==================== RECOMMENDATIONS ROUTES ====================
  
  app.get("/api/recommendations", requireAuth, async (req, res) => {
    try {
      const recommendations = await storage.getRecommendations(req.session.userId!);
      res.json(recommendations);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch recommendations" });
    }
  });

  // ==================== UPLOAD ROUTES ====================
  
  app.post("/api/upload", requireAuth, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Parse CSV data
      const csvData = req.file.buffer.toString("utf-8");
      const lines = csvData.split("\n").filter(line => line.trim());
      
      if (lines.length < 2) {
        return res.status(400).json({ message: "Invalid CSV format" });
      }

      // Skip header row
      const dataLines = lines.slice(1);
      let processed = 0;

      for (const line of dataLines) {
        const [sessionId, productId, emotionState, dwellTime, purchaseIntentScore] = line.split(",").map(s => s.trim());
        
        try {
          const behaviorData = insertCustomerBehaviorSchema.parse({
            retailerId: req.session.userId!,
            sessionId,
            productId: productId || undefined,
            emotionState,
            dwellTime: parseInt(dwellTime),
            purchaseIntentScore: parseFloat(purchaseIntentScore),
          });

          await storage.createCustomerBehavior(behaviorData);
          processed++;
        } catch (error) {
          console.error("Error processing line:", line, error);
        }
      }

      res.json({ 
        message: `Successfully processed ${processed} records`,
        processed 
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Upload failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
