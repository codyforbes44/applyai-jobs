import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const InterviewTips = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Interview Tips</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <p>• Speak clearly and at a moderate pace</p>
        <p>• Look directly at the camera when speaking</p>
        <p>• Take your time to think before answering</p>
        <p>• Use specific examples from your experience</p>
        <p>• Be honest and authentic in your responses</p>
      </CardContent>
    </Card>
  );
};