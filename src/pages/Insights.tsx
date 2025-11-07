import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Lightbulb, AlertTriangle } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import Footer from "../components/Footer";


const forecastData = [
  { month: "Jan", actual: 1200, predicted: 1250 },
  { month: "Feb", actual: 1400, predicted: 1350 },
  { month: "Mar", actual: 1100, predicted: 1200 },
  { month: "Apr", actual: 1300, predicted: 1400 },
  { month: "May", actual: 1250, predicted: 1450 },
  { month: "Jun", actual: 1350, predicted: 1500 },
  { month: "Jul", actual: null, predicted: 1600 },
];

const Insights = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">AI Insights</h1>
        <p className="text-muted-foreground">Personalized financial recommendations powered by AI</p>
      </div>

      {/* Spending Prediction */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Spending Forecast</CardTitle>
          <CardDescription>AI-predicted expenses for the next month</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                name="Actual"
                dot={{ fill: "hsl(var(--primary))" }}
              />
              <Line
                type="monotone"
                dataKey="predicted"
                stroke="hsl(var(--warning))"
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Predicted"
                dot={{ fill: "hsl(var(--warning))" }}
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 p-4 bg-warning/10 border border-warning rounded-lg">
            <p className="text-sm text-warning-foreground">
              <AlertTriangle className="inline h-4 w-4 mr-2" />
              You are likely to overspend ₹1,200 in Food next month based on current trends.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* AI Recommendations */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Lightbulb className="mr-2 h-5 w-5 text-primary" />
              Smart Recommendations
            </CardTitle>
            <CardDescription>AI-generated suggestions to improve your finances</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <RecommendationItem
              icon={<TrendingDown className="h-5 w-5 text-warning" />}
              title="Reduce Entertainment Spending"
              description="Reduce Entertainment by 15% to save ₹3,000 this month."
              impact="High Impact"
            />
            <RecommendationItem
              icon={<TrendingUp className="h-5 w-5 text-success" />}
              title="Increase Savings Target"
              description="Based on your income, you can increase your monthly savings to ₹2,000."
              impact="Medium Impact"
            />
            <RecommendationItem
              icon={<TrendingDown className="h-5 w-5 text-warning" />}
              title="Food Budget Adjustment"
              description="Consider meal planning to reduce food expenses by 20%."
              impact="Medium Impact"
            />
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Category Insights</CardTitle>
            <CardDescription>Detailed analysis of your spending patterns</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <CategoryInsight
              category="Food"
              trend="up"
              percentage={12}
              message="Your food spending increased by 12% this month"
            />
            <CategoryInsight
              category="Transport"
              trend="down"
              percentage={8}
              message="Great! Transport costs decreased by 8%"
            />
            <CategoryInsight
              category="Entertainment"
              trend="up"
              percentage={25}
              message="Entertainment spending is 25% higher than average"
            />
            <CategoryInsight
              category="Shopping"
              trend="down"
              percentage={15}
              message="Shopping expenses reduced by 15%"
            />
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

const RecommendationItem = ({
  icon,
  title,
  description,
  impact,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  impact: string;
}) => {
  return (
    <div className="flex space-x-3 p-3 rounded-lg bg-accent/50 hover:bg-accent transition-colors">
      <div className="flex-shrink-0 mt-1">{icon}</div>
      <div className="flex-1">
        <h4 className="font-semibold text-foreground text-sm mb-1">{title}</h4>
        <p className="text-xs text-muted-foreground mb-2">{description}</p>
        <span className="text-xs font-medium text-primary">{impact}</span>
      </div>
    </div>
  );
};

const CategoryInsight = ({
  category,
  trend,
  percentage,
  message,
}: {
  category: string;
  trend: "up" | "down";
  percentage: number;
  message: string;
}) => {
  return (
    <div className="flex items-start space-x-3 pb-3 border-b last:border-0">
      <div
        className={`p-2 rounded-lg ${
          trend === "up" ? "bg-warning/10" : "bg-success/10"
        }`}
      >
        {trend === "up" ? (
          <TrendingUp className="h-4 w-4 text-warning" />
        ) : (
          <TrendingDown className="h-4 w-4 text-success" />
        )}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="font-semibold text-sm text-foreground">{category}</span>
          <span
            className={`text-xs font-medium ${
              trend === "up" ? "text-warning" : "text-success"
            }`}
          >
            {trend === "up" ? "+" : "-"}
            {percentage}%
          </span>
        </div>
        <p className="text-xs text-muted-foreground">{message}</p>
      </div>
    </div>
  );
};

export default Insights;
