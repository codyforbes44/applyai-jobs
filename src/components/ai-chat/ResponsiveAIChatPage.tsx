import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";
import ResponsiveAIChatInterface from "./ResponsiveAIChatInterface";
import ResponsiveAIChatInfoPanel from "./ResponsiveAIChatInfoPanel";
import AIChatEmbedSection from "./AIChatEmbedSection";
import { useDemo } from "@/hooks/useDemo";
import { useState } from "react";
import Layout from "@/components/Layout";

export default function ResponsiveAIChatPage() {
  const { 
    activeDemo, 
    demoJobData, 
    demoMessages, 
    conversation, 
    startDemo, 
    endDemo 
  } = useDemo();
  
  const [isMuted, setIsMuted] = useState(false);

  const handleVolumeToggle = () => {
    const newVolume = isMuted ? 1 : 0;
    conversation.setVolume({ volume: newVolume });
    setIsMuted(!isMuted);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <ResponsiveContainer maxWidth="xl" padding="lg" className="py-8">
          {/* Header */}
          <div className="text-center mb-8 sm:mb-12">
            <ResponsiveText
              as="h1"
              size={{ xs: '3xl', sm: '4xl', lg: '5xl' }}
              weight="bold"
              align={{ xs: 'center' }}
              className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4"
            >
              AIApply ∴ AI Chat
            </ResponsiveText>
            <ResponsiveText
              size={{ xs: 'base', sm: 'lg', lg: 'xl' }}
              align={{ xs: 'center' }}
              className="text-muted-foreground max-w-2xl mx-auto"
            >
              Experience our AI-powered conversation assistant. Start a voice conversation to see how our AI technology works.
            </ResponsiveText>
          </div>

          <ResponsiveGrid 
            cols={{ 
              xs: 1, 
              lg: 3 
            }} 
            gap="lg"
            className="max-w-6xl mx-auto"
          >
            {/* Chat Interface - Takes 2 columns on large screens */}
            <div className="lg:col-span-2 space-y-6">
              <ResponsiveAIChatInterface
                activeDemo={!!activeDemo}
                demoMessages={demoMessages}
                demoJobData={demoJobData}
                isMuted={isMuted}
                onVolumeToggle={handleVolumeToggle}
                onStartDemo={startDemo}
                onEndDemo={endDemo}
              />

              {/* Show embed section only on larger screens */}
              <div className="hidden lg:block">
                <AIChatEmbedSection />
              </div>
            </div>

            {/* Info Panel - 1 column on large screens, full width on mobile */}
            <ResponsiveAIChatInfoPanel demoJobData={demoJobData} />
          </ResponsiveGrid>

          {/* Mobile embed section */}
          <div className="block lg:hidden mt-8">
            <AIChatEmbedSection />
          </div>
        </ResponsiveContainer>
      </div>
    </Layout>
  );
}