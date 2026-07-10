import CsvImporter from "@/components/csv-importer";
import { Database } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col font-[family-name:var(--font-geist-sans)]">
      <header className="border-b bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
              <Database className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold">GrowEasy CSV Importer</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>
      
      <div className="flex-1 flex flex-col">
        <CsvImporter />
      </div>
    </main>
  );
}
