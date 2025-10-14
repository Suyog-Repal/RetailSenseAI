import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import type { PredictionResult } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Brain, TrendingUp, Target } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

export function AIPredictions() {
  const { data: predictions, isLoading } = useQuery<PredictionResult[]>({
    queryKey: ["/api/predictions"],
  });

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 80) return { variant: "default" as const, label: "High Confidence" };
    if (confidence >= 60) return { variant: "secondary" as const, label: "Medium Confidence" };
    return { variant: "outline" as const, label: "Low Confidence" };
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Brain className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-1">AI-Powered Predictions</h3>
            <p className="text-sm text-muted-foreground">
              Machine learning models analyze customer behavior to predict purchase intent with high accuracy
            </p>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-6">
              <Skeleton className="h-24 w-full" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {predictions?.map((prediction) => {
            const confidenceBadge = getConfidenceBadge(prediction.confidence);
            return (
              <Card key={prediction.productId} className="p-6 hover-elevate" data-testid={`prediction-card-${prediction.productId}`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold mb-1">{prediction.productName}</h4>
                    <Badge variant={confidenceBadge.variant}>
                      {confidenceBadge.label}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold font-mono text-primary">
                      {prediction.predictedIntent.toFixed(1)}%
                    </p>
                    <p className="text-xs text-muted-foreground">Intent Score</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Confidence</span>
                      <span className="text-sm font-medium">{prediction.confidence}%</span>
                    </div>
                    <Progress value={prediction.confidence} className="h-2" />
                  </div>

                  <div className="pt-3 border-t border-border">
                    <div className="flex items-start gap-2">
                      <Target className="h-4 w-4 text-primary mt-0.5" />
                      <p className="text-sm text-muted-foreground">{prediction.recommendation}</p>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
