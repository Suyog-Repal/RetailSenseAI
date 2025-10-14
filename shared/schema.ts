import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Retailers table
export const retailers = pgTable("retailers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  companyName: text("company_name").notNull(),
  storeId: text("store_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Products table
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  retailerId: varchar("retailer_id").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  price: real("price").notNull(),
  rating: real("rating").notNull().default(0),
  conversionProbability: real("conversion_probability").notNull().default(0),
});

// Customer Behavior table
export const customerBehavior = pgTable("customer_behavior", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  retailerId: varchar("retailer_id").notNull(),
  sessionId: text("session_id").notNull(),
  productId: varchar("product_id"),
  emotionState: text("emotion_state").notNull(),
  dwellTime: integer("dwell_time").notNull(),
  purchaseIntentScore: real("purchase_intent_score").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Insert schemas
export const insertRetailerSchema = createInsertSchema(retailers).omit({
  id: true,
  createdAt: true,
}).extend({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(1, "Name is required"),
  companyName: z.string().min(1, "Company name is required"),
  storeId: z.string().min(1, "Store ID is required"),
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
});

export const insertCustomerBehaviorSchema = createInsertSchema(customerBehavior).omit({
  id: true,
  timestamp: true,
});

// Login schema
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// Types
export type InsertRetailer = z.infer<typeof insertRetailerSchema>;
export type Retailer = typeof retailers.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;
export type InsertCustomerBehavior = z.infer<typeof insertCustomerBehaviorSchema>;
export type CustomerBehavior = typeof customerBehavior.$inferSelect;
export type LoginInput = z.infer<typeof loginSchema>;

// Analytics data structures (for frontend use)
export interface DashboardStats {
  totalSessions: number;
  avgDwellTime: number;
  avgPurchaseIntent: number;
  conversionRate: number;
}

export interface EmotionAnalytics {
  emotion: string;
  count: number;
  avgPurchaseIntent: number;
}

export interface HeatmapData {
  productId: string;
  productName: string;
  dwellTime: number;
  interestScore: number;
}

export interface PredictionResult {
  productId: string;
  productName: string;
  predictedIntent: number;
  confidence: number;
  recommendation: string;
}

export interface Recommendation {
  id: string;
  type: "placement" | "pricing" | "discount";
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  actionItems: string[];
}
