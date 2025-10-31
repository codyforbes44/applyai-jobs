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
  Building2
} from "lucide-react";
import { Link } from "react-router-dom";

const CaseStudies = () => {
  const caseStudies = [
    {
      company: "Fortune 500 Technology Company",
      industry: "Technology & Software",
      size: "10,000+ employees",
      plan: "Enterprise",
      logo: Building2,
      challenge: "Processing over 10,000 applications per month was overwhelming the HR team. Traditional screening took 2-3 weeks per position, causing top candidates to accept other offers before interviews could be scheduled.",
      solution: "Implemented Apply AI's Enterprise plan with full ATS integration, custom AI interview workflows, and dedicated screening criteria for technical and cultural fit assessment.",
      results: [
        {
          metric: "75%",
          label: "Reduction in Time-to-Interview",
          description: "From 3 weeks to 5 days average",
          icon: Clock,
          color: "text-primary",
        },
        {
          metric: "10,000+",
          label: "Applications Processed Monthly",
          description: "Automated AI screening handles volume",
          icon: Users,
          color: "text-blue-600",
        },
        {
          metric: "$2.3M",
          label: "Annual Savings",
          description: "In reduced screening costs and faster fills",
          icon: TrendingUp,
          color: "text-green-600",
        },
      ],
      quote: "Apply AI transformed our hiring process. We're now able to identify and engage top talent faster than ever before, and our HR team can focus on strategic initiatives rather than manual resume review.",
      quoteAuthor: "VP of Talent Acquisition",
      outcomes: [
        "Reduced time-to-hire by 75%",
        "Improved candidate quality scores by 40%",
        "Increased offer acceptance rate by 25%",
        "HR team productivity increased 3x",
      ],
    },
    {
      company: "Mid-Sized Healthcare Provider",
      industry: "Healthcare & Medical",
      size: "500-1000 employees",
      plan: "Premium",
      logo: Building2,
      challenge: "Struggling to fill 50 cybersecurity and healthcare IT positions in a competitive market. Previous hiring cycle averaged 6+ months per security role, creating operational risks.",
      solution: "Deployed Apply AI Premium plan with specialized cybersecurity interview modules, clearance-ready candidate screening, and integration with their existing ATS.",
      results: [
        {
          metric: "3 Months",
          label: "Filled All 50 Roles",
          description: "Previously took 6+ months per role",
          icon: Clock,
          color: "text-primary",
        },
        {
          metric: "92%",
          label: "Candidate Satisfaction",
          description: "Positive feedback on AI interview process",
          icon: Users,
          color: "text-blue-600",
        },
        {
          metric: "$800K",
          label: "Cost Savings",
          description: "Reduced agency fees and vacancy costs",
          icon: TrendingUp,
          color: "text-green-600",
        },
      ],
      quote: "The AI voice interviews were a game-changer for us. Candidates appreciated the 24/7 availability, and we could quickly identify security professionals with the right clearance level and technical skills.",
      quoteAuthor: "Director of Talent Acquisition",
      outcomes: [
        "Filled all critical security roles in 3 months",
        "Eliminated external recruiting agency costs",
        "Improved time-to-productivity for new hires",
        "Reduced security risk from vacant positions",
      ],
    },
    {
      company: "Financial Services Firm",
      industry: "Banking & Finance",
      size: "2,000-5,000 employees",
      plan: "Premium",
      logo: Building2,
      challenge: "High volume of applications for entry-level and mid-level finance roles, but poor candidate quality after traditional screening. Manual interview scheduling was a bottleneck.",
      solution: "Implemented Apply AI with customized screening questions for financial analysis and compliance knowledge, plus automated interview scheduling integrated with their calendar system.",
      results: [
        {
          metric: "90%",
          label: "Screening Time Reduction",
          description: "From 4 hours to 24 minutes per candidate",
          icon: Clock,
          color: "text-primary",
        },
        {
          metric: "45%",
          label: "Improvement in Candidate Quality",
          description: "Better alignment with role requirements",
          icon: Users,
          color: "text-blue-600",
        },
        {
          metric: "$500K",
          label: "Annual ROI",
          description: "Productivity gains + reduced turnover",
          icon: TrendingUp,
          color: "text-green-600",
        },
      ],
      quote: "The AI's ability to assess both technical knowledge and communication skills has dramatically improved our candidate quality. We're making better hiring decisions faster.",
      quoteAuthor: "Head of Human Resources",
      outcomes: [
        "90% reduction in initial screening time",
        "Improved quality of hire scores",
        "Reduced first-year turnover by 30%",
        "Better candidate experience ratings",
      ],
    },
  ];

  return (
    <Layout>
      <SEO 
        title="Case Studies - Apply AI"
        description="See how companies across industries use Apply AI to reduce hiring time, improve candidate quality, and save costs with AI-powered recruitment."
        structuredData={{
          '@type': 'WebPage',
          name: 'Apply AI Case Studies',
          description: 'Customer success stories and results'
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-background via-accent/10 to-background py-12">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              Customer Success Stories
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
              Real Results from <span className="text-primary">Real Companies</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Discover how organizations across industries use Apply AI to transform 
              their hiring process with measurable results.
            </p>
          </div>

          {/* Case Studies */}
          <div className="space-y-12">
            {caseStudies.map((study, index) => {
              const Logo = study.logo;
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
                          <CardTitle className="text-2xl mb-1">{study.company}</CardTitle>
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary">{study.industry}</Badge>
                            <Badge variant="outline">{study.size}</Badge>
                            <Badge className="bg-primary text-white">{study.plan} Plan</Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-8">
                    {/* Challenge */}
                    <div className="mb-8">
                      <h3 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
                        <span className="text-red-500">●</span> The Challenge
                      </h3>
                      <p className="text-muted-foreground">{study.challenge}</p>
                    </div>

                    {/* Solution */}
                    <div className="mb-8">
                      <h3 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
                        <span className="text-blue-500">●</span> The Solution
                      </h3>
                      <p className="text-muted-foreground">{study.solution}</p>
                    </div>

                    {/* Results Metrics */}
                    <div className="mb-8">
                      <h3 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
                        <span className="text-green-500">●</span> The Results
                      </h3>
                      <div className="grid md:grid-cols-3 gap-6">
                        {study.results.map((result, resultIndex) => {
                          const Icon = result.icon;
                          return (
                            <Card key={resultIndex} className="border-border">
                              <CardContent className="p-6 text-center">
                                <Icon className={`h-8 w-8 ${result.color} mx-auto mb-3`} />
                                <div className="text-4xl font-bold text-foreground mb-2">
                                  {result.metric}
                                </div>
                                <div className="font-semibold text-foreground mb-1">
                                  {result.label}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {result.description}
                                </p>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quote */}
                    <div className="mb-8 p-6 bg-muted/50 rounded-lg border-l-4 border-primary">
                      <p className="text-lg italic text-foreground mb-3">
                        "{study.quote}"
                      </p>
                      <p className="text-sm font-semibold text-muted-foreground">
                        — {study.quoteAuthor}
                      </p>
                    </div>

                    {/* Key Outcomes */}
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-4">
                        Key Outcomes
                      </h3>
                      <div className="grid md:grid-cols-2 gap-3">
                        {study.outcomes.map((outcome, outcomeIndex) => (
                          <div key={outcomeIndex} className="flex items-start gap-2">
                            <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{outcome}</span>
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
                Ready to Transform Your Hiring Process?
              </h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Join hundreds of companies using Apply AI to hire faster, smarter, and more efficiently. 
                See what AI-powered recruitment can do for your organization.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={() => window.location.href = "mailto:sales@aiapply.dev?subject=Case Studies - Schedule Demo"}
                  className="px-8 py-3 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors font-medium inline-flex items-center justify-center"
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
            <p className="text-xs text-muted-foreground text-center">
              <strong>Note:</strong> All case studies use anonymized company information to protect client confidentiality. 
              Results are based on actual customer data but individual outcomes may vary based on industry, implementation, and specific use cases.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CaseStudies;
