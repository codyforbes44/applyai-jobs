import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AIChatInfoPanelProps {
  demoJobData: any;
}

export default function AIChatInfoPanel({ demoJobData }: AIChatInfoPanelProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-xs font-medium text-primary">1</span>
            </div>
            <div>
              <p className="font-medium text-sm">Voice Activation</p>
              <p className="text-xs text-muted-foreground">Click start to begin voice conversation</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-xs font-medium text-primary">2</span>
            </div>
            <div>
              <p className="font-medium text-sm">AI Conversation</p>
              <p className="text-xs text-muted-foreground">Speak naturally with our AI assistant</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-xs font-medium text-primary">3</span>
            </div>
            <div>
              <p className="font-medium text-sm">Real-time Response</p>
              <p className="text-xs text-muted-foreground">Get instant AI responses and feedback</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary"></div>
              <span className="text-sm">Natural voice conversations</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary"></div>
              <span className="text-sm">Real-time AI responses</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary"></div>
              <span className="text-sm">Professional conversation flow</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary"></div>
              <span className="text-sm">Advanced AI technology</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {demoJobData && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Demo Context</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="font-medium text-sm">{demoJobData.title}</p>
              <p className="text-xs text-muted-foreground">{demoJobData.company}</p>
              <Badge variant="outline" className="text-xs">
                Sample Interview
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}