import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import type { Recommendation } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, ArrowRight, TrendingUp, DollarSign, Tag } from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

export default function Recommendations() {
  const { data: recommendations, isLoading } = useQuery<Recommendation[]>({
    queryKey: ["/api/recommendations"],
  });

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high":
        return "text-chart-3 bg-chart-3/10 border-chart-3/20";
      case "medium":
        return "text-chart-2 bg-chart-2/10 border-chart-2/20";
      default:
        return "text-chart-4 bg-chart-4/10 border-chart-4/20";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "placement":
        return TrendingUp;
      case "pricing":
        return DollarSign;
      case "discount":
        return Tag;
      default:
        return Lightbulb;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">AI Recommendations</h1>
        <p className="text-muted-foreground">
          Personalized strategies to optimize your retail performance
        </p>
      </div>

      <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <Lightbulb className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-1">Smart Recommendations</h3>
            <p className="text-sm text-muted-foreground">
              Our AI analyzes customer behavior patterns and purchase intent to generate actionable recommendations
              tailored to your specific retail needs.
            </p>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-6">
              <Skeleton className="h-40 w-full" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {recommendations?.map((rec, index) => {
            const TypeIcon = getTypeIcon(rec.type);
            return (
              <motion.div
                key={rec.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card className="p-6 hover-elevate" data-testid={`recommendation-card-${rec.id}`}>
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <TypeIcon className="h-6 w-6 text-primary" />
                    </div>
                    
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-semibold mb-1">{rec.title}</h3>
                          <p className="text-sm text-muted-foreground">{rec.description}</p>
                        </div>
                        <Badge 
                          className={`capitalize ${getImpactColor(rec.impact)}`}
                          data-testid={`badge-impact-${rec.id}`}
                        >
                          {rec.impact} Impact
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium">Action Items:</p>
                        <ul className="space-y-2">
                          {rec.actionItems.map((item, idx) => (
                            <li 
                              key={idx} 
                              className="flex items-start gap-2 text-sm"
                              data-testid={`action-item-${rec.id}-${idx}`}
                            >
                              <ArrowRight className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
