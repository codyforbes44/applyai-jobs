import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export const MigrationCTA = () => {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto max-w-4xl">
        <Card className="border-primary/50 bg-gradient-to-br from-primary/5 to-background">
          <CardContent className="p-8 md:p-12">
            <div className="text-center space-y-6">
              <div className="inline-block px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                <span className="text-sm font-medium text-primary">Limited Time Offer</span>
              </div>
              
              <h2 className="text-3xl md:text-4xl font-bold">
                Switch from Your Current ATS
                <br />
                <span className="text-primary">We'll Handle the Migration</span>
              </h2>
              
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Make the switch to Apply AI risk-free with our comprehensive migration support
              </p>

              <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-background">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Free Data Migration</p>
                    <p className="text-sm text-muted-foreground">From all major ATS platforms</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-lg bg-background">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">30-Day Overlap Period</p>
                    <p className="text-sm text-muted-foreground">Run both systems in parallel</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-lg bg-background">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Dedicated Specialist</p>
                    <p className="text-sm text-muted-foreground">Personal migration manager</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-lg bg-background">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">No Setup Fees</p>
                    <p className="text-sm text-muted-foreground">For annual contracts</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Button size="lg" asChild>
                  <Link to="/employer-partnership">
                    Schedule Migration Call
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/pricing">View Pricing</Link>
                </Button>
              </div>

              <p className="text-sm text-muted-foreground">
                Join 500+ companies that have switched to Apply AI for better security and lower costs
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};
