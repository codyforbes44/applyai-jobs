import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  Shield, 
  Heart, 
  Landmark, 
  Code, 
  Megaphone, 
  Wrench, 
  TrendingUp 
} from "lucide-react";
import { Link } from "react-router-dom";

export const IndustriesSection = () => {
  const industries = [
    {
      icon: Code,
      name: "Technology & Software",
      description: "Software engineers, developers, product managers, and tech leadership",
      roles: "500+ tech roles",
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      icon: Shield,
      name: "Cybersecurity & InfoSec",
      description: "Security analysts, penetration testers, SOC engineers, and compliance",
      roles: "300+ security roles",
      color: "text-red-600",
      bgColor: "bg-red-100 dark:bg-red-900/20",
      featured: true,
    },
    {
      icon: Heart,
      name: "Healthcare & Biotech",
      description: "Clinical staff, healthcare IT, biotech research, and medical professionals",
      roles: "250+ healthcare roles",
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      icon: Landmark,
      name: "Financial Services",
      description: "Banking, fintech, investment, risk management, and financial analysis",
      roles: "400+ finance roles",
      color: "text-yellow-600",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
    },
    {
      icon: Building2,
      name: "Government & Defense",
      description: "Federal, state, local government, defense contractors, and public sector",
      roles: "200+ government roles",
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
    {
      icon: Megaphone,
      name: "Marketing & Creative",
      description: "Digital marketing, content creation, design, and brand management",
      roles: "150+ creative roles",
      color: "text-pink-600",
      bgColor: "bg-pink-100 dark:bg-pink-900/20",
    },
    {
      icon: TrendingUp,
      name: "Sales & Business Development",
      description: "Sales reps, account managers, BDRs, and revenue operations",
      roles: "350+ sales roles",
      color: "text-orange-600",
      bgColor: "bg-orange-100 dark:bg-orange-900/20",
    },
    {
      icon: Wrench,
      name: "Engineering & Manufacturing",
      description: "Mechanical, electrical, civil engineering, and manufacturing operations",
      roles: "180+ engineering roles",
      color: "text-teal-600",
      bgColor: "bg-teal-100 dark:bg-teal-900/20",
    },
  ];

  return (
    <section className="py-20 px-4 bg-gradient-to-br from-background via-accent/5 to-background">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            Multiple Industries Supported
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            AI-Powered Hiring Across <span className="text-primary">All Industries</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            From tech startups to Fortune 500 enterprises, Apply AI serves diverse industries 
            with specialized job matching and intelligent screening.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {industries.map((industry, index) => {
            const Icon = industry.icon;
            return (
              <Card 
                key={index} 
                className={`border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg ${
                  industry.featured ? "ring-2 ring-primary/20" : ""
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-lg ${industry.bgColor}`}>
                      <Icon className={`h-6 w-6 ${industry.color}`} />
                    </div>
                    {industry.featured && (
                      <Badge className="bg-primary text-white">
                        Most Popular
                      </Badge>
                    )}
                  </div>
                  
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {industry.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {industry.description}
                  </p>
                  <Badge variant="outline" className="text-xs">
                    {industry.roles}
                  </Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center">
          <p className="text-muted-foreground mb-6">
            Don't see your industry? We support hundreds of additional roles and specializations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/jobs">
              <button className="px-8 py-3 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors font-medium">
                Browse All Jobs
              </button>
            </Link>
            <Link to="/cybersecurity">
              <button className="px-8 py-3 border border-border rounded-lg hover:border-primary/30 transition-colors font-medium">
                Explore Cybersecurity Hub
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
