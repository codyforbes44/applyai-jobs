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
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText, ResponsiveStack } from "@/components/ui/responsive";

const IndustriesHub = () => {
  const industries = [
    {
      icon: Code,
      name: "Technology & Software",
      description: "Connect top tech talent with innovative companies. From startups to Fortune 500.",
      roles: ["Software Engineers", "Product Managers", "DevOps Engineers", "Data Scientists"],
      stats: "Active tech positions",
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      icon: Shield,
      name: "Cybersecurity & InfoSec",
      description: "Specialized hub for security professionals. Advanced AI screening for clearance-ready candidates.",
      roles: ["Security Analysts", "Penetration Testers", "SOC Engineers", "Compliance Specialists"],
      stats: "Security roles available",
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
      stats: "Healthcare opportunities",
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      icon: Landmark,
      name: "Financial Services",
      description: "Banking, fintech, and investment opportunities with top financial institutions.",
      roles: ["Financial Analysts", "Risk Managers", "Investment Bankers", "Fintech Developers"],
      stats: "Finance positions",
      color: "text-yellow-600",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
    },
    {
      icon: Building2,
      name: "Government & Defense",
      description: "Federal, state, and local government positions. Clearance-ready candidate screening.",
      roles: ["Program Managers", "Systems Engineers", "Policy Analysts", "Defense Contractors"],
      stats: "Government jobs",
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
    {
      icon: Megaphone,
      name: "Marketing & Creative",
      description: "Creative roles in digital marketing, content creation, and brand management.",
      roles: ["Digital Marketers", "Content Creators", "Designers", "Brand Managers"],
      stats: "Creative opportunities",
      color: "text-pink-600",
      bgColor: "bg-pink-100 dark:bg-pink-900/20",
    },
    {
      icon: TrendingUp,
      name: "Sales & Business Development",
      description: "High-growth sales roles across industries. AI-powered candidate assessment for top performers.",
      roles: ["Sales Representatives", "Account Managers", "BDRs", "Revenue Operations"],
      stats: "Sales positions",
      color: "text-orange-600",
      bgColor: "bg-orange-100 dark:bg-orange-900/20",
    },
    {
      icon: Wrench,
      name: "Engineering & Manufacturing",
      description: "Engineering roles in mechanical, electrical, civil, and manufacturing operations.",
      roles: ["Mechanical Engineers", "Electrical Engineers", "Manufacturing Ops", "Quality Assurance"],
      stats: "Engineering jobs",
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

      <div className="min-h-screen bg-gradient-to-br from-background via-accent/10 to-background py-8 sm:py-12">
        <ResponsiveContainer maxWidth="xl" padding="md">
          {/* Header */}
          <div className="text-center mb-10 sm:mb-16">
            <Badge variant="secondary" className="mb-4 flex items-center gap-2 w-fit mx-auto">
              <Users className="h-4 w-4" />
              All Industries Welcome
            </Badge>
            <ResponsiveText
              as="h1"
              size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="mb-4 sm:mb-6 text-foreground"
            >
              Find Your Next Career Across <span className="text-primary">Any Industry</span>
            </ResponsiveText>
            <ResponsiveText
              size={{ mobile: 'base', tabletPortrait: 'lg', desktop: 'xl' }}
              align={{ mobile: 'center' }}
              className="text-muted-foreground max-w-3xl mx-auto mb-6 sm:mb-8"
            >
              Apply AI serves diverse industries with intelligent job matching, AI interviews, 
              and personalized career guidance. Browse opportunities in your field.
            </ResponsiveText>
            <ResponsiveStack direction={{ mobile: 'col', tabletPortrait: 'row' }} gap="sm" justify="center">
              <Button asChild size="lg" className="min-h-[48px] w-full sm:w-auto">
                <Link to="/interview">
                  Start AI Interview
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="min-h-[48px] w-full sm:w-auto">
                <Link to="/jobs">Browse All Jobs</Link>
              </Button>
            </ResponsiveStack>
          </div>

          {/* Industries Grid */}
          <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2 }} gap="md" className="mb-10 sm:mb-16">
            {industries.map((industry, index) => {
              const Icon = industry.icon;
              return (
                <Card 
                  key={index}
                  className={`border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg active:scale-[0.98] ${
                    industry.featured ? "ring-2 ring-primary/20" : ""
                  }`}
                >
                  <CardHeader className="p-4 sm:p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 sm:p-4 rounded-lg ${industry.bgColor}`}>
                        <Icon className={`h-6 w-6 sm:h-8 sm:w-8 ${industry.color}`} />
                      </div>
                      {industry.featured && (
                        <Badge className="bg-primary text-white text-xs">
                          Specialized Hub
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-lg sm:text-2xl mb-2">{industry.name}</CardTitle>
                    <p className="text-sm sm:text-base text-muted-foreground">{industry.description}</p>
                  </CardHeader>
                  
                  <CardContent className="p-4 sm:p-6 pt-0">
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs sm:text-sm font-semibold text-foreground mb-2">Common Roles:</p>
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {industry.roles.map((role, roleIndex) => (
                            <Badge key={roleIndex} variant="secondary" className="text-[10px] sm:text-xs">
                              {role}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div className="pt-4 border-t border-border flex items-center justify-between">
                        <span className="text-xs sm:text-sm font-medium text-primary">{industry.stats}</span>
                        {industry.link ? (
                          <Button asChild variant="outline" size="sm" className="min-h-[44px]">
                            <Link to={industry.link}>
                              Explore Hub
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                          </Button>
                        ) : (
                          <Button asChild variant="outline" size="sm" className="min-h-[44px]">
                            <Link to="/jobs">
                              View Jobs
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </ResponsiveGrid>

          {/* CTA Section */}
          <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/30">
            <CardContent className="p-6 sm:p-12 text-center">
              <ResponsiveText
                as="h2"
                size={{ mobile: '2xl', tabletPortrait: '3xl' }}
                weight="bold"
                align={{ mobile: 'center' }}
                className="text-foreground mb-4"
              >
                Don't See Your Industry?
              </ResponsiveText>
              <ResponsiveText
                size={{ mobile: 'base', desktop: 'lg' }}
                align={{ mobile: 'center' }}
                className="text-muted-foreground mb-6 sm:mb-8 max-w-2xl mx-auto"
              >
                We support hundreds of additional specializations and roles. Our AI matching 
                works across all industries to connect you with the right opportunities.
              </ResponsiveText>
              <ResponsiveStack direction={{ mobile: 'col', tabletPortrait: 'row' }} gap="sm" justify="center">
                <Button asChild size="lg" className="min-h-[48px] w-full sm:w-auto">
                  <Link to="/jobs">Browse All Jobs</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="min-h-[48px] w-full sm:w-auto">
                  <Link to="/guide">Career Guidance</Link>
                </Button>
              </ResponsiveStack>
            </CardContent>
          </Card>
        </ResponsiveContainer>
      </div>
    </Layout>
  );
};

export default IndustriesHub;
