import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, format, eachDayOfInterval } from "date-fns";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

type MoodType = "great" | "good" | "ok" | "bad" | "awful";
type EnergyType = "high" | "med-high" | "medium" | "med-low" | "low";

interface Entry {
  id: string;
  entry_date: string;
  mood: MoodType;
  energy: EnergyType;
  reasons: string[];
  journal_text: string | null;
}

const moodScores = {
  great: 5,
  good: 4,
  ok: 3,
  bad: 2,
  awful: 1,
};

const energyScores = {
  high: 5,
  "med-high": 4,
  medium: 3,
  "med-low": 2,
  low: 1,
};

const moodColors = {
  great: "#34D399",
  good: "#60A5FA",
  ok: "#FBBF24",
  bad: "#FB923C",
  awful: "#F87171",
};

const Analytics = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    } else if (user) {
      fetchEntries();
    }
  }, [user, authLoading, navigate]);

  const fetchEntries = async () => {
    try {
      const { data, error } = await supabase
        .from("entries")
        .select("*")
        .order("entry_date", { ascending: false });

      if (error) throw error;
      setEntries((data || []) as Entry[]);
    } catch (error) {
      console.error("Error fetching entries:", error);
    } finally {
      setLoading(false);
    }
  };

  const weekEntries = entries.filter((entry) => {
    const date = new Date(entry.entry_date);
    const weekStart = startOfWeek(new Date());
    const weekEnd = endOfWeek(new Date());
    return date >= weekStart && date <= weekEnd;
  });

  const monthEntries = entries.filter((entry) => {
    const date = new Date(entry.entry_date);
    const monthStart = startOfMonth(new Date());
    const monthEnd = endOfMonth(new Date());
    return date >= monthStart && date <= monthEnd;
  });

  const moodDistribution = Object.keys(moodScores)
    .map((mood) => ({
      name: mood.charAt(0).toUpperCase() + mood.slice(1),
      value: weekEntries.filter((e) => e.mood === mood).length,
      color: moodColors[mood as MoodType],
    }))
    .filter((entry) => entry.value > 0);

  const weekDays = eachDayOfInterval({
    start: startOfWeek(new Date()),
    end: endOfWeek(new Date()),
  });

  const energyTrends = weekDays.map((day) => {
    const entry = weekEntries.find(
      (e) => format(new Date(e.entry_date), "yyyy-MM-dd") === format(day, "yyyy-MM-dd")
    );
    return {
      day: format(day, "EEE"),
      energy: entry ? energyScores[entry.energy] : 0,
    };
  });

  const avgMood = monthEntries.length > 0
    ? (monthEntries.reduce((sum, e) => sum + moodScores[e.mood], 0) / monthEntries.length).toFixed(1)
    : "0";

  const avgEnergy = monthEntries.length > 0
    ? (monthEntries.reduce((sum, e) => sum + energyScores[e.energy], 0) / monthEntries.length).toFixed(1)
    : "0";

  const allReasons = monthEntries.flatMap((e) => e.reasons);
  const reasonCounts: Record<string, number> = {};
  allReasons.forEach((reason) => {
    reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
  });
  const mostCommonReason = Object.keys(reasonCounts).length > 0
    ? Object.entries(reasonCounts).sort((a, b) => b[1] - a[1])[0][0]
    : "None";

  const streak = (() => {
    if (entries.length === 0) return 0;
    let count = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = format(checkDate, "yyyy-MM-dd");
      if (entries.some((e) => e.entry_date === dateStr)) {
        count++;
      } else {
        break;
      }
    }
    return count;
  })();

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-6xl">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-6 sm:mb-8">Analytics & Insights</h1>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <Card className="p-4 sm:p-6">
            <p className="text-xs sm:text-sm text-muted-foreground">Avg Mood Score</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold">{avgMood}</p>
            <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground mt-2">
              <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>This month</span>
            </div>
          </Card>

          <Card className="p-4 sm:p-6">
            <p className="text-xs sm:text-sm text-muted-foreground">Avg Energy</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold">{avgEnergy}</p>
            <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground mt-2">
              <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>This month</span>
            </div>
          </Card>

          <Card className="p-4 sm:p-6">
            <p className="text-xs sm:text-sm text-muted-foreground">Total Entries</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold">{monthEntries.length}</p>
            <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground mt-2">
              <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>This month</span>
            </div>
          </Card>

          <Card className="p-4 sm:p-6">
            <p className="text-xs sm:text-sm text-muted-foreground">Current Streak</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold">{streak}</p>
            <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground mt-2">
              <span>days</span>
            </div>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
          <Card className="p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Weekly Mood Distribution</h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={moodDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {moodDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Energy Levels This Week</h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={energyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="energy"
                  stroke="#34D399"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <Card className="p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Monthly Insights</h2>
          <div className="space-y-2">
            <p className="text-sm sm:text-base text-muted-foreground">
              <span className="font-medium">Most Common Reason:</span> {mostCommonReason}
            </p>
            <p className="text-sm sm:text-base text-muted-foreground">
              <span className="font-medium">Total Monthly Entries:</span> {monthEntries.length}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
