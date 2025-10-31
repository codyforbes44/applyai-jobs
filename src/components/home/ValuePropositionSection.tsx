import { Clock, FileCheck, MessageSquare } from "lucide-react";
import { Card } from "@/components/ui/card";

export const ValuePropositionSection = () => {
  const comparisons = [
    {
      problem: "Unsecure hiring with fake applicants",
      solution: "MFA verification + background checks",
      icon: FileCheck,
    },
    {
      problem: "Traditional hiring takes 6-8 weeks",
      solution: "Verified interviews in 48 hours",
      icon: Clock,
    },
    {
      problem: "Identity fraud & deepfakes",
      solution: "Anti-fraud technology built-in",
      icon: MessageSquare,
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-background to-accent/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            The Most{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              Secure Hiring Platform
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Multi-layer security ensures every candidate is verified, authenticated, and genuine. No fake applicants, no fraud.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {comparisons.map((item, index) => {
            const Icon = item.icon;
            return (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6 text-destructive" />
                  </div>
                  <p className="text-sm text-muted-foreground line-through mb-3">
                    {item.problem}
                  </p>
                  <div className="w-full h-px bg-gradient-to-r from-transparent via-primary to-transparent mb-3"></div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    {item.solution}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="mt-12 bg-success/5 rounded-xl p-8 border border-success/20">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex-1">
              <h3 className="text-2xl font-bold mb-2">7-Step Security Protocol</h3>
              <p className="text-muted-foreground">
                Every interview includes: Job verification → Contact collection → MFA code → 
                Compensation acknowledgment → Interview → ID verification → Background check → 
                Knowledge-based authentication. The most comprehensive security in hiring.
              </p>
            </div>
            <div className="flex gap-8 text-center">
              <div>
                <div className="text-4xl font-bold text-success">100%</div>
                <div className="text-sm text-muted-foreground">MFA Verified</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-success">0</div>
                <div className="text-sm text-muted-foreground">Fraud Cases</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
