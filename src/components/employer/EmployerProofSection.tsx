import { Timer, PiggyBank, Star } from "lucide-react";

export default function EmployerProofSection() {
  return (
    <section className="py-12 bg-secondary/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="border rounded-lg p-6 bg-card">
            <div className="flex items-center gap-3 mb-2">
              <Timer className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Time-to-Hire</h3>
            </div>
            <p className="text-3xl font-bold">-70%</p>
            <p className="text-muted-foreground text-sm">Average reduction after 30 days</p>
          </div>
          <div className="border rounded-lg p-6 bg-card">
            <div className="flex items-center gap-3 mb-2">
              <PiggyBank className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Cost per Hire</h3>
            </div>
            <p className="text-3xl font-bold">-40%</p>
            <p className="text-muted-foreground text-sm">Through screening automation</p>
          </div>
          <div className="border rounded-lg p-6 bg-card">
            <div className="flex items-center gap-3 mb-2">
              <Star className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Quality of Hire</h3>
            </div>
            <p className="text-3xl font-bold">+25%</p>
            <p className="text-muted-foreground text-sm">Based on 90-day retention</p>
          </div>
        </div>
      </div>
    </section>
  );
}