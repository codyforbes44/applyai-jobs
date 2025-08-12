import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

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