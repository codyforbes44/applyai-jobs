import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles } from "lucide-react";

export const FreeForJobSeekersBanner = () => {
  return (
    <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-secondary/10 border-primary/30 shadow-lg">
      <div className="p-8 text-center">
        <div className="flex justify-center mb-4">
          <Badge className="bg-gradient-to-r from-primary to-primary-hover text-white px-6 py-2 text-lg font-bold">
            <Sparkles className="h-5 w-5 mr-2" />
            Always Free for Job Seekers
          </Badge>
        </div>
        
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
          Job Seekers Apply & Interview <span className="text-primary">100% Free</span>
        </h2>
        
        <p className="text-lg text-muted-foreground mb-6 max-w-3xl mx-auto">
          Our pricing is for employers who want to post jobs and access our AI recruiting tools. 
          If you're looking for a job, everything is completely free—forever.
        </p>
        
        <div className="flex flex-wrap justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <Check className="h-5 w-5 text-green-600" />
            <span className="font-medium">No Credit Card Required</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-5 w-5 text-green-600" />
            <span className="font-medium">No Hidden Fees</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-5 w-5 text-green-600" />
            <span className="font-medium">Unlimited Applications</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-5 w-5 text-green-600" />
            <span className="font-medium">AI Interview Practice</span>
          </div>
        </div>
      </div>
    </Card>
  );
};
