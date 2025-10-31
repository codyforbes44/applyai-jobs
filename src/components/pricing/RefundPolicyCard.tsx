import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Mail } from "lucide-react";

export const RefundPolicyCard = () => {
  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl">Cancellation & Refund Policy</CardTitle>
          <Badge variant="secondary" className="bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400">
            No Questions Asked
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-foreground">Cancel Anytime</p>
            <p className="text-sm text-muted-foreground">
              Cancel your subscription at any time with no penalties or cancellation fees.
            </p>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-foreground">Access Until End of Period</p>
            <p className="text-sm text-muted-foreground">
              You'll continue to have full access to all features until the end of your current billing cycle.
            </p>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-foreground">30-Day Money-Back Guarantee</p>
            <p className="text-sm text-muted-foreground">
              Annual plans come with a 30-day money-back guarantee. Not satisfied? Get a full refund within 30 days.
            </p>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-foreground">Your Data Stays Safe</p>
            <p className="text-sm text-muted-foreground">
              After cancellation, your data is retained for 90 days in case you want to reactivate. 
              You can request immediate deletion anytime.
            </p>
          </div>
        </div>
        
        <div className="pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <Mail className="h-4 w-4" />
            To cancel or request a refund, contact{" "}
            <a href="mailto:support@aiapply.dev" className="text-primary hover:underline font-medium">
              support@aiapply.dev
            </a>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
