import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trash2, Edit2, X } from "lucide-react";
import { format } from "date-fns";
import MoodSelector from "./MoodSelector";
import EnergySelector from "./EnergySelector";
import ReasonsInput from "./ReasonsInput";
import JournalInput from "./JournalInput";

interface EntryData {
  id?: string;
  date: Date;
  mood: 'great' | 'good' | 'ok' | 'bad' | 'awful';
  energy: 'high' | 'med-high' | 'medium' | 'med-low' | 'low';
  reasons: string[];
  journal: string;
}

interface EntryModalProps {
  open: boolean;
  onClose: () => void;
  entry: EntryData | null;
  onEntryUpdated?: () => void;
  selectedDate?: Date;
}

const moodEmojis = {
  great: '😊',
  good: '😃',
  ok: '😐',
  bad: '😟',
  awful: '😫'
};

const moodLabels = {
  great: 'Great',
  good: 'Good',
  ok: 'OK',
  bad: 'Bad',
  awful: 'Awful'
};

const energyLabels = {
  high: 'High Energy',
  'med-high': 'Med-High Energy',
  medium: 'Medium Energy',
  'med-low': 'Med-Low Energy',
  low: 'Low Energy'
};

const EntryModal = ({ open, onClose, entry, onEntryUpdated, selectedDate }: EntryModalProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedMood, setEditedMood] = useState<EntryData['mood'] | null>(null);
  const [editedEnergy, setEditedEnergy] = useState<EntryData['energy'] | null>(null);
  const [editedReasons, setEditedReasons] = useState<string[]>([]);
  const [editedJournal, setEditedJournal] = useState("");
  const [loading, setLoading] = useState(false);

  // If no entry exists, we're in create mode
  const isCreateMode = !entry;
  const displayDate = entry?.date || selectedDate || new Date();

  const handleEdit = () => {
    setEditedMood(entry.mood);
    setEditedEnergy(entry.energy);
    setEditedReasons(entry.reasons);
    setEditedJournal(entry.journal);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedMood(null);
    setEditedEnergy(null);
    setEditedReasons([]);
    setEditedJournal("");
  };

  const handleSaveEdit = async () => {
    if (!editedMood || !editedEnergy) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      if (isCreateMode) {
        // Create new entry
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const { error } = await supabase
          .from("entries")
          .insert({
            user_id: user.id,
            entry_date: format(displayDate, 'yyyy-MM-dd'),
            mood: editedMood,
            energy: editedEnergy,
            reasons: editedReasons,
            journal_text: editedJournal || null,
          });

        if (error) throw error;
        toast.success("Entry created successfully!");
      } else {
        // Update existing entry
        const { error } = await supabase
          .from("entries")
          .update({
            mood: editedMood,
            energy: editedEnergy,
            reasons: editedReasons,
            journal_text: editedJournal || null,
          })
          .eq("id", entry!.id);

        if (error) throw error;
        toast.success("Entry updated successfully!");
      }

      setIsEditing(false);
      onEntryUpdated?.();
      onClose();
    } catch (error) {
      console.error("Error saving entry:", error);
      toast.error("Failed to save entry");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!entry.id) return;

    if (!confirm("Are you sure you want to delete this entry?")) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("entries")
        .delete()
        .eq("id", entry.id);

      if (error) throw error;

      toast.success("Entry deleted successfully!");
      onEntryUpdated?.();
      onClose();
    } catch (error) {
      console.error("Error deleting entry:", error);
      toast.error("Failed to delete entry");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    };
    return date.toLocaleDateString('en-US', options);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-w-[95vw] max-h-[90vh] overflow-y-auto bg-background">
        <DialogHeader>
          <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground">
            {isCreateMode ? `New Entry - ${formatDate(displayDate)}` : formatDate(displayDate)}
          </DialogTitle>
        </DialogHeader>
        
        {isEditing || isCreateMode ? (
          <div className="space-y-4 sm:space-y-6 py-4">
            {/* Edit Mode */}
            <MoodSelector
              selected={editedMood || undefined}
              onSelect={setEditedMood}
            />

            <EnergySelector
              selected={editedEnergy || undefined}
              onSelect={setEditedEnergy}
            />

            <ReasonsInput
              reasons={editedReasons}
              onReasonsChange={setEditedReasons}
            />

            <div className="bg-journal-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8">
              <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-foreground">How was your day?</h3>
              <JournalInput
                value={editedJournal}
                onChange={setEditedJournal}
              />
            </div>

            {/* Edit/Create Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              {!isCreateMode && (
                <Button 
                  variant="outline" 
                  className="flex-1 min-h-[44px]"
                  onClick={handleCancelEdit}
                  disabled={loading}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              )}
              <Button 
                className="flex-1 bg-brand hover:bg-brand/90 text-brand-foreground min-h-[44px]"
                onClick={handleSaveEdit}
                disabled={loading || !editedMood || !editedEnergy}
              >
                {loading ? "Saving..." : isCreateMode ? "Create Entry" : "Save Changes"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-6 py-4">
            {/* View Mode */}
            <div className="bg-mood-card rounded-2xl p-4 sm:p-6">
              <h3 className="text-xs sm:text-sm font-medium text-muted-foreground mb-3">Mood</h3>
              <div className="flex items-center gap-3">
                <span className="text-4xl sm:text-5xl">{moodEmojis[entry.mood]}</span>
                <span className="text-xl sm:text-2xl font-semibold text-foreground">
                  {moodLabels[entry.mood]}
                </span>
              </div>
            </div>

            <div className="bg-energy-card rounded-2xl p-4 sm:p-6">
              <h3 className="text-xs sm:text-sm font-medium text-muted-foreground mb-3">Energy Level</h3>
              <Badge className="text-base sm:text-lg px-3 sm:px-4 py-1.5 sm:py-2 bg-brand text-brand-foreground">
                {energyLabels[entry.energy]}
              </Badge>
            </div>

            {entry.reasons.length > 0 && (
              <div className="bg-reasons-card rounded-2xl p-4 sm:p-6">
                <h3 className="text-xs sm:text-sm font-medium text-muted-foreground mb-3">Reasons</h3>
                <div className="flex flex-wrap gap-2">
                  {entry.reasons.map((reason, index) => (
                    <Badge 
                      key={index}
                      variant="secondary"
                      className="px-3 py-1.5 text-sm"
                    >
                      {reason}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {entry.journal && (
              <div className="bg-journal-card rounded-2xl p-4 sm:p-6">
                <h3 className="text-xs sm:text-sm font-medium text-muted-foreground mb-3">Journal Entry</h3>
                <p className="text-foreground text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                  {entry.journal}
                </p>
              </div>
            )}

            {/* View Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button 
                variant="outline" 
                className="flex-1 min-h-[44px] order-3 sm:order-1"
                onClick={onClose}
              >
                Close
              </Button>
              <Button 
                variant="outline"
                onClick={handleDelete}
                disabled={loading}
                className="text-destructive hover:text-destructive min-h-[44px] order-2"
              >
                <Trash2 className="w-4 h-4 mr-2 sm:mr-0" />
                <span className="sm:hidden">Delete Entry</span>
              </Button>
              <Button 
                className="flex-1 bg-brand hover:bg-brand/90 text-brand-foreground min-h-[44px] order-1 sm:order-3"
                onClick={handleEdit}
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Edit Entry
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EntryModal;
