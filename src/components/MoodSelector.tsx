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
    <div className="bg-mood-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 transition-all duration-300 animate-fade-in">
      <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-foreground">Your Mood</h3>
      <div className="grid grid-cols-5 gap-2 sm:gap-3 lg:gap-4">
        {moods.map((mood) => (
          <button
            key={mood.value}
            onClick={() => onSelect(mood.value)}
            className={cn(
              "flex flex-col items-center gap-2 sm:gap-3 transition-all duration-300",
              "hover:scale-110 active:scale-95 touch-manipulation"
            )}
          >
            <div
              className={cn(
                "w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-full flex items-center justify-center text-2xl sm:text-3xl lg:text-4xl",
                "transition-all duration-300",
                selected === mood.value
                  ? "bg-brand shadow-lg ring-2 sm:ring-4 ring-brand/30 animate-pulse-glow"
                  : "bg-white dark:bg-card shadow-sm hover:shadow-md"
              )}
            >
              {mood.emoji}
            </div>
            <span className={cn(
              "text-xs sm:text-sm font-medium transition-colors",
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
