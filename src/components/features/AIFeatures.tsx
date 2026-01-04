import { Card, CardContent } from "@/components/ui/card";
import { Brain, MessageSquare, BarChart3, Lightbulb, Zap, Target } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

export default function AIFeatures() {
  const features = [
    {
      icon: Brain,
      title: "Advanced AI Interviewer",
      description: "Natural language processing understands context, tone, and technical depth. Adapts questions based on candidate responses in real-time.",
      benefits: ["Context-aware questioning", "Natural conversation flow", "Technical skill assessment"]
    },
    {
      icon: MessageSquare,
      title: "Voice & Chat Interviews",
      description: "Choose your preferred interview mode. Voice interviews with real-time transcription or text-based chat for maximum flexibility.",
      benefits: ["ElevenLabs voice AI", "Real-time transcription", "Multi-language support"]
    },
    {
      icon: BarChart3,
      title: "Intelligent Scoring",
      description: "Multi-dimensional evaluation considering technical skills, communication, problem-solving, and cultural fit with transparent scoring.",
      benefits: ["Objective assessment", "Detailed feedback", "Bias reduction"]
    },
    {
      icon: Lightbulb,
      title: "Smart Recommendations",
      description: "AI analyzes your profile, experience, and preferences to suggest the best-matching opportunities with detailed fit scores.",
      benefits: ["Personalized matches", "Skill gap analysis", "Career path insights"]
    },
    {
      icon: Zap,
      title: "Instant Feedback",
      description: "Get immediate, actionable feedback on your interview performance. Understand strengths and areas for improvement right away.",
      benefits: ["Real-time analysis", "Improvement tips", "Performance tracking"]
    },
    {
      icon: Target,
      title: "Precision Matching",
      description: "Advanced algorithms match candidates to roles based on skills, experience, preferences, and career goals with unprecedented accuracy.",
      benefits: ["95%+ match accuracy", "Mutual fit scoring", "Culture alignment"]
    }
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-background">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <div className="text-center mb-10 sm:mb-12 lg:mb-16 animate-fade-in">
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            className="font-bold text-foreground mb-3 sm:mb-4"
          >
            Powered by Advanced AI
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', desktop: 'lg' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            Cutting-edge artificial intelligence that understands both technical skills and human potential
          </ResponsiveText>
        </div>

        <ResponsiveGrid
          cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }}
          gap="md"
        >
          {features.map((feature, idx) => (
            <Card 
              key={idx} 
              className="group hover:shadow-lg transition-all duration-300 hover:scale-105 animate-fade-in border-primary/10 hover:border-primary/30"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-start gap-3 sm:gap-4 mb-3 sm:mb-4">
                  <div className="p-2 sm:p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-1 sm:mb-2">
                      {feature.title}
                    </h3>
                  </div>
                </div>
                
                <p className="text-sm sm:text-base text-muted-foreground mb-3 sm:mb-4">
                  {feature.description}
                </p>
                
                <ul className="space-y-1.5 sm:space-y-2">
                  {feature.benefits.map((benefit, benefitIdx) => (
                    <li key={benefitIdx} className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
}
