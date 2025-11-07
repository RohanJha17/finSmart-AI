import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Plus, Trash2, Sparkles, TrendingDown, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "sonner";
import Footer from "../components/Footer";

interface Target {
  id: number;
  category: string;
  limit: number;
  spent: number;
}

const Targets = () => {
  const [targets, setTargets] = useState<Target[]>([
    { id: 1, category: "Food", limit: 500, spent: 420 },
    { id: 2, category: "Transport", limit: 400, spent: 280 },
    { id: 3, category: "Entertainment", limit: 300, spent: 360 },
    { id: 4, category: "Shopping", limit: 250, spent: 190 },
  ]);

  const [newTarget, setNewTarget] = useState({ category: "", limit: "" });

  const addTarget = () => {
    if (newTarget.category && newTarget.limit) {
      const target: Target = {
        id: Date.now(),
        category: newTarget.category,
        limit: parseInt(newTarget.limit),
        spent: 0,
      };
      setTargets([...targets, target]);
      setNewTarget({ category: "", limit: "" });
      toast.success("Target added successfully!");
    } else {
      toast.error("Please fill all fields");
    }
  };

  const deleteTarget = (id: number) => {
    setTargets(targets.filter((t) => t.id !== id));
    toast.success("Target deleted");
  };

  const getStatus = (spent: number, limit: number) => {
    const percentage = (spent / limit) * 100;
    if (percentage >= 100) return { color: "destructive", label: "Exceeded", alert: true };
    if (percentage >= 80) return { color: "warning", label: "Near Limit", alert: true };
    return { color: "success", label: "Safe", alert: false };
  };

  const getAIRecommendation = (target: Target) => {
    const percentage = (target.spent / target.limit) * 100;
    const remaining = target.limit - target.spent;
    const daysLeftInMonth = 30 - new Date().getDate();
    const dailyBudget = remaining / daysLeftInMonth;

    if (percentage >= 100) {
      return {
        type: "exceeded",
        message: `You've exceeded your ${target.category} budget by ₹${Math.abs(remaining)}. Consider cutting back or adjusting your limit for next month.`,
        suggestion: `AI Tip: Review recent ${target.category} expenses and identify non-essential spending to reduce.`,
      };
    } else if (percentage >= 80) {
      return {
        type: "warning",
        message: `You're at ${percentage.toFixed(0)}% of your ${target.category} budget with ${daysLeftInMonth} days left.`,
        suggestion: `AI Tip: Limit daily ${target.category} spending to ₹${dailyBudget.toFixed(0)} to stay within budget.`,
      };
    } else if (percentage >= 50) {
      return {
        type: "moderate",
        message: `Good pace! You've used ${percentage.toFixed(0)}% of your ${target.category} budget.`,
        suggestion: `AI Tip: You can spend up to ₹${dailyBudget.toFixed(0)}/day for the rest of the month.`,
      };
    } else {
      return {
        type: "safe",
        message: `Excellent! You're well within your ${target.category} budget.`,
        suggestion: `AI Tip: You're on track to save ₹${remaining} this month in ${target.category}.`,
      };
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Spending Targets</h1>
        <p className="text-muted-foreground">Set and manage your monthly spending limits</p>
      </div>

      {/* Add New Target */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Add New Target</CardTitle>
          <CardDescription>Define spending limits for different categories</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={newTarget.category}
                onValueChange={(value) => setNewTarget({ ...newTarget, category: value })}
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Food">Food</SelectItem>
                  <SelectItem value="Transport">Transport</SelectItem>
                  <SelectItem value="Entertainment">Entertainment</SelectItem>
                  <SelectItem value="Shopping">Shopping</SelectItem>
                  <SelectItem value="Bills">Bills</SelectItem>
                  <SelectItem value="Healthcare">Healthcare</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="limit">Monthly Limit (₹)</Label>
              <Input
                id="limit"
                type="number"
                placeholder="Enter amount"
                value={newTarget.limit}
                onChange={(e) => setNewTarget({ ...newTarget, limit: e.target.value })}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={addTarget} className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                Add Target
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights & Recommendations */}
      <Card className="shadow-card border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <CardTitle>AI Financial Coach</CardTitle>
          </div>
          <CardDescription>Personalized insights to help you stay on track</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {targets.map((target) => {
            const recommendation = getAIRecommendation(target);
            return (
              <Alert
                key={target.id}
                className={`${
                  recommendation.type === "exceeded"
                    ? "border-destructive/50 bg-destructive/5"
                    : recommendation.type === "warning"
                    ? "border-warning/50 bg-warning/5"
                    : "border-primary/30 bg-primary/5"
                }`}
              >
                {recommendation.type === "exceeded" ? (
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                ) : recommendation.type === "warning" ? (
                  <TrendingDown className="h-4 w-4 text-warning" />
                ) : (
                  <Sparkles className="h-4 w-4 text-primary" />
                )}
                <AlertTitle className="text-sm font-semibold">
                  {target.category}
                </AlertTitle>
                <AlertDescription className="text-xs space-y-1">
                  <p>{recommendation.message}</p>
                  <p className="font-medium text-primary">{recommendation.suggestion}</p>
                </AlertDescription>
              </Alert>
            );
          })}
        </CardContent>
      </Card>

      {/* Active Targets */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">Active Spending Targets</h2>
        {targets.map((target) => {
          const status = getStatus(target.spent, target.limit);
          const percentage = Math.min((target.spent / target.limit) * 100, 100);

          return (
            <Card key={target.id} className="shadow-card">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{target.category}</h3>
                      <p className="text-sm text-muted-foreground">
                        ₹{target.spent} / ₹{target.limit}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`text-sm font-medium ${
                          status.color === "success"
                            ? "text-success"
                            : status.color === "warning"
                            ? "text-warning"
                            : "text-destructive"
                        }`}
                      >
                        {status.label}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteTarget(target.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <Progress value={percentage} className="h-3" />
                  {status.alert && (
                    <Alert
                      className={
                        status.color === "destructive"
                          ? "border-destructive bg-destructive/5"
                          : "border-warning bg-warning/5"
                      }
                    >
                      <AlertDescription
                        className={
                          status.color === "destructive"
                            ? "text-destructive"
                            : "text-warning"
                        }
                      >
                        {status.color === "destructive"
                          ? `🚨 You exceeded your ${target.category} budget by ₹${target.spent - target.limit}!`
                          : `⚠️ You've reached ${percentage.toFixed(0)}% of your ${target.category} budget.`}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        
        <Footer />
      </div>
    </div>
  );
};

export default Targets;
