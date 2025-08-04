import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ExternalLink } from 'lucide-react';

export function WebhookQuickSetup() {
  const setupSteps = [
    {
      number: 1,
      title: "Create a Zap",
      description: "Go to Zapier and create a new Zap with \"Webhooks by Zapier\" as the trigger"
    },
    {
      number: 2,
      title: "Choose \"Catch Hook\"",
      description: "Select \"Catch Hook\" as your trigger event to receive webhook data"
    },
    {
      number: 3,
      title: "Copy Webhook URL",
      description: "Copy the webhook URL provided by Zapier and paste it in the form above"
    },
    {
      number: 4,
      title: "Test & Activate",
      description: "Test your webhook, then configure your Zap actions and turn it on"
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Setup Guide</CardTitle>
        <CardDescription>
          Follow these steps to connect your recruitment system to Zapier
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-4">
          {setupSteps.map((step) => (
            <div key={step.number} className="flex items-start space-x-3">
              <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                {step.number}
              </div>
              <div>
                <h4 className="font-semibold">{step.title}</h4>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
        
        <Button variant="outline" asChild className="w-full">
          <a href="https://zapier.com/apps/webhook/integrations" target="_blank" rel="noopener noreferrer">
            <ExternalLink className="w-4 h-4 mr-2" />
            Learn more about Zapier Webhooks
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}