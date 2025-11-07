import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Trophy, Plus, CheckCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Footer from "../components/Footer";

interface Goal {
  id: number;
  name: string;
  target: number;
  saved: number;
  duration: number;
  completed: boolean;
}

const Goals = () => {
  const [goals, setGoals] = useState<Goal[]>([
    { id: 1, name: "Emergency Fund", target: 50000, saved: 35000, duration: 12, completed: false },
    { id: 2, name: "Vacation", target: 30000, saved: 18000, duration: 6, completed: false },
    { id: 3, name: "New Laptop", target: 80000, saved: 45000, duration: 10, completed: false },
  ]);

  const [newGoal, setNewGoal] = useState({ name: "", target: "", duration: "" });

  const addGoal = () => {
    if (newGoal.name && newGoal.target && newGoal.duration) {
      const goal: Goal = {
        id: Date.now(),
        name: newGoal.name,
        target: parseInt(newGoal.target),
        saved: 0,
        duration: parseInt(newGoal.duration),
        completed: false,
      };
      setGoals([...goals, goal]);
      setNewGoal({ name: "", target: "", duration: "" });
      toast.success("Goal created successfully!");
    } else {
      toast.error("Please fill all fields");
    }
  };

  const markComplete = (id: number) => {
    setGoals(goals.map((g) => (g.id === id ? { ...g, completed: true } : g)));
    toast.success("Goal marked as completed!");
  };

  const deleteGoal = (id: number) => {
    setGoals(goals.filter((g) => g.id !== id));
    toast.success("Goal deleted");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Financial Goals</h1>
        <p className="text-muted-foreground">Set and track your savings goals</p>
      </div>

      {/* Add New Goal */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Create New Goal</CardTitle>
          <CardDescription>Define your savings target and timeline</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="goal-name">Goal Name</Label>
              <Input
                id="goal-name"
                placeholder="e.g., Vacation"
                value={newGoal.name}
                onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="goal-target">Target Amount (₹)</Label>
              <Input
                id="goal-target"
                type="number"
                placeholder="Enter amount"
                value={newGoal.target}
                onChange={(e) => setNewGoal({ ...newGoal, target: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="goal-duration">Duration (months)</Label>
              <Input
                id="goal-duration"
                type="number"
                placeholder="Enter months"
                value={newGoal.duration}
                onChange={(e) => setNewGoal({ ...newGoal, duration: e.target.value })}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={addGoal} className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                Add Goal
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Goals */}
      <div className="grid md:grid-cols-2 gap-6">
        {goals.map((goal) => {
          const percentage = (goal.saved / goal.target) * 100;
          const monthlySaving = goal.target / goal.duration;

          return (
            <Card
              key={goal.id}
              className={`shadow-card ${
                goal.completed ? "border-success bg-success/5" : ""
              }`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Trophy className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{goal.name}</CardTitle>
                      <CardDescription>
                        {goal.duration} months · ₹{monthlySaving.toFixed(0)}/month
                      </CardDescription>
                    </div>
                  </div>
                  {goal.completed && (
                    <CheckCircle className="h-6 w-6 text-success" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Progress</span>
                    <span className="text-sm font-semibold text-foreground">
                      ₹{goal.saved} / ₹{goal.target}
                    </span>
                  </div>
                  <Progress value={Math.min(percentage, 100)} className="h-3" />
                  <p className="text-xs text-muted-foreground mt-2">
                    {percentage.toFixed(1)}% complete
                  </p>
                </div>
                <div className="flex space-x-2">
                  {!goal.completed && (
                    <Button
                      onClick={() => markComplete(goal.id)}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Mark Complete
                    </Button>
                  )}
                  <Button
                    onClick={() => deleteGoal(goal.id)}
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Footer />
    </div>
  );
};

export default Goals;
