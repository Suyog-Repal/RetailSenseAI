import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import type { Product } from "@shared/schema";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Star } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductOptimization() {
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const conversionData = products?.map((p) => ({
    name: p.name,
    conversion: p.conversionProbability,
    rating: p.rating,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Conversion Trend */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Product Conversion Probability</h3>
        {isLoading ? (
          <Skeleton className="h-80 w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={conversionData}>
              <defs>
                <linearGradient id="colorConversion" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px"
                }}
              />
              <Area 
                type="monotone" 
                dataKey="conversion" 
                stroke="hsl(var(--chart-1))" 
                fillOpacity={1} 
                fill="url(#colorConversion)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* Product Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-6">
                <Skeleton className="h-32 w-full" />
              </Card>
            ))}
          </>
        ) : (
          products?.map((product) => {
            const isHigh = product.conversionProbability >= 70;
            return (
              <Card key={product.id} className="p-6 hover-elevate" data-testid={`product-card-${product.id}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1 truncate">{product.name}</h4>
                    <Badge variant="outline" className="text-xs">
                      {product.category}
                    </Badge>
                  </div>
                  {isHigh ? (
                    <TrendingUp className="h-5 w-5 text-chart-3" />
                  ) : (
                    <TrendingDown className="h-5 w-5 text-chart-4" />
                  )}
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Price</span>
                    <span className="font-medium font-mono">${product.price.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Rating</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-chart-4 text-chart-4" />
                      <span className="font-medium">{product.rating.toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <span className="text-sm text-muted-foreground">Conversion</span>
                    <span className={`font-bold font-mono ${isHigh ? 'text-chart-3' : 'text-chart-4'}`}>
                      {product.conversionProbability.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
