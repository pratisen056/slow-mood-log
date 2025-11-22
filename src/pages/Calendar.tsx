import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import EntryModal from "@/components/EntryModal";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";

type MoodType = 'great' | 'good' | 'ok' | 'bad' | 'awful';
type EnergyType = 'high' | 'med-high' | 'medium' | 'med-low' | 'low';

interface EntryData {
  id?: string;
  date: Date;
  mood: MoodType;
  energy: EnergyType;
  reasons: string[];
  journal: string;
}

const moodEmojis = {
  great: '😊',
  good: '😃',
  ok: '😐',
  bad: '😟',
  awful: '😫'
};

const energyColors = {
  high: 'bg-energy-high',
  'med-high': 'bg-energy-med-high',
  medium: 'bg-energy-medium',
  'med-low': 'bg-energy-med-low',
  low: 'bg-energy-low'
};

const Calendar = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedEntry, setSelectedEntry] = useState<EntryData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [entries, setEntries] = useState<EntryData[]>([]);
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

      const formattedEntries: EntryData[] = (data || []).map((entry) => ({
        id: entry.id,
        date: new Date(entry.entry_date),
        mood: entry.mood as MoodType,
        energy: entry.energy as EnergyType,
        reasons: entry.reasons,
        journal: entry.journal_text || "",
      }));

      setEntries(formattedEntries);
    } catch (error) {
      console.error("Error fetching entries:", error);
    } finally {
      setLoading(false);
    }
  };

  const getEntryForDate = (date: Date) => {
    return entries.find(
      entry => 
        entry.date.getDate() === date.getDate() &&
        entry.date.getMonth() === date.getMonth() &&
        entry.date.getFullYear() === date.getFullYear()
    );
  };

  const handleDateClick = (date: Date | undefined) => {
    if (!date) return;
    
    setSelectedDate(date);
    const entry = getEntryForDate(date);
    
    if (entry) {
      setSelectedEntry(entry);
      setIsModalOpen(true);
    }
  };

  const handleEntryUpdated = () => {
    fetchEntries();
    setIsModalOpen(false);
    setSelectedEntry(null);
  };

  const handlePreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-12">
          <p className="text-center">Loading...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-12">
          <p className="text-center">Loading calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h2 className="text-4xl font-bold mb-3 text-foreground text-center">
            Your Mood Calendar
          </h2>
          <p className="text-lg text-muted-foreground text-center">
            View and manage all your mood entries
          </p>
        </div>

        <div className="bg-card rounded-3xl p-8 shadow-lg">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePreviousMonth}
              className="hover:bg-accent"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            
            <h3 className="text-2xl font-semibold text-foreground">
              {formatMonthYear(currentMonth)}
            </h3>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNextMonth}
              className="hover:bg-accent"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          {/* Calendar */}
          <CalendarUI
            mode="single"
            selected={selectedDate}
            onSelect={handleDateClick}
            month={currentMonth}
            onMonthChange={setCurrentMonth}
            className="mx-auto"
            components={{
              DayContent: ({ date }) => {
                const entry = getEntryForDate(date);
                const isToday = date.toDateString() === new Date().toDateString();
                
                return (
                  <div className="relative w-full h-full flex flex-col items-center justify-center">
                    <span className={isToday ? 'font-bold' : ''}>
                      {date.getDate()}
                    </span>
                    {entry && (
                      <div className="absolute bottom-1 flex flex-col items-center gap-0.5">
                        <span className="text-xs">{moodEmojis[entry.mood]}</span>
                        <div className={`w-1.5 h-1.5 rounded-full ${energyColors[entry.energy]}`} />
                      </div>
                    )}
                  </div>
                );
              }
            }}
          />

          {/* Legend */}
          <div className="mt-8 pt-6 border-t border-border">
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Legend</h4>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-energy-high" />
                <span className="text-sm text-foreground">High Energy</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-energy-medium" />
                <span className="text-sm text-foreground">Medium Energy</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-energy-low" />
                <span className="text-sm text-foreground">Low Energy</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <EntryModal 
        open={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedEntry(null);
        }}
        entry={selectedEntry}
        onEntryUpdated={handleEntryUpdated}
      />
    </div>
  );
};

export default Calendar;
