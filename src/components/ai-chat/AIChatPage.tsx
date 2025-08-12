import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { useDemo } from "@/hooks/useDemo";
import AIChatInterface from "./AIChatInterface";
import AIChatEmbedded from "./AIChatEmbedded";
import AIChatHeader from "./AIChatHeader";
import AIChatInfoPanel from "./AIChatInfoPanel";
import AIChatEmbedSection from "./AIChatEmbedSection";

export default function AIChatPage() {
  const { 
    activeDemo, 
    demoJobData, 
    demoMessages, 
    conversation, 
    startDemo, 
    endDemo 
  } = useDemo();
  
  const [isMuted, setIsMuted] = useState(false);
  const [isEmbedded, setIsEmbedded] = useState(false);

  // Detect if running in an iframe (embedded mode)
  useEffect(() => {
    const checkIfEmbedded = () => {
      try {
        return window.self !== window.top;
      } catch (e) {
        return true; // If we can't access window.top, we're likely in an iframe
      }
    };
    
    setIsEmbedded(checkIfEmbedded());
  }, []);

  const handleVolumeToggle = () => {
    const newVolume = isMuted ? 1 : 0;
    conversation.setVolume({ volume: newVolume });
    setIsMuted(!isMuted);
  };

  // Embedded layout for iframe usage
    if (isEmbedded) {
      return (
        <AIChatEmbedded
          activeDemo={!!activeDemo}
          demoMessages={demoMessages}
          demoJobData={demoJobData}
          isMuted={isMuted}
          onVolumeToggle={handleVolumeToggle}
          onStartDemo={startDemo}
          onEndDemo={endDemo}
        />
      );
    }

  // Full layout for non-embedded usage
  return (
    <Layout>
      <SEO 
        title="AI Chat - AI Apply" 
        description="Experience our AI-powered conversation assistant. Start a voice conversation to see how our advanced AI interview technology works in real-time." 
        structuredData={{
          '@type': 'WebPage',
          name: 'AI Chat - AI Apply',
          description: 'AI-powered conversation assistant for interviews and job matching',
          url: typeof window !== 'undefined' ? `${window.location.origin}/ai-chat` : 'https://ai-apply.example/ai-chat'
        }}
      />
      
      <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="container mx-auto px-4 py-8">
          <AIChatHeader />

          <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chat Interface */}
            <div className="lg:col-span-2">
              <AIChatInterface
                activeDemo={!!activeDemo}
                demoMessages={demoMessages}
                demoJobData={demoJobData}
                isMuted={isMuted}
                onVolumeToggle={handleVolumeToggle}
                onStartDemo={startDemo}
                onEndDemo={endDemo}
              />

              <AIChatEmbedSection />
            </div>

            {/* Info Panel */}
            <AIChatInfoPanel demoJobData={demoJobData} />
          </div>
        </div>
      </main>
    </Layout>
  );
}