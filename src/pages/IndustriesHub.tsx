import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Building2, Shield, Heart, Landmark, Code, Megaphone, 
  Wrench, TrendingUp, ArrowRight, Users 
} from "lucide-react";
import { Link } from "react-router-dom";

const IndustriesHub = () => {
  const industries = [
    {
      icon: Code,
      name: "Technology & Software",
      description: "Connect top tech talent with innovative companies. From startups to Fortune 500.",
      roles: ["Software Engineers", "Product Managers", "DevOps Engineers", "Data Scientists"],
      stats: "500+ active tech positions",
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      icon: Shield,
      name: "Cybersecurity & InfoSec",
      description: "Specialized hub for security professionals. Advanced AI screening for clearance-ready candidates.",
      roles: ["Security Analysts", "Penetration Testers", "SOC Engineers", "Compliance Specialists"],
      stats: "300+ security roles available",
      color: "text-red-600",
      bgColor: "bg-red-100 dark:bg-red-900/20",
      featured: true,
      link: "/cybersecurity",
    },
    {
      icon: Heart,
      name: "Healthcare & Biotech",
      description: "Connecting healthcare professionals with leading medical institutions and biotech companies.",
      roles: ["Clinical Staff", "Healthcare IT", "Biotech Researchers", "Medical Professionals"],
      stats: "250+ healthcare opportunities",
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      icon: Landmark,
      name: "Financial Services",
      description: "Banking, fintech, and investment opportunities with top financial institutions.",
      roles: ["Financial Analysts", "Risk Managers", "Investment Bankers", "Fintech Developers"],
      stats: "400+ finance positions",
      color: "text-yellow-600",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
    },
    {
      icon: Building2,
      name: "Government & Defense",
      description: "Federal, state, and local government positions. Clearance-ready candidate screening.",
      roles: ["Program Managers", "Systems Engineers", "Policy Analysts", "Defense Contractors"],
      stats: "200+ government jobs",
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
    {
      icon: Megaphone,
      name: "Marketing & Creative",
      description: "Creative roles in digital marketing, content creation, and brand management.",
      roles: ["Digital Marketers", "Content Creators", "Designers", "Brand Managers"],
      stats: "150+ creative opportunities",
      color: "text-pink-600",
      bgColor: "bg-pink-100 dark:bg-pink-900/20",
    },
    {
      icon: TrendingUp,
      name: "Sales & Business Development",
      description: "High-growth sales roles across industries. AI-powered candidate assessment for top performers.",
      roles: ["Sales Representatives", "Account Managers", "BDRs", "Revenue Operations"],
      stats: "350+ sales positions",
      color: "text-orange-600",
      bgColor: "bg-orange-100 dark:bg-orange-900/20",
    },
    {
      icon: Wrench,
      name: "Engineering & Manufacturing",
      description: "Engineering roles in mechanical, electrical, civil, and manufacturing operations.",
      roles: ["Mechanical Engineers", "Electrical Engineers", "Manufacturing Ops", "Quality Assurance"],
      stats: "180+ engineering jobs",
      color: "text-teal-600",
      bgColor: "bg-teal-100 dark:bg-teal-900/20",
    },
  ];

  return (
    <Layout>
      <SEO 
        title="Industries - Apply AI"
        description="Explore AI-powered job opportunities across multiple industries including technology, healthcare, finance, cybersecurity, and more."
        structuredData={{
          '@type': 'WebPage',
          name: 'Industries Hub',
          description: 'Job opportunities across multiple industries'
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-background via-accent/10 to-background py-12">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Header */}
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 flex items-center gap-2 w-fit mx-auto">
              <Users className="h-4 w-4" />
              All Industries Welcome
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
              Find Your Next Career Across <span className="text-primary">Any Industry</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Apply AI serves diverse industries with intelligent job matching, AI interviews, 
              and personalized career guidance. Browse opportunities in your field.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/interview">
                <Button size="lg">
                  Start AI Interview
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/jobs">
                <Button size="lg" variant="outline">
                  Browse All Jobs
                </Button>
              </Link>
            </div>
          </div>

          {/* Industries Grid */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {industries.map((industry, index) => {
              const Icon = industry.icon;
              return (
                <Card 
                  key={index}
                  className={`border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg ${
                    industry.featured ? "ring-2 ring-primary/20" : ""
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-4 rounded-lg ${industry.bgColor}`}>
                        <Icon className={`h-8 w-8 ${industry.color}`} />
                      </div>
                      {industry.featured && (
                        <Badge className="bg-primary text-white">
                          Specialized Hub
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-2xl mb-2">{industry.name}</CardTitle>
                    <p className="text-muted-foreground">{industry.description}</p>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-semibold text-foreground mb-2">Common Roles:</p>
                        <div className="flex flex-wrap gap-2">
                          {industry.roles.map((role, roleIndex) => (
                            <Badge key={roleIndex} variant="secondary" className="text-xs">
                              {role}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div className="pt-4 border-t border-border flex items-center justify-between">
                        <span className="text-sm font-medium text-primary">{industry.stats}</span>
                        {industry.link ? (
                          <Link to={industry.link}>
                            <Button variant="outline" size="sm">
                              Explore Hub
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </Link>
                        ) : (
                          <Link to="/jobs">
                            <Button variant="outline" size="sm">
                              View Jobs
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* CTA Section */}
          <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/30">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Don't See Your Industry?
              </h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                We support hundreds of additional specializations and roles. Our AI matching 
                works across all industries to connect you with the right opportunities.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/jobs">
                  <Button size="lg">
                    Browse All Jobs
                  </Button>
                </Link>
                <Link to="/ai-chat">
                  <Button size="lg" variant="outline">
                    Chat with AI Career Advisor
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default IndustriesHub;
