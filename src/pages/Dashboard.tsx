import { useState, useEffect } from "react";
import { TrendingDown, Wallet, PiggyBank, Calendar } from "lucide-react";
import StatCard from "@/components/StatCard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { toast } from "sonner";
import Footer from "../components/Footer";

type TimePeriod = "week" | "month" | "year" | "custom";

const Dashboard = () => {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("month");
  const [showPicker, setShowPicker] = useState(false);
  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
      endDate: new Date(),
      key: "selection",
    },
  ]);

  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const formatDate = (date: Date) => date.toISOString().split("T")[0];

  const getDateRangeForPeriod = (period: TimePeriod) => {
    const now = new Date();
    let startDate = new Date();
    let endDate = new Date();

    if (period === "week") {
      const day = now.getDay();
      const diffToMonday = now.getDate() - day + (day === 0 ? -6 : 1);
      startDate = new Date(now.setDate(diffToMonday));
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
    } else if (period === "month") {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else if (period === "year") {
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31);
    } else if (period === "custom") {
      startDate = dateRange[0].startDate;
      endDate = dateRange[0].endDate;
    }

    return { startDate, endDate };
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const { startDate, endDate } = getDateRangeForPeriod(timePeriod);
      const start = formatDate(startDate);
      const end = formatDate(endDate);

      const url = `https://shrey7781-finsmart-ai-api.hf.space/transactions/date-range?start_date=${start}&end_date=${end}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch data");
      const json = await res.json();

      let processedData: any[] = [];

      if (json?.data && Array.isArray(json.data)) {
        const grouped: Record<string, { Category: string; Total_Spent: number }> = {};
        json.data.forEach((item: any) => {
          const category = item.predicted_category || "Uncategorized";
          const amount = parseFloat(item.amount) || 0;
          if (!grouped[category])
            grouped[category] = { Category: category, Total_Spent: 0 };
          grouped[category].Total_Spent += amount;
        });
        processedData = Object.values(grouped);
      }

      setData(processedData);
      toast.success(`Fetched data for ${timePeriod}`);
    } catch (err) {
      console.error("API Error:", err);
      toast.error("Unable to fetch dashboard data");
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [timePeriod]);

  const handleSelect = (ranges: any) => {
    setDateRange([ranges.selection]);
    setTimePeriod("custom");
  };

  const handleConfirm = () => {
    setShowPicker(false);
    fetchDashboardData();
  };

  const getPeriodLabel = () => {
    const { startDate, endDate } = getDateRangeForPeriod(timePeriod);
    return `from ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`;
  };

  const totalExpenses = data.reduce((sum, c) => sum + c.Total_Spent, 0);
  const totalIncome = totalExpenses * 1.5;
  const totalBalance = totalExpenses * 0.25;
  const totalSavings = totalExpenses * 0.15;

  const trendData = data.map((d) => ({
    period: d.Category,
    expenses: d.Total_Spent,
  }));

  const COLORS = [
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#84cc16",
    "#f97316",
    "#14b8a6",
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's your financial overview.
          </p>
        </div>

        {/* Calendar + Tabs */}
        <Card className="shadow-card w-fit relative">
          <CardContent className="p-3">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowPicker(!showPicker)}
                className="p-2 rounded-md hover:bg-gray-100 transition"
              >
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </button>

              <Tabs
                value={timePeriod}
                onValueChange={(value) => setTimePeriod(value as TimePeriod)}
              >
                <TabsList>
                  <TabsTrigger value="week">Week</TabsTrigger>
                  <TabsTrigger value="month">Month</TabsTrigger>
                  <TabsTrigger value="year">Year</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {showPicker && (
              <div className="absolute right-0 top-14 z-50 bg-white shadow-lg rounded-xl p-3">
                <DateRange
                  editableDateInputs={true}
                  onChange={handleSelect}
                  moveRangeOnFirstSelection={false}
                  ranges={dateRange}
                  maxDate={new Date()}
                />
                <div className="flex justify-end mt-2">
                  <button
                    onClick={handleConfirm}
                    className="bg-blue-500 text-white text-sm px-4 py-1.5 rounded-md hover:bg-blue-600 transition"
                  >
                    OK
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Stats Section */}
      {loading ? (
        <p className="text-center text-muted-foreground py-10">
          Loading dashboard data...
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
            <StatCard
              title="Total Income"
              value={`₹${totalIncome.toLocaleString()}`}
              icon={Wallet}
              trend={{ value: "8.2% increase", isPositive: true }}
              variant="success"
            />
            <StatCard
              title="Total Expenses"
              value={`₹${totalExpenses.toLocaleString()}`}
              icon={TrendingDown}
              trend={{ value: "3.1% decrease", isPositive: false }}
              variant="destructive"
            />
            <StatCard
              title="Net Balance"
              value={`₹${totalBalance.toLocaleString()}`}
              icon={Wallet}
              trend={{ value: "12.5% increase", isPositive: true }}
              variant="default"
            />
            <StatCard
              title="Savings This Month"
              value={`₹${totalSavings.toLocaleString()}`}
              icon={PiggyBank}
              trend={{ value: "Target: ₹1,500", isPositive: true }}
              variant="success"
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
            {/* Pie Chart */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Expense by Category</CardTitle>
                <CardDescription>
                  Spending distribution {getPeriodLabel()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={data.map((d) => ({
                        name: d.Category,
                        value: d.Total_Spent,
                      }))}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={100}
                      dataKey="value"
                    >
                      {data.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Line Chart */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Spending Trend</CardTitle>
                <CardDescription>
                  Expense trend {getPeriodLabel()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={trendData}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis domain={[0, "auto"]} />
                    <Tooltip formatter={(v: number) => `₹${v.toFixed(2)}`} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="expenses"
                      stroke="#ef4444"
                      strokeWidth={3}
                      dot={{ r: 6 }}
                      activeDot={{ r: 8 }}
                      name="Expenses"
                      isAnimationActive={true}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Budget Progress */}
          <Card className="shadow-card animate-fade-in">
            <CardHeader>
              <CardTitle>Budget Progress</CardTitle>
              <CardDescription>
                Spending breakdown {getPeriodLabel()}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {data.map((item, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{item.Category}</span>
                    <span className="text-sm font-semibold text-success">
                      ₹{item.Total_Spent.toFixed(2)}
                    </span>
                  </div>
                  <Progress
                    value={Math.min(
                      (item.Total_Spent / totalExpenses) * 100,
                      100
                    )}
                    className="h-2"
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}

      <Footer />
    </div>
  );
};

export default Dashboard;
