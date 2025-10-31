import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Building2, 
  Brain, 
  Mic, 
  Zap, 
  MessageSquare, 
  Mail, 
  CheckCircle,
  ExternalLink 
} from "lucide-react";
import { Link } from "react-router-dom";

const IntegrationsOverview = () => {
  const atsIntegrations = [
    { name: "Greenhouse", type: "Native", logo: Building2 },
    { name: "Lever", type: "API", logo: Building2 },
    { name: "Workday", type: "Enterprise", logo: Building2 },
    { name: "BambooHR", type: "Direct Sync", logo: Building2 },
    { name: "iCIMS", type: "API", logo: Building2 },
    { name: "Custom ATS", type: "REST API", logo: Building2 },
  ];

  const aiPartners = [
    {
      name: "OpenAI (GPT-4)",
      description: "Advanced language models for intelligent job matching, resume analysis, and candidate screening",
      features: ["Job matching", "Resume parsing", "Intelligent recommendations"],
      icon: Brain,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      name: "Anthropic (Claude)",
      description: "High-performance AI for complex analysis, behavioral assessment, and candidate evaluation",
      features: ["Behavioral analysis", "Multi-modal assessment", "Advanced reasoning"],
      icon: Zap,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      name: "ElevenLabs Voice AI",
      description: "Natural voice interview technology with real-time speech analysis and sentiment detection",
      features: ["Voice interviews", "Speech analysis", "Real-time feedback"],
      icon: Mic,
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
  ];

  const communicationTools = [
    { name: "Slack", icon: MessageSquare },
    { name: "Microsoft Teams", icon: MessageSquare },
    { name: "Email Notifications", icon: Mail },
  ];

  return (
    <Layout>
      <SEO 
        title="Integrations - Apply AI"
        description="Seamlessly connect Apply AI with your existing ATS, HRIS, and communication tools. Powered by OpenAI, Anthropic, and ElevenLabs."
        structuredData={{
          '@type': 'WebPage',
          name: 'Apply AI Integrations',
          description: 'ATS integrations and AI technology partners'
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-background via-accent/10 to-background py-12">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Header */}
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              Seamless Integrations
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
              Connect with Your <span className="text-primary">Existing Tools</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Apply AI integrates with your ATS, leverages cutting-edge AI technology, 
              and connects with your team's communication tools for a seamless hiring experience.
            </p>
          </div>

          {/* ATS Integrations */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-8">
              ATS & HRIS Integrations
            </h2>
            <Card>
              <CardContent className="p-8">
                <p className="text-muted-foreground mb-8">
                  Sync candidate data, job postings, and hiring workflows with your existing Applicant Tracking System. 
                  We support all major ATS platforms with bi-directional data sync.
                </p>
                
                <div className="grid md:grid-cols-3 gap-6">
                  {atsIntegrations.map((ats, index) => {
                    const Icon = ats.logo;
                    return (
                      <Card key={index} className="border-border hover:border-primary/30 transition-colors">
                        <CardContent className="p-6 flex items-center gap-4">
                          <div className="p-3 bg-muted rounded-lg">
                            <Icon className="h-6 w-6 text-foreground" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">{ats.name}</h3>
                            <Badge variant="secondary" className="mt-1 text-xs">
                              {ats.type}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                
                <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <p className="text-sm text-muted-foreground">
                    <strong className="text-foreground">Enterprise customers:</strong> We offer custom integrations via REST API 
                    and webhooks for any ATS platform. Contact our sales team for details.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* AI Technology Partners */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-8">
              Powered by Advanced AI Technology
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {aiPartners.map((partner, index) => {
                const Icon = partner.icon;
                return (
                  <Card key={index} className="border-border hover:border-primary/30 transition-colors">
                    <CardHeader>
                      <div className={`w-16 h-16 ${partner.bgColor} rounded-lg flex items-center justify-center mb-4`}>
                        <Icon className={`h-8 w-8 ${partner.color}`} />
                      </div>
                      <CardTitle className="text-xl">{partner.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">
                        {partner.description}
                      </p>
                      <div className="space-y-2">
                        {partner.features.map((feature, featureIndex) => (
                          <div key={featureIndex} className="flex items-center gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                            <span className="text-muted-foreground">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            
            <div className="mt-6 p-6 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-lg border border-primary/20">
              <h3 className="font-semibold text-foreground mb-2">Enterprise-Grade Security & Compliance</h3>
              <p className="text-sm text-muted-foreground mb-4">
                All AI processing is performed with enterprise-grade encryption. We maintain data processing agreements 
                with all AI providers and ensure GDPR/CCPA compliance. Your proprietary data is never used to train AI models.
              </p>
              <Link to="/security-overview">
                <Button variant="outline" size="sm">
                  Learn More About Security
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </section>

          {/* Communication Integrations */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-8">
              Team Communication Tools
            </h2>
            <Card>
              <CardContent className="p-8">
                <p className="text-muted-foreground mb-6">
                  Stay updated with real-time notifications through your team's preferred communication channels.
                </p>
                
                <div className="grid md:grid-cols-3 gap-6">
                  {communicationTools.map((tool, index) => {
                    const Icon = tool.icon;
                    return (
                      <div key={index} className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                        <Icon className="h-6 w-6 text-primary" />
                        <span className="font-medium text-foreground">{tool.name}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </section>

          {/* API Access */}
          <section>
            <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/30">
              <CardContent className="p-8 text-center">
                <h2 className="text-3xl font-bold text-foreground mb-4">
                  Need a Custom Integration?
                </h2>
                <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
                  Enterprise customers get full API access with webhooks, custom endpoints, 
                  and dedicated integration support for any third-party system.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button size="lg" onClick={() => window.location.href = "mailto:sales@aiapply.dev?subject=Enterprise API Access"}>
                    Contact Sales Team
                  </Button>
                  <Link to="/pricing">
                    <Button size="lg" variant="outline">
                      View Enterprise Pricing
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default IntegrationsOverview;
