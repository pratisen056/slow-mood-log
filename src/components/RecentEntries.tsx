import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import EntryModal from "@/components/EntryModal";
import { format } from "date-fns";

type MoodType = 'great' | 'good' | 'ok' | 'bad' | 'awful';
type EnergyType = 'high' | 'med-high' | 'medium' | 'med-low' | 'low';

interface Entry {
  id: string;
  entry_date: string;
  mood: MoodType;
  energy: EnergyType;
  reasons: string[] | null;
  journal_text: string | null;
}

const moodEmojis: Record<MoodType, string> = {
  great: '😊',
  good: '😃',
  ok: '😐',
  bad: '😟',
  awful: '😫',
};

const energyLabels: Record<EnergyType, string> = {
  high: 'High',
  'med-high': 'Med-High',
  medium: 'Medium',
  'med-low': 'Med-Low',
  low: 'Low',
};

const energyColors: Record<EnergyType, string> = {
  high: 'bg-green-100 text-green-800 border-green-200',
  'med-high': 'bg-lime-100 text-lime-800 border-lime-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'med-low': 'bg-orange-100 text-orange-800 border-orange-200',
  low: 'bg-red-100 text-red-800 border-red-200',
};

const RecentEntries = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchRecentEntries();
    }
  }, [user]);

  const fetchRecentEntries = async () => {
    const { data, error } = await supabase
      .from("entries")
      .select("*")
      .eq("user_id", user?.id)
      .order("entry_date", { ascending: false })
      .limit(5);

    if (error) {
      console.error("Error fetching recent entries:", error);
      return;
    }

    setEntries((data || []) as Entry[]);
  };

  const handleReadMore = (entry: Entry) => {
    setSelectedEntry(entry);
    setIsModalOpen(true);
  };

  if (entries.length === 0) {
    return null;
  }

  return (
    <>
      <div className="mt-12">
        <h2 className="text-3xl font-bold mb-6 text-foreground">Recent Journal Entries</h2>
        <div className="space-y-4">
          {entries.map((entry) => (
            <Card 
              key={entry.id} 
              className="hover:shadow-lg transition-all duration-300 cursor-pointer"
              onClick={() => handleReadMore(entry)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="text-4xl">{moodEmojis[entry.mood]}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <p className="text-lg font-semibold text-foreground">
                          {format(new Date(entry.entry_date), "MMMM d, yyyy")}
                        </p>
                        <Badge 
                          variant="outline" 
                          className={energyColors[entry.energy]}
                        >
                          {energyLabels[entry.energy]} Energy
                        </Badge>
                      </div>
                      {entry.journal_text && (
                        <p className="text-muted-foreground text-sm line-clamp-2">
                          {entry.journal_text.slice(0, 100)}
                          {entry.journal_text.length > 100 ? "..." : ""}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="hover:bg-brand/10"
                  >
                    Read more
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {selectedEntry && (
        <EntryModal
          open={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedEntry(null);
          }}
          entry={{
            id: selectedEntry.id,
            date: new Date(selectedEntry.entry_date),
            mood: selectedEntry.mood,
            energy: selectedEntry.energy,
            reasons: selectedEntry.reasons || [],
            journal: selectedEntry.journal_text || "",
          }}
          onEntryUpdated={() => {
            fetchRecentEntries();
            setIsModalOpen(false);
            setSelectedEntry(null);
          }}
        />
      )}
    </>
  );
};

export default RecentEntries;
