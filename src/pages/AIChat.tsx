import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic } from "lucide-react";
import { VoiceAgentWidget } from "@/components/voice/VoiceAgentWidget";

const AIChat = () => {
  return (
    <Layout>
      <SEO 
        title="AI Career Assistant - Voice Conversation" 
        description="Talk to our AI career assistant about job searching, resume optimization, and interview preparation." 
      />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 text-foreground">AI Career Assistant</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Have a natural voice conversation about your career, job search, and professional development
          </p>
          <div className="flex gap-2 justify-center mt-4 flex-wrap">
            <Badge variant="secondary">Voice Powered</Badge>
            <Badge variant="secondary">Real-time Advice</Badge>
            <Badge variant="secondary">Career Guidance</Badge>
            <Badge variant="secondary">Interview Prep</Badge>
          </div>
        </div>

        {/* Voice Agent Widget */}
        <Card className="max-w-4xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Mic className="h-5 w-5 text-primary" />
              Voice Conversation
            </CardTitle>
            <CardDescription>
              Click to start talking with our AI career assistant
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <VoiceAgentWidget />
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default AIChat;
