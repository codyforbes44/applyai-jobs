import { Card, CardContent } from "@/components/ui/card";
import { FileText, GraduationCap, Target, DollarSign, FolderKanban, TrendingUp, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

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
      title: "Salary Negotiation AI",
      description: "Data-driven insights to help you negotiate the best offer",
      link: "/ai-chat",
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
      description: "Get personalized 5-year career roadmap with AI guidance",
      link: "/ai-chat",
      badge: "Plan Ahead",
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-background to-accent/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            More Than Just{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              Interviews
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A complete AI-powered platform to accelerate every step of your job search journey
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((capability, index) => {
            const Icon = capability.icon;
            return (
              <Card 
                key={index} 
                className="group hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer"
                onClick={() => navigate(capability.link)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                      {capability.badge}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                    {capability.title}
                  </h3>
                  
                  <p className="text-sm text-muted-foreground mb-4">
                    {capability.description}
                  </p>

                  <div className="flex items-center text-sm text-primary font-medium group-hover:gap-2 transition-all">
                    Explore
                    <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Button 
            size="lg" 
            onClick={() => navigate('/dashboard')}
            className="bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary"
          >
            Explore All Features
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </section>
  );
};
