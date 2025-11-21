import { cn } from "@/lib/utils";

type MoodType = 'great' | 'good' | 'ok' | 'bad' | 'awful';

interface MoodOption {
  value: MoodType;
  emoji: string;
  label: string;
}

const moods: MoodOption[] = [
  { value: 'great', emoji: '😊', label: 'Great' },
  { value: 'good', emoji: '😃', label: 'Good' },
  { value: 'ok', emoji: '😐', label: 'OK' },
  { value: 'bad', emoji: '😟', label: 'Bad' },
  { value: 'awful', emoji: '😫', label: 'Awful' },
];

interface MoodSelectorProps {
  selected?: MoodType;
  onSelect: (mood: MoodType) => void;
}

const MoodSelector = ({ selected, onSelect }: MoodSelectorProps) => {
  return (
    <div className="bg-mood-card rounded-3xl p-8 transition-all duration-300">
      <h3 className="text-2xl font-bold mb-6 text-foreground">Your Mood</h3>
      <div className="flex justify-between gap-4">
        {moods.map((mood) => (
          <button
            key={mood.value}
            onClick={() => onSelect(mood.value)}
            className={cn(
              "flex flex-col items-center gap-3 transition-all duration-300",
              "hover:scale-105"
            )}
          >
            <div
              className={cn(
                "w-20 h-20 rounded-full flex items-center justify-center text-4xl",
                "transition-all duration-300",
                selected === mood.value
                  ? "bg-brand shadow-lg ring-4 ring-brand/30"
                  : "bg-white shadow-sm hover:shadow-md"
              )}
            >
              {mood.emoji}
            </div>
            <span className={cn(
              "text-sm font-medium transition-colors",
              selected === mood.value ? "text-brand" : "text-foreground/70"
            )}>
              {mood.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MoodSelector;
