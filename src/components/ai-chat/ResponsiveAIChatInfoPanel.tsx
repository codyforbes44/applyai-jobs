
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard } from "@/components/ui/responsive-components";
import { TouchFriendly } from "@/components/ui/mobile-components";
import { Badge } from "@/components/ui/badge";

interface ResponsiveAIChatInfoPanelProps {
  demoJobData: any;
}

export default function ResponsiveAIChatInfoPanel({ demoJobData }: ResponsiveAIChatInfoPanelProps) {
  const steps = [
    {
      number: "1",
      title: "Voice Activation",
      description: "Click start to begin voice conversation"
    },
    {
      number: "2", 
      title: "AI Conversation",
      description: "Speak naturally with our AI assistant"
    },
    {
      number: "3",
      title: "Real-time Response", 
      description: "Get instant AI responses and feedback"
    }
  ];

  const features = [
    "Natural voice conversations",
    "Real-time AI responses", 
    "Professional conversation flow",
    "Advanced AI technology"
  ];

  return (
    <ResponsiveStack
      direction={{ mobile: 'col' }}
      gap="lg"
      className="h-fit"
    >
      {/* How It Works */}
      <ResponsiveCard>
        <ResponsiveStack
          direction={{ mobile: 'col' }}
          gap="md"
        >
          <ResponsiveText
            as="h3"
            size={{ mobile: 'lg', tabletPortrait: 'xl' }}
            weight="semibold"
            className="text-foreground"
          >
            How It Works
          </ResponsiveText>
          
          <div className="space-y-4">
            {steps.map((step) => (
              <TouchFriendly key={step.number}>
                <ResponsiveStack
                  direction={{ mobile: 'row' }}
                  gap="sm"
                  align="start"
                >
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <ResponsiveText
                      size={{ mobile: 'xs', tabletPortrait: 'sm' }}
                      weight="medium"
                      className="text-primary"
                    >
                      {step.number}
                    </ResponsiveText>
                  </div>
                  <ResponsiveStack
                    direction={{ mobile: 'col' }}
                    gap="sm"
                  >
                    <ResponsiveText
                      size={{ mobile: 'sm', tabletPortrait: 'base' }}
                      weight="medium"
                      className="text-foreground"
                    >
                      {step.title}
                    </ResponsiveText>
                    <ResponsiveText
                      size={{ mobile: 'xs', tabletPortrait: 'sm' }}
                      className="text-muted-foreground"
                    >
                      {step.description}
                    </ResponsiveText>
                  </ResponsiveStack>
                </ResponsiveStack>
              </TouchFriendly>
            ))}
          </div>
        </ResponsiveStack>
      </ResponsiveCard>

      {/* Features */}
      <ResponsiveCard>
        <ResponsiveStack
          direction={{ mobile: 'col' }}
          gap="md"
        >
          <ResponsiveText
            as="h3"
            size={{ mobile: 'lg', tabletPortrait: 'xl' }}
            weight="semibold"
            className="text-foreground"
          >
            Features
          </ResponsiveText>
          
          <div className="space-y-3">
            {features.map((feature, index) => (
              <ResponsiveStack
                key={index}
                direction={{ mobile: 'row' }}
                gap="sm"
                align="center"
              >
                <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0"></div>
                <ResponsiveText
                  size={{ mobile: 'sm', tabletPortrait: 'base' }}
                  className="text-foreground"
                >
                  {feature}
                </ResponsiveText>
              </ResponsiveStack>
            ))}
          </div>
        </ResponsiveStack>
      </ResponsiveCard>

      {/* Demo Context */}
      {demoJobData && (
        <ResponsiveCard>
          <ResponsiveStack
            direction={{ mobile: 'col' }}
            gap="md"
          >
            <ResponsiveText
              as="h3"
              size={{ mobile: 'lg', tabletPortrait: 'xl' }}
              weight="semibold"
              className="text-foreground"
            >
              Demo Context
            </ResponsiveText>
            
            <ResponsiveStack
              direction={{ mobile: 'col' }}
              gap="sm"
            >
              <ResponsiveText
                size={{ mobile: 'sm', tabletPortrait: 'base' }}
                weight="medium"
                className="text-foreground"
              >
                {demoJobData.title}
              </ResponsiveText>
              <ResponsiveText
                size={{ mobile: 'xs', tabletPortrait: 'sm' }}
                className="text-muted-foreground"
              >
                {demoJobData.company}
              </ResponsiveText>
              <Badge variant="outline" className="self-start text-xs">
                Sample Interview
              </Badge>
            </ResponsiveStack>
          </ResponsiveStack>
        </ResponsiveCard>
      )}
    </ResponsiveStack>
  );
}
