import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Zap, Award, BarChart3, Clock, CheckCircle } from "lucide-react";

const benefits = [
  {
    icon: Users,
    title: "Access to Pre-Screened Talent",
    description: "Connect with candidates who've already passed our AI screening process.",
  },
  {
    icon: Zap,
    title: "Faster Hiring Process",
    description: "Reduce time-to-hire by up to 70% with automated candidate matching.",
  },
  {
    icon: Award,
    title: "Quality Assurance",
    description: "Our AI ensures only the most qualified candidates reach your pipeline.",
  },
  {
    icon: BarChart3,
    title: "Data-Driven Insights",
    description: "Get detailed analytics on candidate performance and hiring metrics.",
  },
  {
    icon: Clock,
    title: "24/7 Candidate Screening",
    description: "Our AI works around the clock to find and screen the best talent.",
  },
  {
    icon: CheckCircle,
    title: "Improved Match Quality",
    description: "Advanced algorithms ensure better candidate-role fit rates.",
  },
];

export default function EmployerBenefitsSection() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <section className="py-16 px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Why Partner with Apply AI?
          </h2>
          <p className="text-base text-muted-foreground">
            Transform your hiring process with our comprehensive AI-powered solutions
          </p>
        </div>
        
        <div className="grid gap-6">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <Card key={index} className="p-4 hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{benefit.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription className="text-sm leading-relaxed">
                    {benefit.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4 sm:mb-6">
            Why Partner with Apply AI?
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto">
            Transform your hiring process with our comprehensive AI-powered solutions
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <Card key={index} className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardHeader>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">{benefit.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    {benefit.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}