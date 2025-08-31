
import { useState } from 'react';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { Badge } from '@/components/ui/badge';
import { Brain, Sparkles } from 'lucide-react';
import ResponsiveAIChatInterface from './ResponsiveAIChatInterface';
import ResponsiveAIChatInfoPanel from './ResponsiveAIChatInfoPanel';
import { useDemo } from '@/hooks/useDemo';

const ResponsiveAIChatPage = () => {
  const {
    activeDemo,
    demoMessages,
    demoJobData,
    isMuted,
    toggleMute,
    startDemo,
    endDemo
  } = useDemo();

  return (
    <Layout>
      <SEO 
        title="AI Career Assistant - Advanced Conversation Interface" 
        description="Experience next-generation AI career guidance with our responsive conversation interface. Get personalized advice optimized for all devices." 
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
              AI Career Conversation
            </ResponsiveText>
            <ResponsiveText
              size={{ mobile: 'lg', tabletPortrait: 'xl' }}
              align={{ mobile: 'center' }}
              className="text-muted-foreground max-w-3xl mx-auto"
            >
              Experience the future of career guidance with our advanced AI assistant
            </ResponsiveText>
          </div>

          {/* Main Content */}
          <ResponsiveGrid
            cols={{ mobile: 1, tabletLandscape: 3 }}
            gap="lg"
          >
            {/* Chat Interface - Takes 2 columns on larger screens */}
            <div className="lg:col-span-2">
              <ResponsiveAIChatInterface
                activeDemo={activeDemo}
                demoMessages={demoMessages}
                demoJobData={demoJobData}
                isMuted={isMuted}
                onVolumeToggle={toggleMute}
                onStartDemo={startDemo}
                onEndDemo={endDemo}
              />
            </div>

            {/* Info Panel - Takes 1 column */}
            <div className="lg:col-span-1">
              <ResponsiveAIChatInfoPanel demoJobData={demoJobData} />
            </div>
          </ResponsiveGrid>
        </ResponsiveStack>
      </ResponsiveContainer>
    </Layout>
  );
};

export default ResponsiveAIChatPage;
