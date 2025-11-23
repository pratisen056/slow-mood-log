import { useState } from "react";
import { X, Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

interface ReasonsInputProps {
  reasons: string[];
  onReasonsChange: (reasons: string[]) => void;
}

const PREDEFINED_REASONS = [
  "Work stress",
  "Good sleep",
  "Exercise",
  "Social time",
  "Family time",
  "Poor sleep",
  "Health issues",
  "Relationship issues",
  "Achievement",
  "Financial stress",
  "Weather",
  "Diet",
  "Meditation",
  "Deadline pressure",
  "Vacation",
];

const ReasonsInput = ({ reasons, onReasonsChange }: ReasonsInputProps) => {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const addReason = (reason: string) => {
    if (reason.trim() && !reasons.includes(reason.trim())) {
      onReasonsChange([...reasons, reason.trim()]);
      setSearchValue("");
      setOpen(false);
    }
  };

  const removeReason = (reasonToRemove: string) => {
    onReasonsChange(reasons.filter((r) => r !== reasonToRemove));
  };

  const filteredReasons = PREDEFINED_REASONS.filter(
    (reason) =>
      !reasons.includes(reason) &&
      reason.toLowerCase().includes(searchValue.toLowerCase())
  );

  const showAddCustom =
    searchValue.trim() &&
    !reasons.includes(searchValue.trim()) &&
    !PREDEFINED_REASONS.some((r) => r.toLowerCase() === searchValue.toLowerCase());

  return (
    <div className="bg-reasons-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 transition-all duration-300">
      <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-foreground">What's contributing?</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-2">
            Reasons
          </label>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full justify-between bg-white border-none shadow-sm hover:shadow-md transition-shadow h-11 sm:h-10"
              >
                <span className="text-muted-foreground">Select or add reasons...</span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0" align="start">
              <Command>
                <CommandInput
                  placeholder="Search or type custom reason..."
                  value={searchValue}
                  onValueChange={setSearchValue}
                />
                <CommandList>
                  <CommandEmpty>
                    {showAddCustom ? (
                      <div className="py-6 text-center text-sm">
                        <Button
                          variant="ghost"
                          className="w-full"
                          onClick={() => addReason(searchValue)}
                        >
                          Add "{searchValue}"
                        </Button>
                      </div>
                    ) : (
                      <div className="py-6 text-center text-sm">No reasons found.</div>
                    )}
                  </CommandEmpty>
                  <CommandGroup>
                    {filteredReasons.map((reason) => (
                      <CommandItem
                        key={reason}
                        value={reason}
                        onSelect={() => addReason(reason)}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            reasons.includes(reason) ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {reason}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        {reasons.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {reasons.map((reason) => (
              <div
                key={reason}
                className={cn(
                  "inline-flex items-center gap-2 px-3 py-2 sm:py-1.5",
                  "bg-white rounded-full shadow-sm",
                  "text-sm font-medium text-foreground min-h-[44px] sm:min-h-0"
                )}
              >
                <span>{reason}</span>
                <button
                  onClick={() => removeReason(reason)}
                  className="hover:text-brand transition-colors p-1 -mr-1"
                  aria-label="Remove reason"
                >
                  <X className="w-4 h-4 sm:w-3 sm:h-3" />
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
