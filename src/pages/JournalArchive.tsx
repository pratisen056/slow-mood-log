import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Calendar as CalendarIcon, Filter } from "lucide-react";
import EntryModal from "@/components/EntryModal";
import Header from "@/components/Header";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface Entry {
  id: string;
  entry_date: string;
  mood: string;
  energy: string;
  reasons: string[] | null;
  journal_text: string | null;
}

const ENTRIES_PER_PAGE = 10;

const MOOD_OPTIONS = ["Great", "Good", "OK", "Bad", "Awful"];
const ENERGY_OPTIONS = ["High", "Med-High", "Medium", "Med-Low", "Low"];

const JournalArchive = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<Entry[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMood, setSelectedMood] = useState<string>("all");
  const [selectedEnergy, setSelectedEnergy] = useState<string>("all");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEntry, setSelectedEntry] = useState<{
    id?: string;
    date: Date;
    mood: 'great' | 'good' | 'ok' | 'bad' | 'awful';
    energy: 'high' | 'med-high' | 'medium' | 'med-low' | 'low';
    reasons: string[];
    journal: string;
  } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchEntries();
    }
  }, [user]);

  useEffect(() => {
    applyFilters();
  }, [entries, searchQuery, selectedMood, selectedEnergy, dateRange]);

  const fetchEntries = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("entries")
      .select("*")
      .eq("user_id", user.id)
      .order("entry_date", { ascending: false });

    if (error) {
      console.error("Error fetching entries:", error);
      return;
    }

    setEntries(data || []);
  };

  const applyFilters = () => {
    let filtered = [...entries];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (entry) =>
          entry.journal_text?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entry.reasons?.some((reason) =>
            reason.toLowerCase().includes(searchQuery.toLowerCase())
          )
      );
    }

    // Mood filter
    if (selectedMood !== "all") {
      filtered = filtered.filter((entry) => entry.mood === selectedMood);
    }

    // Energy filter
    if (selectedEnergy !== "all") {
      filtered = filtered.filter((entry) => entry.energy === selectedEnergy);
    }

    // Date range filter
    if (dateRange.from) {
      filtered = filtered.filter((entry) => {
        const entryDate = new Date(entry.entry_date);
        entryDate.setHours(0, 0, 0, 0);
        
        const fromDate = new Date(dateRange.from!);
        fromDate.setHours(0, 0, 0, 0);
        
        const toDate = dateRange.to ? new Date(dateRange.to) : new Date();
        toDate.setHours(23, 59, 59, 999);
        
        return entryDate >= fromDate && entryDate <= toDate;
      });
    }

    setFilteredEntries(filtered);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedMood("all");
    setSelectedEnergy("all");
    setDateRange({});
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(filteredEntries.length / ENTRIES_PER_PAGE);
  const startIndex = (currentPage - 1) * ENTRIES_PER_PAGE;
  const paginatedEntries = filteredEntries.slice(
    startIndex,
    startIndex + ENTRIES_PER_PAGE
  );

  const getMoodEmoji = (mood: string) => {
    const emojiMap: { [key: string]: string } = {
      Great: "😄",
      Good: "🙂",
      OK: "😐",
      Bad: "😟",
      Awful: "😢",
    };
    return emojiMap[mood] || "😐";
  };

  const getEnergyColor = (energy: string) => {
    const colorMap: { [key: string]: string } = {
      High: "bg-green-500",
      "Med-High": "bg-lime-500",
      Medium: "bg-yellow-500",
      "Med-Low": "bg-orange-500",
      Low: "bg-red-500",
    };
    return colorMap[energy] || "bg-gray-500";
  };

  const handleEntryClick = (entry: Entry) => {
    const entryData = {
      id: entry.id,
      date: new Date(entry.entry_date),
      mood: entry.mood.toLowerCase() as 'great' | 'good' | 'ok' | 'bad' | 'awful',
      energy: entry.energy.toLowerCase() as 'high' | 'med-high' | 'medium' | 'med-low' | 'low',
      reasons: entry.reasons || [],
      journal: entry.journal_text || '',
    };
    setSelectedEntry(entryData);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedEntry(null);
  };

  const handleEntryUpdate = () => {
    fetchEntries();
  };

  if (loading) {
    return <div className="min-h-screen bg-background">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-3xl md:text-4xl font-bold mb-8 text-foreground">Journal Archive</h1>

        {/* Filters Section */}
        <Card className="p-4 md:p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold text-foreground">Filters</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search journal or reasons..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Mood Filter */}
            <Select value={selectedMood} onValueChange={setSelectedMood}>
              <SelectTrigger>
                <SelectValue placeholder="All Moods" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Moods</SelectItem>
                {MOOD_OPTIONS.map((mood) => (
                  <SelectItem key={mood} value={mood}>
                    {getMoodEmoji(mood)} {mood}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Energy Filter */}
            <Select value={selectedEnergy} onValueChange={setSelectedEnergy}>
              <SelectTrigger>
                <SelectValue placeholder="All Energy Levels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Energy Levels</SelectItem>
                {ENERGY_OPTIONS.map((energy) => (
                  <SelectItem key={energy} value={energy}>
                    {energy}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Date Range */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="justify-start text-left font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "MMM dd, yyyy")} -{" "}
                        {format(dateRange.to, "MMM dd, yyyy")}
                      </>
                    ) : (
                      format(dateRange.from, "MMM dd, yyyy")
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  selected={dateRange as any}
                  onSelect={(range) => setDateRange(range || { from: undefined, to: undefined })}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Clear Filters */}
          {(searchQuery || selectedMood !== "all" || selectedEnergy !== "all" || dateRange.from) && (
            <div className="mt-4">
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear All Filters
              </Button>
            </div>
          )}
        </Card>

        {/* Results Count */}
        <div className="mb-4 text-sm text-muted-foreground">
          Showing {paginatedEntries.length} of {filteredEntries.length} entries
        </div>

        {/* Entries List */}
        <div className="space-y-4 mb-8">
          {paginatedEntries.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No entries found matching your filters.</p>
            </Card>
          ) : (
            paginatedEntries.map((entry) => (
              <Card
                key={entry.id}
                className="p-4 md:p-6 cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => handleEntryClick(entry)}
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <span className="text-2xl">{getMoodEmoji(entry.mood)}</span>
                      <Badge variant="outline">{entry.mood}</Badge>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getEnergyColor(entry.energy)}`} />
                        <span className="text-sm text-muted-foreground">{entry.energy}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {format(new Date(entry.entry_date), "MMMM dd, yyyy")}
                      </span>
                    </div>

                    {entry.reasons && entry.reasons.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {entry.reasons.map((reason, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {reason}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {entry.journal_text && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {entry.journal_text}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={currentPage === page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                } else if (page === currentPage - 2 || page === currentPage + 2) {
                  return (
                    <PaginationItem key={page}>
                      <span className="px-4">...</span>
                    </PaginationItem>
                  );
                }
                return null;
              })}

              <PaginationItem>
                <PaginationNext
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  className={
                    currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </main>

      <EntryModal
        entry={selectedEntry}
        open={isModalOpen}
        onClose={handleModalClose}
        onEntryUpdated={handleEntryUpdate}
      />
    </div>
  );
};

export default JournalArchive;
