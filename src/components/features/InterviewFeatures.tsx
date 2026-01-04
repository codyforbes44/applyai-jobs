import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar, Mic, Video, FileText, Award, TrendingUp, Shield } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

export default function InterviewFeatures() {
  const features = [
    {
      icon: Clock,
      title: "24/7 Availability",
      description: "Interview anytime, anywhere. No scheduling conflicts or timezone issues.",
      badge: "Always On"
    },
    {
      icon: Calendar,
      title: "Instant Scheduling",
      description: "Start interviews immediately or schedule for later. Complete flexibility.",
      badge: "Zero Wait"
    },
    {
      icon: Mic,
      title: "Voice Interviews",
      description: "Natural voice conversations powered by ElevenLabs AI with real-time responses.",
      badge: "Natural AI"
    },
    {
      icon: Video,
      title: "Video Support",
      description: "Optional video interviews with screen sharing for technical assessments.",
      badge: "Coming Soon"
    },
    {
      icon: FileText,
      title: "Live Transcription",
      description: "Automatic transcription of every interview for review and analysis.",
      badge: "Auto-Save"
    },
    {
      icon: Award,
      title: "Skill Assessment",
      description: "Technical challenges and coding tests integrated into the interview flow.",
      badge: "Live Coding"
    },
    {
      icon: TrendingUp,
      title: "Progress Tracking",
      description: "Track your interview performance and improvement over time.",
      badge: "Analytics"
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Enterprise-grade security with encrypted recordings and GDPR compliance.",
      badge: "SOC2"
    }
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-secondary/5 to-background">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <div className="text-center mb-10 sm:mb-12 lg:mb-16 animate-fade-in">
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            className="font-bold text-foreground mb-3 sm:mb-4"
          >
            Revolutionary Interview Experience
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', desktop: 'lg' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            Say goodbye to scheduling headaches and hello to instant, intelligent interviews
          </ResponsiveText>
        </div>

        <ResponsiveGrid
          cols={{ mobile: 1, tabletPortrait: 2, tabletLandscape: 3, desktop: 4 }}
          gap="md"
        >
          {features.map((feature, idx) => (
            <Card 
              key={idx}
              className="group hover:shadow-lg transition-all duration-300 hover:scale-105 animate-fade-in border-primary/10 hover:border-primary/30"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className="p-2 sm:p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                  </div>
                  <Badge variant="secondary" className="text-[10px] sm:text-xs">
                    {feature.badge}
                  </Badge>
                </div>
                
                <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1.5 sm:mb-2">
                  {feature.title}
                </h3>
                
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
}
