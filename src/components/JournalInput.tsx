import { Textarea } from "./ui/textarea";

interface JournalInputProps {
  value: string;
  onChange: (value: string) => void;
}

const JournalInput = ({ value, onChange }: JournalInputProps) => {
  return (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <label className="block text-sm sm:text-base font-medium text-foreground/70 mb-2">
          Journal
        </label>
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="What's one thing that made you smile today?"
          className="bg-white border-none shadow-sm focus:shadow-md transition-shadow min-h-[100px] sm:min-h-[120px] resize-none text-sm sm:text-base"
        />
      </div>
    </div>
  );
};

export default JournalInput;
