import { useState } from "react";
import Header from "@/components/Header";
import MoodSelector from "@/components/MoodSelector";
import EnergySelector from "@/components/EnergySelector";
import ReasonsInput from "@/components/ReasonsInput";
import JournalInput from "@/components/JournalInput";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type MoodType = 'great' | 'good' | 'ok' | 'bad' | 'awful';
type EnergyType = 'high' | 'med-high' | 'medium' | 'med-low' | 'low';

const Index = () => {
  const [mood, setMood] = useState<MoodType | undefined>();
  const [energy, setEnergy] = useState<EnergyType | undefined>();
  const [reasons, setReasons] = useState<string[]>([]);
  const [journal, setJournal] = useState("");

  const getCurrentDate = () => {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      month: 'long', 
      day: 'numeric'
    };
    return now.toLocaleDateString('en-US', options);
  };

  const handleSave = () => {
    if (!mood || !energy) {
      toast.error("Please select both mood and energy level");
      return;
    }

    // TODO: Save to database
    console.log({ mood, energy, reasons, journal });
    toast.success("Entry saved successfully!");
    
    // Reset form
    setMood(undefined);
    setEnergy(undefined);
    setReasons([]);
    setJournal("");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-bold mb-3 text-foreground">
            How are you today?
          </h2>
          <p className="text-lg text-muted-foreground">
            {getCurrentDate()}
          </p>
        </div>

        <div className="space-y-6">
          <MoodSelector selected={mood} onSelect={setMood} />
          
          <EnergySelector selected={energy} onSelect={setEnergy} />
          
          <ReasonsInput reasons={reasons} onReasonsChange={setReasons} />
          
          <div className="bg-reasons-card rounded-3xl p-8 transition-all duration-300">
            <JournalInput value={journal} onChange={setJournal} />
          </div>

          <Button
            onClick={handleSave}
            disabled={!mood || !energy}
            className="w-full h-14 text-lg font-semibold rounded-2xl bg-brand hover:bg-brand/90 text-brand-foreground shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Entry
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Index;
