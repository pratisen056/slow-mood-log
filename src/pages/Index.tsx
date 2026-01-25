import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import MoodSelector from "@/components/MoodSelector";
import EnergySelector from "@/components/EnergySelector";
import ReasonsInput from "@/components/ReasonsInput";
import JournalInput from "@/components/JournalInput";
import RecentEntries from "@/components/RecentEntries";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { format } from "date-fns";

type MoodType = 'great' | 'good' | 'ok' | 'bad' | 'awful';
type EnergyType = 'high' | 'med-high' | 'medium' | 'med-low' | 'low';

const Index = () => {
  const [mood, setMood] = useState<MoodType | undefined>();
  const [energy, setEnergy] = useState<EnergyType | undefined>();
  const [reasons, setReasons] = useState<string[]>([]);
  const [journal, setJournal] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const getCurrentDate = () => {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      month: 'long', 
      day: 'numeric'
    };
    return now.toLocaleDateString('en-US', options);
  };

  const handleSave = async () => {
    if (!mood || !energy) {
      toast.error("Please select both mood and energy level");
      return;
    }

    setLoading(true);
    try {
      const entryDate = format(new Date(), "yyyy-MM-dd");
      
      // Check if entry exists for today
      const { data: existingEntry } = await supabase
        .from("entries")
        .select("id")
        .eq("user_id", user?.id)
        .eq("entry_date", entryDate)
        .maybeSingle();

      let error;
      if (existingEntry) {
        // Update existing entry
        const result = await supabase
          .from("entries")
          .update({
            mood,
            energy,
            reasons,
            journal_text: journal || null,
          })
          .eq("id", existingEntry.id);
        error = result.error;
      } else {
        // Insert new entry
        const result = await supabase
          .from("entries")
          .insert({
            user_id: user?.id,
            entry_date: entryDate,
            mood,
            energy,
            reasons,
            journal_text: journal || null,
          });
        error = result.error;
      }

      if (error) throw error;

      toast.success("Entry saved successfully!");
      
      // Reset form
      setMood(undefined);
      setEnergy(undefined);
      setReasons([]);
      setJournal("");
    } catch (error) {
      console.error("Error saving entry:", error);
      toast.error("Failed to save entry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-lg text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 lg:py-12">
        <div className="mb-8 sm:mb-12 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 sm:mb-3 text-foreground">
            How are you today?
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground">
            {getCurrentDate()}
          </p>
        </div>

        <div className="space-y-4 sm:space-y-6">
          <MoodSelector selected={mood} onSelect={setMood} />
          
          <EnergySelector selected={energy} onSelect={setEnergy} />
          
          <ReasonsInput reasons={reasons} onReasonsChange={setReasons} />
          
          <div className="bg-reasons-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 transition-all duration-300">
            <JournalInput value={journal} onChange={setJournal} />
          </div>

          <Button
            onClick={handleSave}
            disabled={!mood || !energy || loading}
            className="w-full h-12 sm:h-14 text-base sm:text-lg font-semibold rounded-xl sm:rounded-2xl bg-brand hover:bg-brand/90 text-brand-foreground shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Saving..." : "Save Entry"}
          </Button>
        </div>

        <RecentEntries />
      </main>
    </div>
  );
};

export default Index;
