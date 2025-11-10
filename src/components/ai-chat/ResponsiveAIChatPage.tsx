
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { ResponsiveContainer, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mic } from 'lucide-react';
import { VoiceAgentWidget } from '@/components/voice/VoiceAgentWidget';

const ResponsiveAIChatPage = () => {
  return (
    <Layout>
      <SEO 
        title="AI Career Assistant - Voice Conversation" 
        description="Have a natural voice conversation with our AI career assistant for personalized guidance and support." 
      />
      
      <ResponsiveContainer maxWidth="xl" padding="lg">
        <ResponsiveStack direction={{ mobile: 'col' }} gap="lg">
          {/* Header */}
          <div className="text-center space-y-4">
            <ResponsiveText
              as="h1"
              size={{ mobile: '3xl', tabletPortrait: '4xl', tabletLandscape: '5xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="text-foreground"
            >
              AI Career Voice Assistant
            </ResponsiveText>
            <ResponsiveText
              size={{ mobile: 'lg', tabletPortrait: 'xl' }}
              align={{ mobile: 'center' }}
              className="text-muted-foreground max-w-3xl mx-auto"
            >
              Talk naturally with our AI assistant about your career goals and job search
            </ResponsiveText>
            <div className="flex gap-2 justify-center flex-wrap">
              <Badge variant="secondary">Voice Powered</Badge>
              <Badge variant="secondary">Real-time</Badge>
              <Badge variant="secondary">Career Guidance</Badge>
            </div>
          </div>

          {/* Voice Agent Widget */}
          <Card className="max-w-4xl mx-auto w-full">
            <CardHeader className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Mic className="h-5 w-5 text-primary" />
                <ResponsiveText
                  as="h2"
                  size={{ mobile: 'xl', tabletPortrait: '2xl' }}
                  weight="semibold"
                >
                  Start Your Conversation
                </ResponsiveText>
              </div>
              <ResponsiveText
                size={{ mobile: 'sm', tabletPortrait: 'base' }}
                className="text-muted-foreground"
              >
                Click to begin talking with our AI career assistant
              </ResponsiveText>
            </CardHeader>
            
            <CardContent>
              <VoiceAgentWidget />
            </CardContent>
          </Card>
        </ResponsiveStack>
      </ResponsiveContainer>
    </Layout>
  );
};

export default ResponsiveAIChatPage;
