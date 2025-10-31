import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";

export const InterviewLoadingState = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Card className="shadow-xl">
        <CardContent className="p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold mb-2">Loading Interview...</h2>
          <p className="text-muted-foreground">Preparing your personalized questions</p>
        </CardContent>
      </Card>
    </div>
  );
};

export const InterviewErrorState = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Card className="shadow-xl">
        <CardContent className="p-12 text-center">
          <h2 className="text-xl font-semibold mb-2">Interview Unavailable</h2>
          <p className="text-muted-foreground">Unable to load interview questions. Please contact support.</p>
          <Button className="mt-4" onClick={() => navigate('/jobs')}>
            Back to Jobs
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export const InterviewInvalidState = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Card className="shadow-xl">
        <CardContent className="p-12 text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Invalid Interview Link</h2>
          <p className="text-muted-foreground mb-4">
            This interview link is incomplete or expired. Please apply to a job to start a new interview.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => navigate(-1)}>
              Go Back
            </Button>
            <Button onClick={() => navigate('/jobs')}>
              Browse Jobs
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};