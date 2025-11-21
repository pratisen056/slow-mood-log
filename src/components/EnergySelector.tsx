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
    <div className="bg-energy-card rounded-3xl p-8 transition-all duration-300">
      <h3 className="text-2xl font-bold mb-6 text-foreground">Your Energy</h3>
      <div className="flex justify-between gap-3">
        {energyLevels.map((energy) => (
          <button
            key={energy.value}
            onClick={() => onSelect(energy.value)}
            className={cn(
              "px-6 py-3 rounded-full font-medium transition-all duration-300",
              "hover:scale-105",
              selected === energy.value
                ? "bg-brand text-brand-foreground shadow-lg"
                : "bg-white text-foreground/70 shadow-sm hover:shadow-md"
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
