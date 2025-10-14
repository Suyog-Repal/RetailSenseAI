import { 
  type Retailer, 
  type InsertRetailer,
  type Product,
  type InsertProduct,
  type CustomerBehavior,
  type InsertCustomerBehavior,
  type DashboardStats,
  type EmotionAnalytics,
  type HeatmapData,
  type PredictionResult,
  type Recommendation
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Retailer operations
  getRetailer(id: string): Promise<Retailer | undefined>;
  getRetailerByEmail(email: string): Promise<Retailer | undefined>;
  createRetailer(retailer: InsertRetailer): Promise<Retailer>;

  // Product operations
  getProducts(retailerId: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;

  // Customer behavior operations
  createCustomerBehavior(behavior: InsertCustomerBehavior): Promise<CustomerBehavior>;
  getCustomerBehaviors(retailerId: string): Promise<CustomerBehavior[]>;

  // Analytics operations
  getDashboardStats(retailerId: string): Promise<DashboardStats>;
  getEmotionAnalytics(retailerId: string): Promise<EmotionAnalytics[]>;
  getHeatmapData(retailerId: string): Promise<HeatmapData[]>;
  getPredictions(retailerId: string): Promise<PredictionResult[]>;
  getRecommendations(retailerId: string): Promise<Recommendation[]>;
}

export class MemStorage implements IStorage {
  private retailers: Map<string, Retailer>;
  private products: Map<string, Product>;
  private customerBehaviors: Map<string, CustomerBehavior>;

  constructor() {
    this.retailers = new Map();
    this.products = new Map();
    this.customerBehaviors = new Map();
    this.seedData();
  }

  // Seed initial data
  private seedData() {
    // Sample products will be added when a retailer signs up
  }

  // Retailer operations
  async getRetailer(id: string): Promise<Retailer | undefined> {
    return this.retailers.get(id);
  }

  async getRetailerByEmail(email: string): Promise<Retailer | undefined> {
    return Array.from(this.retailers.values()).find(
      (retailer) => retailer.email === email
    );
  }

  async createRetailer(insertRetailer: InsertRetailer): Promise<Retailer> {
    const id = randomUUID();
    const retailer: Retailer = { 
      ...insertRetailer, 
      id,
      createdAt: new Date()
    };
    this.retailers.set(id, retailer);
    
    // Create sample products for new retailer
    await this.createSampleProducts(id);
    await this.createSampleBehaviors(id);
    
    return retailer;
  }

  // Product operations
  async getProducts(retailerId: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      (product) => product.retailerId === retailerId
    );
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { 
      ...insertProduct, 
      id,
      rating: insertProduct.rating ?? 0,
      conversionProbability: insertProduct.conversionProbability ?? 0
    };
    this.products.set(id, product);
    return product;
  }

  // Customer behavior operations
  async createCustomerBehavior(insertBehavior: InsertCustomerBehavior): Promise<CustomerBehavior> {
    const id = randomUUID();
    const behavior: CustomerBehavior = { 
      ...insertBehavior,
      productId: insertBehavior.productId ?? null,
      id,
      timestamp: new Date()
    };
    this.customerBehaviors.set(id, behavior);
    return behavior;
  }

  async getCustomerBehaviors(retailerId: string): Promise<CustomerBehavior[]> {
    return Array.from(this.customerBehaviors.values()).filter(
      (behavior) => behavior.retailerId === retailerId
    );
  }

  // Analytics operations
  async getDashboardStats(retailerId: string): Promise<DashboardStats> {
    const behaviors = await this.getCustomerBehaviors(retailerId);
    
    if (behaviors.length === 0) {
      return {
        totalSessions: 0,
        avgDwellTime: 0,
        avgPurchaseIntent: 0,
        conversionRate: 0,
      };
    }

    const totalSessions = new Set(behaviors.map(b => b.sessionId)).size;
    const avgDwellTime = behaviors.reduce((acc, b) => acc + b.dwellTime, 0) / behaviors.length;
    const avgPurchaseIntent = behaviors.reduce((acc, b) => acc + b.purchaseIntentScore, 0) / behaviors.length;
    const highIntentSessions = behaviors.filter(b => b.purchaseIntentScore > 70).length;
    const conversionRate = (highIntentSessions / behaviors.length) * 100;

    return {
      totalSessions,
      avgDwellTime: Math.round(avgDwellTime),
      avgPurchaseIntent: Math.round(avgPurchaseIntent),
      conversionRate: Math.round(conversionRate * 10) / 10,
    };
  }

  async getEmotionAnalytics(retailerId: string): Promise<EmotionAnalytics[]> {
    const behaviors = await this.getCustomerBehaviors(retailerId);
    const emotionMap = new Map<string, { count: number; totalIntent: number }>();

    behaviors.forEach(b => {
      const current = emotionMap.get(b.emotionState) || { count: 0, totalIntent: 0 };
      emotionMap.set(b.emotionState, {
        count: current.count + 1,
        totalIntent: current.totalIntent + b.purchaseIntentScore,
      });
    });

    return Array.from(emotionMap.entries()).map(([emotion, data]) => ({
      emotion,
      count: data.count,
      avgPurchaseIntent: Math.round(data.totalIntent / data.count),
    }));
  }

  async getHeatmapData(retailerId: string): Promise<HeatmapData[]> {
    const behaviors = await this.getCustomerBehaviors(retailerId);
    const products = await this.getProducts(retailerId);
    const productMap = new Map<string, { dwellTime: number; count: number }>();

    behaviors.forEach(b => {
      if (b.productId) {
        const current = productMap.get(b.productId) || { dwellTime: 0, count: 0 };
        productMap.set(b.productId, {
          dwellTime: current.dwellTime + b.dwellTime,
          count: current.count + 1,
        });
      }
    });

    return Array.from(productMap.entries()).map(([productId, data]) => {
      const product = products.find(p => p.id === productId);
      return {
        productId,
        productName: product?.name || "Unknown",
        dwellTime: Math.round(data.dwellTime / data.count),
        interestScore: Math.min(100, Math.round((data.dwellTime / data.count) / 2)),
      };
    });
  }

  async getPredictions(retailerId: string): Promise<PredictionResult[]> {
    const products = await this.getProducts(retailerId);
    const behaviors = await this.getCustomerBehaviors(retailerId);

    return products.map(product => {
      const productBehaviors = behaviors.filter(b => b.productId === product.id);
      const avgIntent = productBehaviors.length > 0
        ? productBehaviors.reduce((acc, b) => acc + b.purchaseIntentScore, 0) / productBehaviors.length
        : product.conversionProbability;

      const confidence = Math.min(95, 60 + (productBehaviors.length * 2));
      
      let recommendation = "";
      if (avgIntent >= 75) {
        recommendation = "High purchase intent detected. Consider premium placement and upsell opportunities.";
      } else if (avgIntent >= 50) {
        recommendation = "Moderate interest. Implement targeted promotions to boost conversion.";
      } else {
        recommendation = "Low engagement. Review product positioning and consider bundling strategies.";
      }

      return {
        productId: product.id,
        productName: product.name,
        predictedIntent: Math.round(avgIntent),
        confidence,
        recommendation,
      };
    });
  }

  async getRecommendations(retailerId: string): Promise<Recommendation[]> {
    const products = await this.getProducts(retailerId);
    const behaviors = await this.getCustomerBehaviors(retailerId);
    const recommendations: Recommendation[] = [];

    // Placement recommendation
    const heatmap = await this.getHeatmapData(retailerId);
    const topProduct = heatmap.sort((a, b) => b.dwellTime - a.dwellTime)[0];
    
    if (topProduct) {
      recommendations.push({
        id: randomUUID(),
        type: "placement",
        title: "Optimize High-Traffic Product Placement",
        description: `${topProduct.productName} shows highest customer engagement. Strategic placement can boost sales by 25-40%.`,
        impact: "high",
        actionItems: [
          "Place near store entrance or checkout area for maximum visibility",
          "Create dedicated display with complementary products",
          "Ensure adequate inventory levels to meet demand",
        ],
      });
    }

    // Pricing recommendation
    const lowConversionProducts = products.filter(p => p.conversionProbability < 50);
    if (lowConversionProducts.length > 0) {
      recommendations.push({
        id: randomUUID(),
        type: "pricing",
        title: "Dynamic Pricing Strategy",
        description: "Several products show low conversion rates. Price optimization could improve performance by 15-30%.",
        impact: "high",
        actionItems: [
          "Implement A/B testing with 5-10% price variations",
          "Bundle low-performers with high-demand items",
          "Consider seasonal or time-based discounts",
        ],
      });
    }

    // Discount recommendation based on emotions
    const emotionAnalytics = await this.getEmotionAnalytics(retailerId);
    const neutralOrNegative = emotionAnalytics.filter(e => 
      e.emotion.toLowerCase().includes('neutral') || 
      e.emotion.toLowerCase().includes('confused')
    );

    if (neutralOrNegative.length > 0) {
      recommendations.push({
        id: randomUUID(),
        type: "discount",
        title: "Targeted Discount Campaign",
        description: "Customer emotion analysis suggests hesitation. Personalized discounts can convert uncertain shoppers.",
        impact: "medium",
        actionItems: [
          "Offer 10-15% discount to customers showing neutral emotions",
          "Create urgency with limited-time offers",
          "Implement cart abandonment email campaigns with incentives",
        ],
      });
    }

    // Product combination recommendation
    const highRatedProducts = products.filter(p => p.rating >= 4.0);
    if (highRatedProducts.length >= 2) {
      recommendations.push({
        id: randomUUID(),
        type: "placement",
        title: "Cross-Sell Opportunity",
        description: "High-rated products can drive additional revenue through strategic bundling and recommendations.",
        impact: "medium",
        actionItems: [
          "Create 'Frequently Bought Together' sections",
          "Offer bundle discounts (e.g., Buy 2 Get 10% Off)",
          "Train staff to suggest complementary products",
        ],
      });
    }

    return recommendations;
  }

  // Helper methods
  private async createSampleProducts(retailerId: string) {
    const sampleProducts: InsertProduct[] = [
      { retailerId, name: "Smart Watch Pro", category: "Electronics", price: 299.99, rating: 4.5, conversionProbability: 78 },
      { retailerId, name: "Wireless Earbuds", category: "Electronics", price: 149.99, rating: 4.3, conversionProbability: 72 },
      { retailerId, name: "Fitness Tracker", category: "Electronics", price: 79.99, rating: 4.1, conversionProbability: 65 },
      { retailerId, name: "Premium Backpack", category: "Accessories", price: 89.99, rating: 4.6, conversionProbability: 81 },
      { retailerId, name: "Running Shoes", category: "Footwear", price: 129.99, rating: 4.4, conversionProbability: 69 },
      { retailerId, name: "Water Bottle", category: "Accessories", price: 24.99, rating: 4.2, conversionProbability: 58 },
    ];

    for (const product of sampleProducts) {
      await this.createProduct(product);
    }
  }

  private async createSampleBehaviors(retailerId: string) {
    const products = await this.getProducts(retailerId);
    const emotions = ["Happy", "Neutral", "Excited", "Confused", "Interested"];
    
    // Create sample behaviors
    for (let i = 0; i < 50; i++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const emotion = emotions[Math.floor(Math.random() * emotions.length)];
      const dwellTime = Math.floor(Math.random() * 180) + 30; // 30-210 seconds
      const purchaseIntentScore = Math.floor(Math.random() * 40) + 50; // 50-90

      await this.createCustomerBehavior({
        retailerId,
        sessionId: `session-${i}`,
        productId: product.id,
        emotionState: emotion,
        dwellTime,
        purchaseIntentScore,
      });
    }
  }
}

export const storage = new MemStorage();
