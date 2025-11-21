import { Textarea } from "./ui/textarea";

interface JournalInputProps {
  value: string;
  onChange: (value: string) => void;
}

const JournalInput = ({ value, onChange }: JournalInputProps) => {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-foreground/70 mb-2">
          Journal
        </label>
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="What's one thing that made you smile today?"
          className="bg-white border-none shadow-sm focus:shadow-md transition-shadow min-h-[120px] resize-none"
        />
      </div>
    </div>
  );
};

export default JournalInput;
