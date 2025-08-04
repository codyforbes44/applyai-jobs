
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code } from "lucide-react";

interface WebhookPayloadPreviewProps {
  triggerEvent: string;
}

export function WebhookPayloadPreview({ triggerEvent }: WebhookPayloadPreviewProps) {
  const getPayloadExample = (event: string) => {
    switch (event) {
      case 'interview_completed':
        return {
          event: 'interview_completed',
          timestamp: '2024-01-15T10:30:00Z',
          test: false,
          data: {
            application_id: 'uuid-string-here',
            job_title: 'Senior Software Engineer',
            candidate_name: 'John Doe',
            candidate_email: 'john.doe@example.com',
            score: 85,
            feedback: 'Strong technical skills with good communication abilities.',
            interview_duration_minutes: 45,
            completed_at: '2024-01-15T10:30:00Z'
          }
        };
      case 'application_screened':
        return {
          event: 'application_screened',
          timestamp: '2024-01-15T09:15:00Z',
          test: false,
          data: {
            application_id: 'uuid-string-here',
            job_title: 'Marketing Manager',
            candidate_name: 'Jane Smith',
            candidate_email: 'jane.smith@example.com',
            screening_score: 78,
            ai_feedback: 'Good match for required skills. Experience aligns well.',
            status: 'approved',
            screened_at: '2024-01-15T09:15:00Z'
          }
        };
      case 'application_rejected':
        return {
          event: 'application_rejected',
          timestamp: '2024-01-15T11:45:00Z',
          test: false,
          data: {
            application_id: 'uuid-string-here',
            job_title: 'Data Analyst',
            candidate_name: 'Bob Johnson',
            candidate_email: 'bob.johnson@example.com',
            rejection_reason: 'Requirements not met - insufficient experience',
            rejected_at: '2024-01-15T11:45:00Z'
          }
        };
      default:
        return {
          event: 'unknown_event',
          timestamp: '2024-01-15T12:00:00Z',
          test: false,
          data: {}
        };
    }
  };

  const getFieldDescriptions = (event: string) => {
    switch (event) {
      case 'interview_completed':
        return [
          { field: 'application_id', description: 'Unique identifier for the application' },
          { field: 'job_title', description: 'Title of the position applied for' },
          { field: 'candidate_name', description: 'Full name of the candidate' },
          { field: 'candidate_email', description: 'Email address of the candidate' },
          { field: 'score', description: 'AI-generated interview score (0-100)' },
          { field: 'feedback', description: 'Detailed AI feedback from the interview' },
          { field: 'interview_duration_minutes', description: 'Length of the interview in minutes' },
          { field: 'completed_at', description: 'ISO timestamp when interview was completed' }
        ];
      case 'application_screened':
        return [
          { field: 'application_id', description: 'Unique identifier for the application' },
          { field: 'job_title', description: 'Title of the position applied for' },
          { field: 'candidate_name', description: 'Full name of the candidate' },
          { field: 'candidate_email', description: 'Email address of the candidate' },
          { field: 'screening_score', description: 'AI screening score (0-100)' },
          { field: 'ai_feedback', description: 'AI-generated screening feedback' },
          { field: 'status', description: 'Screening result (approved/rejected)' },
          { field: 'screened_at', description: 'ISO timestamp when screening was completed' }
        ];
      case 'application_rejected':
        return [
          { field: 'application_id', description: 'Unique identifier for the application' },
          { field: 'job_title', description: 'Title of the position applied for' },
          { field: 'candidate_name', description: 'Full name of the candidate' },
          { field: 'candidate_email', description: 'Email address of the candidate' },
          { field: 'rejection_reason', description: 'Reason for application rejection' },
          { field: 'rejected_at', description: 'ISO timestamp when application was rejected' }
        ];
      default:
        return [];
    }
  };

  const payload = getPayloadExample(triggerEvent);
  const fields = getFieldDescriptions(triggerEvent);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code className="h-5 w-5" />
          Webhook Payload Preview
        </CardTitle>
        <CardDescription>
          This is the data structure that will be sent to your Zapier webhook for{' '}
          <Badge variant="outline">{triggerEvent.replace('_', ' ')}</Badge> events
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="json" className="w-full">
          <TabsList>
            <TabsTrigger value="json">JSON Payload</TabsTrigger>
            <TabsTrigger value="fields">Field Descriptions</TabsTrigger>
          </TabsList>
          
          <TabsContent value="json" className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <pre className="text-sm overflow-auto">
                {JSON.stringify(payload, null, 2)}
              </pre>
            </div>
          </TabsContent>
          
          <TabsContent value="fields" className="space-y-4">
            <div className="space-y-3">
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Common Fields (all events)</h4>
                <div className="grid gap-2 text-sm">
                  <div className="flex justify-between">
                    <code className="bg-muted px-1 rounded">event</code>
                    <span className="text-muted-foreground">Event type that triggered the webhook</span>
                  </div>
                  <div className="flex justify-between">
                    <code className="bg-muted px-1 rounded">timestamp</code>
                    <span className="text-muted-foreground">ISO timestamp when event occurred</span>
                  </div>
                  <div className="flex justify-between">
                    <code className="bg-muted px-1 rounded">test</code>
                    <span className="text-muted-foreground">Boolean indicating if this is a test webhook</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Event-Specific Data Fields</h4>
                <div className="grid gap-2 text-sm">
                  {fields.map((field) => (
                    <div key={field.field} className="flex justify-between">
                      <code className="bg-muted px-1 rounded">{field.field}</code>
                      <span className="text-muted-foreground text-right flex-1 ml-4">
                        {field.description}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
