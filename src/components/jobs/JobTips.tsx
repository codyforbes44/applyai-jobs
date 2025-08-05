import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Bookmark, Clock } from "lucide-react";

export const JobTips = () => {
  return (
    <Card className="border-0 bg-accent/50">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">Quick Tips</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-sm space-y-2">
          <div className="flex items-start gap-2">
            <Star className="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />
            <span>Use specific keywords from job descriptions to improve your fit score</span>
          </div>
          <div className="flex items-start gap-2">
            <Bookmark className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
            <span>Bookmark interesting jobs to apply later</span>
          </div>
          <div className="flex items-start gap-2">
            <Clock className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
            <span>Most interviews take 20-30 minutes</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};