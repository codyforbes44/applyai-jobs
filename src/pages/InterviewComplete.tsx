import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

const InterviewComplete = () => {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="text-center shadow-xl">
          <CardHeader>
            <CheckCircle className="h-16 w-16 text-success mx-auto mb-4" />
            <CardTitle className="text-2xl">Interview Complete!</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Thank you for completing the AI interview. You'll receive results within 48 hours.</p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default InterviewComplete;