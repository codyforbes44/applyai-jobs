import { Card, CardContent } from "@/components/ui/card";
import { FileText, GraduationCap, Target, DollarSign, FolderKanban, TrendingUp, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

export const PlatformCapabilitiesSection = () => {
  const navigate = useNavigate();

  const capabilities = [
    {
      icon: FileText,
      title: "AI Resume Optimizer",
      description: "Auto-optimize your resume for ATS systems and specific job requirements",
      link: "/profile",
      badge: "Smart Matching",
    },
    {
      icon: GraduationCap,
      title: "Interview Prep Academy",
      description: "Access 500+ practice questions with AI-powered feedback",
      link: "/interview-prep",
      badge: "Learn & Practice",
    },
    {
      icon: Target,
      title: "Real-Time Job Matching",
      description: "Get matched with opportunities that fit your skills and preferences",
      link: "/jobs",
      badge: "Instant Results",
    },
    {
      icon: DollarSign,
      title: "Salary Insights",
      description: "Data-driven insights to help you understand market rates",
      link: "/guide",
      badge: "Maximize Value",
    },
    {
      icon: FolderKanban,
      title: "Application Tracker",
      description: "Manage all your job applications in one organized dashboard",
      link: "/dashboard",
      badge: "Stay Organized",
    },
    {
      icon: TrendingUp,
      title: "Career Path Advisor",
      description: "Get personalized career guidance and development tips",
      link: "/guide",
      badge: "Plan Ahead",
    },
  ];

  return (
    <section className="py-12 sm:py-16 md:py-24 bg-gradient-to-b from-background to-accent/5">
      <ResponsiveContainer maxWidth="xl" padding="lg">
        <div className="text-center mb-8 sm:mb-12">
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            weight="bold"
            align={{ mobile: 'center' }}
            className="mb-3 sm:mb-4"
          >
            More Than Just{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              Interviews
            </span>
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', tabletPortrait: 'lg' }}
            align={{ mobile: 'center' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            A complete AI-powered platform to accelerate every step of your job search journey
          </ResponsiveText>
        </div>

        <ResponsiveGrid
          cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }}
          gap="md"
        >
          {capabilities.map((capability, index) => {
            const Icon = capability.icon;
            return (
              <Card 
                key={index} 
                className="group hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer"
                onClick={() => navigate(capability.link)}
              >
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start justify-between mb-3 sm:mb-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                    </div>
                    <span className="text-[10px] sm:text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                      {capability.badge}
                    </span>
                  </div>
                  
                  <h3 className="text-base sm:text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                    {capability.title}
                  </h3>
                  
                  <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                    {capability.description}
                  </p>

                  <div className="flex items-center text-xs sm:text-sm text-primary font-medium group-hover:gap-2 transition-all">
                    Explore
                    <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </ResponsiveGrid>

        <div className="mt-8 sm:mt-12 text-center">
          <Button 
            size="lg" 
            onClick={() => navigate('/dashboard')}
            className="bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary min-h-[48px] px-6 sm:px-8"
          >
            Explore All Features
            <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
