import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Webhook, Database } from 'lucide-react';

export function WebhookEventCards() {
  const events = [
    {
      icon: Webhook,
      title: "Interview Completed",
      description: "When an AI interview finishes",
      badge: "Rich Data",
      triggerEvent: "interview_completed"
    },
    {
      icon: Database,
      title: "Application Screened",
      description: "When AI screening is complete",
      badge: "AI Insights",
      triggerEvent: "application_screened"
    },
    {
      icon: Database,
      title: "Application Rejected",
      description: "When an application is rejected",
      badge: "Instant",
      triggerEvent: "application_rejected"
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Available Events</CardTitle>
        <CardDescription>
          Choose which recruitment events should trigger your Zaps
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {events.map((event) => {
            const IconComponent = event.icon;
            return (
              <div key={event.triggerEvent} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <IconComponent className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">{event.title}</p>
                    <p className="text-sm text-muted-foreground">{event.description}</p>
                  </div>
                </div>
                <Badge variant="secondary">{event.badge}</Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}