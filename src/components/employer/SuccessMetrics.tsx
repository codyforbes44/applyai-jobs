import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Clock, Users, Star } from "lucide-react";

export const SuccessMetrics = () => {
  const metrics = [
    {
      stat: "75%",
      label: "Reduction in Time-to-Hire",
      description: "Companies fill positions 75% faster with our AI screening",
      icon: Clock,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      stat: "80%",
      label: "Screening Time Saved",
      description: "Automated AI interviews eliminate manual resume review",
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      stat: "92%",
      label: "Interview Completion Rate",
      description: "Candidates complete AI interviews due to 24/7 availability",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      stat: "4.8/5",
      label: "Candidate Satisfaction",
      description: "Job seekers rate the interview experience highly",
      icon: Star,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
    },
  ];

  const caseStudies = [
    {
      industry: "Technology",
      company: "Fortune 500 Tech Company",
      result: "Processed 10,000+ applications/month with 75% reduction in time-to-interview",
      badge: "Enterprise",
      badgeColor: "bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400",
    },
    {
      industry: "Healthcare",
      company: "Mid-sized Healthcare Provider",
      result: "Filled 50 cybersecurity roles in 3 months, previously taking 6+ months",
      badge: "Premium",
      badgeColor: "bg-primary/10 text-primary",
    },
    {
      industry: "Financial Services",
      company: "Financial Services Firm",
      result: "90% reduction in initial screening time, improving candidate quality scores",
      badge: "Premium",
      badgeColor: "bg-primary/10 text-primary",
    },
  ];

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="text-3xl">Proven Results from Real Companies</CardTitle>
        <p className="text-muted-foreground mt-2">
          See the measurable impact Apply AI has on recruitment efficiency and candidate quality.
        </p>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Key Metrics */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <div key={index} className="text-center">
                <div className={`w-16 h-16 mx-auto mb-3 rounded-full ${metric.bgColor} flex items-center justify-center`}>
                  <Icon className={`h-8 w-8 ${metric.color}`} />
                </div>
                <div className="text-4xl font-bold text-foreground mb-1">{metric.stat}</div>
                <div className="font-semibold text-foreground mb-2">{metric.label}</div>
                <p className="text-sm text-muted-foreground">{metric.description}</p>
              </div>
            );
          })}
        </div>

        {/* Case Study Highlights */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-foreground mb-4">Success Stories</h3>
          {caseStudies.map((study, index) => (
            <Card key={index} className="border-border hover:border-primary/30 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <Badge variant="secondary" className="mb-2">
                      {study.industry}
                    </Badge>
                    <h4 className="font-semibold text-foreground">{study.company}</h4>
                  </div>
                  <Badge className={study.badgeColor}>
                    {study.badge}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{study.result}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="p-4 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Note:</strong> All metrics are based on aggregated data from active Apply AI customers. 
            Individual results may vary based on industry, role complexity, and implementation. Case studies use anonymized company information 
            to protect client confidentiality.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
