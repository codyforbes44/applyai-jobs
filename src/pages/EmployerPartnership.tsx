import { useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Users, Zap, TrendingUp, CheckCircle, MessageSquare } from "lucide-react";
import { ContactChatbot } from "@/components/employer/ContactChatbot";
import { useIsMobile } from "@/hooks/use-mobile";
import { MobileEmployerHeroSection } from "@/components/employer/MobileEmployerHeroSection";
import { MobileEmployerBenefitsSection } from "@/components/employer/MobileEmployerBenefitsSection";
import { MobileEmployerFeaturesSection } from "@/components/employer/MobileEmployerFeaturesSection";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import { SEO } from "@/components/SEO";
const EmployerPartnership = () => {
  const [showChatbot, setShowChatbot] = useState(false);
  const isMobile = useIsMobile();

  const benefits = [
    {
      icon: Users,
      title: "Access Top Talent",
      description: "Connect with pre-screened candidates who have already been evaluated by our AI system.",
      highlight: "95% match accuracy"
    },
    {
      icon: Zap,
      title: "AI-Powered Screening",
      description: "Save time with automated initial screenings that identify the best candidates instantly.",
      highlight: "70% faster hiring"
    },
    {
      icon: TrendingUp,
      title: "Enhanced Visibility",
      description: "Your job listings get featured to candidates who are actively seeking opportunities.",
      highlight: "3x more applications"
    },
    {
      icon: Building2,
      title: "Brand Partnership",
      description: "Join our community of forward-thinking employers leading the future of recruitment.",
      highlight: "Premium branding"
    }
  ];

  const features = [
    "Priority job listing placement",
    "Access to AI-generated candidate insights",
    "Dedicated account management",
    "Custom integration support",
    "Analytics and hiring metrics",
    "Early access to new features"
  ];

  return (
    <Layout>
      <SEO title="For Employers - AI Apply" description="Partner with AI Apply to accelerate hiring with AI-powered screening." />
      <div className="min-h-screen">
        {isMobile ? (
          <>
            <MobileEmployerHeroSection onStartChat={() => setShowChatbot(true)} />
            <MobileEmployerBenefitsSection />
            <MobileEmployerFeaturesSection onStartChat={() => setShowChatbot(true)} />
          </>
        ) : (
          <>
            {/* Hero Section with Animation */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/20 py-20">
              <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                <div className="text-center animate-fade-in">
                  <div className="inline-flex items-center px-4 py-2 bg-primary/10 rounded-full mb-6 animate-scale-in">
                    <Building2 className="h-5 w-5 text-primary mr-2" />
                    <span className="text-sm font-medium text-primary">Employer Partnership</span>
                  </div>
                  
                  <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
                    Partner with{" "}
                    <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
                      AI Apply
                    </span>
                  </h1>
                  
                  <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed">
                    Join our community of innovative employers and revolutionize your hiring process with 
                    AI-powered candidate matching and screening.
                  </p>
                  
                  <Button 
                    size="lg" 
                    onClick={() => setShowChatbot(true)}
                    className="bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary transform hover:scale-105 transition-all duration-300 shadow-lg"
                  >
                    <MessageSquare className="h-5 w-5 mr-2" />
                    Start Partnership Chat
                  </Button>
                </div>
              </div>
            </section>

            {/* Benefits Section */}
            <section className="py-20 bg-secondary/5">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                  <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                    Why Partner with AI Apply?
                  </h2>
                  <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                    Transform your recruitment process with cutting-edge AI technology and access to 
                    a curated talent pool.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {benefits.map((benefit, index) => {
                    const Icon = benefit.icon;
                    return (
                      <Card key={index} className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-primary/10">
                        <CardHeader className="pb-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="p-3 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                              <Icon className="h-6 w-6 text-primary" />
                            </div>
                            <Badge variant="secondary" className="text-xs">
                              {benefit.highlight}
                            </Badge>
                          </div>
                          <CardTitle className="text-lg">{benefit.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <CardDescription className="text-muted-foreground">
                            {benefit.description}
                          </CardDescription>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Features Section */}
            <section className="py-20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                  <div>
                    <h3 className="text-3xl font-bold text-foreground mb-6">
                      Comprehensive Partnership Benefits
                    </h3>
                    <p className="text-lg text-muted-foreground mb-8">
                      As an AI Apply community partner, you'll gain access to exclusive features 
                      and services designed to streamline your hiring process.
                    </p>
                    
                    <div className="space-y-4">
                      {features.map((feature, index) => (
                        <div key={index} className="flex items-center space-x-3">
                          <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                          <span className="text-foreground">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="relative">
                    <Card className="p-8 bg-gradient-to-br from-primary/5 to-accent/10 border-primary/20">
                      <CardHeader className="text-center pb-6">
                        <CardTitle className="text-2xl">Ready to Get Started?</CardTitle>
                        <CardDescription className="text-lg">
                          Let's discuss how AI Apply can transform your hiring process
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="text-center">
                        <Button 
                          size="lg" 
                          onClick={() => setShowChatbot(true)}
                          className="w-full bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary"
                        >
                          <MessageSquare className="h-5 w-5 mr-2" />
                          Chat with Our Partnership Team
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Chatbot Modal */}
        {showChatbot && (
          <ContactChatbot onClose={() => setShowChatbot(false)} />
        )}
        <VoiceSearchWidget position="bottom-right" />
      </div>
    </Layout>
  );
};

export default EmployerPartnership;