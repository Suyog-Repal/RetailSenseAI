import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import type { DashboardStats } from "@shared/schema";
import { BehaviorAnalytics } from "@/components/dashboard/BehaviorAnalytics";
import { AIPredictions } from "@/components/dashboard/AIPredictions";
import { ProductOptimization } from "@/components/dashboard/ProductOptimization";
import { TrendingUp, Users, Target, BarChart3 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("behavior");

  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const statCards = [
    {
      title: "Total Sessions",
      value: stats?.totalSessions || 0,
      icon: Users,
      suffix: "",
      color: "text-chart-1",
    },
    {
      title: "Avg Dwell Time",
      value: stats?.avgDwellTime || 0,
      icon: BarChart3,
      suffix: "s",
      color: "text-chart-2",
    },
    {
      title: "Purchase Intent",
      value: stats?.avgPurchaseIntent || 0,
      icon: Target,
      suffix: "%",
      color: "text-chart-3",
    },
    {
      title: "Conversion Rate",
      value: stats?.conversionRate || 0,
      icon: TrendingUp,
      suffix: "%",
      color: "text-chart-4",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Analytics Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor customer behavior and AI-powered insights in real-time
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <Card className="p-6">
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <p className="text-3xl font-bold font-mono" data-testid={`stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                    {stat.value.toFixed(stat.suffix === "%" ? 1 : 0)}
                    {stat.suffix}
                  </p>
                </>
              )}
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="w-full justify-start" data-testid="tabs-dashboard">
          <TabsTrigger value="behavior" data-testid="tab-behavior">
            Behavior Analytics
          </TabsTrigger>
          <TabsTrigger value="predictions" data-testid="tab-predictions">
            AI Predictions
          </TabsTrigger>
          <TabsTrigger value="optimization" data-testid="tab-optimization">
            Product Optimization
          </TabsTrigger>
        </TabsList>

        <TabsContent value="behavior" className="space-y-6">
          <BehaviorAnalytics />
        </TabsContent>

        <TabsContent value="predictions" className="space-y-6">
          <AIPredictions />
        </TabsContent>

        <TabsContent value="optimization" className="space-y-6">
          <ProductOptimization />
        </TabsContent>
      </Tabs>
    </div>
  );
}
