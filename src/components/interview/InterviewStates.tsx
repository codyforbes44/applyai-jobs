import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { ResponsiveContainer } from "@/components/ui/responsive";
import { Skeleton } from "@/components/ui/skeleton";

export const InterviewLoadingState = () => {
  return (
    <ResponsiveContainer maxWidth="lg" padding="md" className="py-6 sm:py-8">
      <Card className="shadow-xl">
        <CardContent className="p-8 sm:p-12">
          <div className="space-y-6">
            <Skeleton className="h-8 w-1/2 mx-auto" />
            <Skeleton className="h-4 w-2/3 mx-auto" />
            <div className="space-y-4 pt-4">
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-24 w-full rounded-lg" />
            </div>
          </div>
        </CardContent>
      </Card>
    </ResponsiveContainer>
  );
};

export const InterviewErrorState = () => {
  const navigate = useNavigate();

  return (
    <ResponsiveContainer maxWidth="lg" padding="md" className="py-6 sm:py-8">
      <Card className="shadow-xl">
        <CardContent className="p-8 sm:p-12 text-center">
          <h2 className="text-xl font-semibold mb-2">Interview Unavailable</h2>
          <p className="text-muted-foreground">Unable to load interview questions. Please contact support.</p>
          <Button className="mt-4 min-h-[44px]" onClick={() => navigate('/jobs')}>
            Back to Jobs
          </Button>
        </CardContent>
      </Card>
    </ResponsiveContainer>
  );
};

export const InterviewInvalidState = () => {
  const navigate = useNavigate();

  return (
    <ResponsiveContainer maxWidth="lg" padding="md" className="py-6 sm:py-8">
      <Card className="shadow-xl">
        <CardContent className="p-8 sm:p-12 text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Invalid Interview Link</h2>
          <p className="text-muted-foreground mb-4">
            This interview link is incomplete or expired. Please apply to a job to start a new interview.
          </p>
          <div className="flex gap-3 justify-center flex-col sm:flex-row">
            <Button variant="outline" onClick={() => navigate(-1)} className="min-h-[44px]">
              Go Back
            </Button>
            <Button onClick={() => navigate('/jobs')} className="min-h-[44px]">
              Browse Jobs
            </Button>
          </div>
        </CardContent>
      </Card>
    </ResponsiveContainer>
  );
};
