import { CheckCircle } from "lucide-react";
import { EmployerLeadForm } from "./EmployerLeadForm";
import { ResponsiveContainer, ResponsiveGrid } from "@/components/ui/responsive";

export default function EmployerLeadSection() {
  return (
    <section className="py-12 sm:py-16">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <ResponsiveGrid cols={{ mobile: 1, desktop: 2 }} gap="lg" className="items-start">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">See Apply AI in action</h2>
            <p className="text-muted-foreground mb-6">Share your hiring goals and we'll tailor a short demo. No commitment.</p>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success flex-shrink-0" /> 
                GDPR/CCPA compliant
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success flex-shrink-0" /> 
                SOC 2-aligned practices
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success flex-shrink-0" /> 
                No spam, unsubscribe anytime
              </li>
            </ul>
          </div>
          <div>
            <div className="lg:sticky lg:top-24">
              <div className="shadow-md">
                <EmployerLeadForm />
              </div>
            </div>
          </div>
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
}
