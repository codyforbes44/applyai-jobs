import { Timer, PiggyBank, Star } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid } from "@/components/ui/responsive";

export default function EmployerProofSection() {
  return (
    <section className="py-10 sm:py-12 bg-secondary/5">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <ResponsiveGrid cols={{ mobile: 1, tabletLandscape: 3 }} gap="md">
          <div className="border rounded-lg p-4 sm:p-6 bg-card">
            <div className="flex items-center gap-3 mb-2">
              <Timer className="h-5 w-5 text-primary flex-shrink-0" />
              <h3 className="font-semibold">Time-to-Hire</h3>
            </div>
            <p className="text-2xl sm:text-3xl font-bold">-70%</p>
            <p className="text-muted-foreground text-sm">Average reduction after 30 days</p>
          </div>
          <div className="border rounded-lg p-4 sm:p-6 bg-card">
            <div className="flex items-center gap-3 mb-2">
              <PiggyBank className="h-5 w-5 text-primary flex-shrink-0" />
              <h3 className="font-semibold">Cost per Hire</h3>
            </div>
            <p className="text-2xl sm:text-3xl font-bold">-40%</p>
            <p className="text-muted-foreground text-sm">Through screening automation</p>
          </div>
          <div className="border rounded-lg p-4 sm:p-6 bg-card">
            <div className="flex items-center gap-3 mb-2">
              <Star className="h-5 w-5 text-primary flex-shrink-0" />
              <h3 className="font-semibold">Quality of Hire</h3>
            </div>
            <p className="text-2xl sm:text-3xl font-bold">+25%</p>
            <p className="text-muted-foreground text-sm">Based on 90-day retention</p>
          </div>
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
}
