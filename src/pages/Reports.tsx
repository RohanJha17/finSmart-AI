import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { toast } from "sonner";
import Footer from "../components/Footer";

// ✅ Define types
interface Transaction {
  date: string;
  amount: number;
  description: string;
  day: number;
  month: number;
  day_of_week: number;
  predicted_category: string;
}

interface MonthlyData {
  month: string;
  income: number;
  expenses: number;
  savings: number;
}

interface TopCategory {
  category: string;
  amount: number;
  percentage: number;
}

type TimePeriod = "week" | "month" | "year" | "custom";

const Reports = () => {
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [topCategories, setTopCategories] = useState<TopCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalIncome, setTotalIncome] = useState<number>(0);
  const [totalExpenses, setTotalExpenses] = useState<number>(0);
  const [savingsRate, setSavingsRate] = useState<number>(0);

  // 🗓 Date Filter
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("month");
  const [showPicker, setShowPicker] = useState(false);
  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
      endDate: new Date(),
      key: "selection",
    },
  ]);

  const formatDate = (date: Date) => date.toISOString().split("T")[0];

  // ✅ Fix: properly separate custom from preset logic
  const getDateRangeForPeriod = (period: TimePeriod) => {
    const now = new Date();
    let startDate: Date;
    let endDate: Date;

    if (period === "week") {
      const day = now.getDay();
      const diffToMonday = now.getDate() - day + (day === 0 ? -6 : 1);
      startDate = new Date(now);
      startDate.setDate(diffToMonday);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
    } else if (period === "month") {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else if (period === "year") {
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31);
    } else {
      // custom mode: use selected range as-is
      startDate = dateRange[0].startDate;
      endDate = dateRange[0].endDate;
    }

    return { startDate, endDate };
  };

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const { startDate, endDate } = getDateRangeForPeriod(timePeriod);
      const start = formatDate(startDate);
      const end = formatDate(endDate);
      const url = `https://shrey7781-finsmart-ai-api.hf.space/transactions/date-range?start_date=${start}&end_date=${end}`;
      const res = await fetch(url);
      const raw = await res.json();

      // ✅ API returns a direct array
      const data: Transaction[] = Array.isArray(raw)
        ? raw
        : Array.isArray(raw.data)
        ? raw.data
        : [];

      if (data.length === 0) {
        toast.warning("No transactions found for selected range");
        setMonthlyData([]);
        setTopCategories([]);
        setTotalExpenses(0);
        setSavingsRate(0);
        return;
      }

      // Group by month and category
      const monthlyMap: Record<string, MonthlyData> = {};
      const categoryMap: Record<string, number> = {};

      data.forEach((item: Transaction) => {
        const monthNum = item.month;
        const monthName = new Date(2025, monthNum - 1).toLocaleString(
          "default",
          { month: "short" }
        );

        if (!monthlyMap[monthName]) {
          monthlyMap[monthName] = {
            month: monthName,
            income: 0,
            expenses: 0,
            savings: 0,
          };
        }

        monthlyMap[monthName].expenses += item.amount;
        const cat = item.predicted_category || "Other";
        categoryMap[cat] = (categoryMap[cat] || 0) + item.amount;
      });

      const monthlyArray = Object.values(monthlyMap);
      const totalExp = monthlyArray.reduce((sum, m) => sum + m.expenses, 0);
      const topCats = Object.entries(categoryMap)
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 3);

      const totalCatAmount = topCats.reduce((sum, c) => sum + c.amount, 0);
      const topCategoriesWithPercent: TopCategory[] = topCats.map((c) => ({
        ...c,
        percentage: totalCatAmount
          ? Math.round((c.amount / totalCatAmount) * 100)
          : 0,
      }));

      const mockIncome = 20000;
      const savings = mockIncome - totalExp;
      const savingsRateCalc = (savings / mockIncome) * 100;

      setMonthlyData(monthlyArray);
      setTopCategories(topCategoriesWithPercent);
      setTotalIncome(mockIncome);
      setTotalExpenses(totalExp);
      setSavingsRate(savingsRateCalc);

      toast.success(
        timePeriod === "custom"
          ? "Report generated for custom range"
          : `Report generated for ${timePeriod}`
      );
    } catch (err) {
      console.error("Error fetching reports:", err);
      toast.error("Error fetching data from server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [timePeriod]);

  const handleSelect = (ranges: any) => {
    setDateRange([ranges.selection]);
  };

  const handleConfirm = () => {
    setShowPicker(false);
    setTimePeriod("custom");
    fetchReportData();
  };

  const handleDownloadPDF = async () => {
  try {
    let url = "";

    // Determine API endpoint based on timePeriod
    if (timePeriod === "week") {
      url = "https://shrey7781-finsmart-ai-api.hf.space/download-report?period=week";
    } else if (timePeriod === "month") {
      url = "https://shrey7781-finsmart-ai-api.hf.space/download-report?period=month";
    } else if (timePeriod === "year") {
      url = "https://shrey7781-finsmart-ai-api.hf.space/download-report?period=year";
    } else {
      // custom date range
      const start = formatDate(dateRange[0].startDate);
      const end = formatDate(dateRange[0].endDate);
      url = `https://shrey7781-finsmart-ai-api.hf.space/transactions/date-range?start_date=${start}&end_date=${end}`;
    }

    toast.loading("Preparing report...");

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to download report");
    }

    // Handle custom (JSON) differently vs predefined PDF endpoints
    if (timePeriod === "custom") {
      const blob = new Blob([await response.text()], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `Custom_Report_${formatDate(dateRange[0].startDate)}_to_${formatDate(dateRange[0].endDate)}.json`;
      link.click();
    } else {
      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `Financial_Report_${timePeriod}.pdf`;
      link.click();
    }

    toast.success("Report downloaded successfully!");
  } catch (error) {
    console.error(error);
    toast.error("Error downloading report");
  } finally {
    toast.dismiss();
  }
};

  const getPeriodLabel = () => {
    const { startDate, endDate } = getDateRangeForPeriod(timePeriod);
    return `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh] text-lg text-muted-foreground">
        Loading reports...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Date Selection */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 relative">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Reports & Summary
          </h1>
          <p className="text-muted-foreground">
            Comprehensive analysis of your finances ({getPeriodLabel()})
          </p>
        </div>

        <div className="flex items-center space-x-3 relative">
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

          <Button onClick={handleDownloadPDF}>
            <Download className="mr-2 h-4 w-4" /> Download PDF
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      {monthlyData.length === 0 ? (
        <p className="text-center text-muted-foreground py-10">
          No data available for the selected date range.
        </p>
      ) : (
        <>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="shadow-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Monthly Income
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      ₹{totalIncome}
                    </p>
                    <p className="text-xs text-success mt-1">
                      Steady income stream
                    </p>
                  </div>
                  <div className="p-3 bg-success/10 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-success" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Total Expenses
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      ₹{totalExpenses}
                    </p>
                    <p className="text-xs text-warning mt-1">
                      3% increase from last month
                    </p>
                  </div>
                  <div className="p-3 bg-warning/10 rounded-lg">
                    <TrendingDown className="h-6 w-6 text-warning" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Savings Rate
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      {savingsRate.toFixed(1)}%
                    </p>
                    <p className="text-xs text-success mt-1">
                      Above recommended 20%
                    </p>
                  </div>
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <DollarSign className="h-6 w-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Monthly Chart */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Monthly Financial Overview</CardTitle>
              <CardDescription>Income, expenses, and savings</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={monthlyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                  />
                  <XAxis
                    dataKey="month"
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="income" fill="hsl(var(--success))" name="Income" />
                  <Bar
                    dataKey="expenses"
                    fill="hsl(var(--destructive))"
                    name="Expenses"
                  />
                  <Bar
                    dataKey="savings"
                    fill="hsl(var(--primary))"
                    name="Savings"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Categories */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Top 3 Spending Categories</CardTitle>
              <CardDescription>Highest expense categories</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topCategories.map((item, index) => (
                  <div
                    key={item.category}
                    className="flex items-center space-x-4"
                  >
                    <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="font-medium text-foreground">
                          {item.category}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          ₹{item.amount} ({item.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${item.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <Footer />
    </div>
  );
};

export default Reports;
