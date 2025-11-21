import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface EntryData {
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

const EntryModal = ({ open, onClose, entry }: EntryModalProps) => {
  if (!entry) return null;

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
      <DialogContent className="sm:max-w-[500px] bg-background">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">
            {formatDate(entry.date)}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Mood Section */}
          <div className="bg-mood-card rounded-2xl p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Mood</h3>
            <div className="flex items-center gap-3">
              <span className="text-5xl">{moodEmojis[entry.mood]}</span>
              <span className="text-2xl font-semibold text-foreground">
                {moodLabels[entry.mood]}
              </span>
            </div>
          </div>

          {/* Energy Section */}
          <div className="bg-energy-card rounded-2xl p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Energy Level</h3>
            <Badge className="text-lg px-4 py-2 bg-brand text-brand-foreground">
              {energyLabels[entry.energy]}
            </Badge>
          </div>

          {/* Reasons Section */}
          {entry.reasons.length > 0 && (
            <div className="bg-reasons-card rounded-2xl p-6">
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Reasons</h3>
              <div className="flex flex-wrap gap-2">
                {entry.reasons.map((reason, index) => (
                  <Badge 
                    key={index}
                    variant="secondary"
                    className="px-3 py-1"
                  >
                    {reason}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Journal Section */}
          {entry.journal && (
            <div className="bg-journal-card rounded-2xl p-6">
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Journal Entry</h3>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {entry.journal}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={onClose}
            >
              Close
            </Button>
            <Button 
              className="flex-1 bg-brand hover:bg-brand/90 text-brand-foreground"
              onClick={() => {
                // TODO: Implement edit functionality
                console.log('Edit entry');
              }}
            >
              Edit Entry
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EntryModal;
