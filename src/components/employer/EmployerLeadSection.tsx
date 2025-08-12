import { CheckCircle } from "lucide-react";
import { EmployerLeadForm } from "./EmployerLeadForm";

export default function EmployerLeadSection() {
  return (
    <section className="py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="text-3xl font-bold mb-4">See AI Apply in action</h2>
            <p className="text-muted-foreground mb-6">Share your hiring goals and we'll tailor a short demo. No commitment.</p>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success" /> 
                GDPR/CCPA compliant
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success" /> 
                SOC 2-aligned practices
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success" /> 
                No spam, unsubscribe anytime
              </li>
            </ul>
          </div>
          <div>
            <div className="sticky top-24">
              <div className="shadow-md">
                <EmployerLeadForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}