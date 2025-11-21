import Header from "@/components/Header";

const Calendar = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center">
          <h2 className="text-4xl font-bold mb-3 text-foreground">
            Calendar View
          </h2>
          <p className="text-lg text-muted-foreground">
            Coming soon - View all your entries in a calendar format
          </p>
        </div>
      </main>
    </div>
  );
};

export default Calendar;
