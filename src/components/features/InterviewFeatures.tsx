import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar, Mic, Video, FileText, Award, TrendingUp, Shield } from "lucide-react";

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
    <section className="py-20 bg-gradient-to-br from-secondary/5 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Revolutionary Interview Experience
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Say goodbye to scheduling headaches and hello to instant, intelligent interviews
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <Card 
              key={idx}
              className="group hover:shadow-lg transition-all duration-300 hover:scale-105 animate-fade-in border-primary/10 hover:border-primary/30"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {feature.badge}
                  </Badge>
                </div>
                
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
