import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  Clock, 
  Users, 
  CheckCircle, 
  ArrowRight,
  Building2,
  AlertTriangle
} from "lucide-react";
import { Link } from "react-router-dom";

const CaseStudies = () => {
  const useCases = [
    {
      title: "High-Volume Hiring",
      industry: "Technology & Enterprise",
      icon: Building2,
      challenge: "Companies processing thousands of applications struggle with manual screening, causing delays that lead top candidates to accept other offers.",
      solution: "AI-powered voice interviews available 24/7 allow candidates to complete screening immediately, while fraud detection filters out unqualified applicants automatically.",
      expectedBenefits: [
        "Reduced screening bottlenecks",
        "Faster candidate engagement",
        "Lower manual review burden",
        "Improved candidate experience",
      ],
    },
    {
      title: "Specialized Roles",
      industry: "Cybersecurity & Healthcare",
      icon: Building2,
      challenge: "Finding qualified candidates for specialized positions is difficult, and verifying credentials and experience is time-consuming and error-prone.",
      solution: "AI interviews assess actual knowledge and experience through conversation, while multi-layer verification confirms identity and credentials before advancing candidates.",
      expectedBenefits: [
        "Skills-based candidate evaluation",
        "Credential and identity verification",
        "Reduced risk of fraudulent applicants",
        "Better quality candidate shortlists",
      ],
    },
    {
      title: "Fraud Prevention",
      industry: "All Industries",
      icon: Building2,
      challenge: "According to the FTC, job-related fraud has increased significantly, with hiring managers reporting that a substantial percentage of applications involve fake identities or impersonation.",
      solution: "6-layer security including MFA, AI deepfake detection, behavioral analysis, and knowledge-based authentication creates a secure environment that filters out fraudulent applicants.",
      expectedBenefits: [
        "Multi-layer identity verification",
        "AI-powered fraud detection",
        "Reduced wasted screening time",
        "Protected employer brand reputation",
      ],
    },
  ];

  return (
    <Layout>
      <SEO 
        title="Use Cases - Apply AI"
        description="Explore how Apply AI's AI-powered interviews and fraud prevention can address common hiring challenges across industries."
        structuredData={{
          '@type': 'WebPage',
          name: 'Apply AI Use Cases',
          description: 'Common hiring challenges and how AI-powered interviews can help'
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-background via-accent/10 to-background py-12">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              Use Cases & Applications
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
              How <span className="text-primary">Apply AI</span> Can Help
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Explore common hiring challenges and how AI-powered interviews with 
              built-in fraud prevention can address them.
            </p>
          </div>

          {/* Use Cases */}
          <div className="space-y-12">
            {useCases.map((useCase, index) => {
              const Logo = useCase.icon;
              return (
                <Card key={index} className="border-primary/20 overflow-hidden">
                  {/* Header */}
                  <CardHeader className="bg-gradient-to-r from-primary/5 to-secondary/5 border-b border-border">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-lg">
                          <Logo className="h-8 w-8 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-2xl mb-1">{useCase.title}</CardTitle>
                          <Badge variant="secondary">{useCase.industry}</Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-8">
                    {/* Challenge */}
                    <div className="mb-8">
                      <h3 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
                        <span className="text-destructive">●</span> The Challenge
                      </h3>
                      <p className="text-muted-foreground">{useCase.challenge}</p>
                    </div>

                    {/* Solution */}
                    <div className="mb-8">
                      <h3 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
                        <span className="text-primary">●</span> How Apply AI Helps
                      </h3>
                      <p className="text-muted-foreground">{useCase.solution}</p>
                    </div>

                    {/* Expected Benefits */}
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                        <span className="text-success">●</span> Expected Benefits
                      </h3>
                      <div className="grid md:grid-cols-2 gap-3">
                        {useCase.expectedBenefits.map((benefit, benefitIndex) => (
                          <div key={benefitIndex} className="flex items-start gap-2">
                            <CheckCircle className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{benefit}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* CTA */}
          <Card className="mt-12 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/30">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Ready to Explore Apply AI?
              </h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                See how AI-powered interviews with built-in fraud prevention can 
                improve your hiring process.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={() => window.location.href = "mailto:sales@aiapply.dev?subject=Use Cases - Schedule Demo"}
                  className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover transition-colors font-medium inline-flex items-center justify-center"
                >
                  Schedule a Demo
                  <ArrowRight className="ml-2 h-5 w-5" />
                </button>
                <Link to="/pricing">
                  <button className="px-8 py-3 border border-border rounded-lg hover:border-primary/30 transition-colors font-medium">
                    View Pricing Plans
                  </button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Disclaimer */}
          <div className="mt-8 p-4 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground text-center flex items-start gap-2 justify-center">
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Note:</strong> These are illustrative use cases. Actual results depend on 
                implementation, industry, and specific organizational factors. Contact us to discuss 
                how Apply AI might fit your specific needs.
              </span>
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CaseStudies;
