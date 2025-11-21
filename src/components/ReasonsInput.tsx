import { useState } from "react";
import { Input } from "./ui/input";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReasonsInputProps {
  reasons: string[];
  onReasonsChange: (reasons: string[]) => void;
}

const ReasonsInput = ({ reasons, onReasonsChange }: ReasonsInputProps) => {
  const [inputValue, setInputValue] = useState("");

  const addReason = () => {
    if (inputValue.trim() && !reasons.includes(inputValue.trim())) {
      onReasonsChange([...reasons, inputValue.trim()]);
      setInputValue("");
    }
  };

  const removeReason = (reasonToRemove: string) => {
    onReasonsChange(reasons.filter((r) => r !== reasonToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addReason();
    }
  };

  return (
    <div className="bg-reasons-card rounded-3xl p-8 transition-all duration-300">
      <h3 className="text-2xl font-bold mb-6 text-foreground">What's contributing?</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-2">
            Reasons
          </label>
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            onBlur={addReason}
            placeholder="Select or add reasons..."
            className="bg-white border-none shadow-sm focus:shadow-md transition-shadow"
          />
        </div>

        {reasons.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {reasons.map((reason) => (
              <div
                key={reason}
                className={cn(
                  "inline-flex items-center gap-2 px-3 py-1.5",
                  "bg-white rounded-full shadow-sm",
                  "text-sm font-medium text-foreground"
                )}
              >
                <span>{reason}</span>
                <button
                  onClick={() => removeReason(reason)}
                  className="hover:text-brand transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReasonsInput;
