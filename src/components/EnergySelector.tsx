import { cn } from "@/lib/utils";

type EnergyType = 'high' | 'med-high' | 'medium' | 'med-low' | 'low';

interface EnergyOption {
  value: EnergyType;
  label: string;
}

const energyLevels: EnergyOption[] = [
  { value: 'high', label: 'High' },
  { value: 'med-high', label: 'Med-High' },
  { value: 'medium', label: 'Medium' },
  { value: 'med-low', label: 'Med-Low' },
  { value: 'low', label: 'Low' },
];

interface EnergySelectorProps {
  selected?: EnergyType;
  onSelect: (energy: EnergyType) => void;
}

const EnergySelector = ({ selected, onSelect }: EnergySelectorProps) => {
  return (
    <div className="bg-energy-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 transition-all duration-300 animate-fade-in">
      <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-foreground">Your Energy</h3>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3">
        {energyLevels.map((energy) => (
          <button
            key={energy.value}
            onClick={() => onSelect(energy.value)}
            className={cn(
              "px-4 sm:px-5 lg:px-6 py-2.5 sm:py-3 rounded-full font-medium transition-all duration-300 text-sm sm:text-base",
              "hover:scale-105 active:scale-95 touch-manipulation min-h-[44px]",
              selected === energy.value
                ? "bg-brand text-brand-foreground shadow-lg"
                : "bg-white dark:bg-card text-foreground/70 shadow-sm hover:shadow-md"
            )}
          >
            {energy.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default EnergySelector;
