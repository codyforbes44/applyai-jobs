import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Lock, Eye, FileCheck, Users, Bell, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SecurityBadges } from "@/components/common/SecurityBadges";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

export default function SecurityFeatures() {
  const features = [
    {
      icon: Lock,
      title: "End-to-End Encryption",
      description: "All data encrypted in transit and at rest",
      details: [
        "TLS 1.3 for all data in transit",
        "AES-256 encryption for data at rest",
        "Encrypted database backups",
        "Secure key management"
      ]
    },
    {
      icon: Shield,
      title: "Multi-Factor Authentication",
      description: "Enhanced account security with MFA",
      details: [
        "Time-based one-time passwords",
        "SMS verification options",
        "Secure session management",
        "Automated suspicious activity logout"
      ]
    },
    {
      icon: FileCheck,
      title: "Compliance & Standards",
      description: "Meeting industry security standards",
      details: [
        "SOC 2 Type II monitoring",
        "GDPR compliance",
        "CCPA compliance",
        "Regular security audits"
      ]
    },
    {
      icon: Eye,
      title: "AI Data Protection",
      description: "Your data stays yours",
      details: [
        "No AI model training on user data",
        "Data processing agreements",
        "Transparent AI usage policies",
        "User control over AI interactions"
      ]
    },
    {
      icon: Users,
      title: "Access Controls",
      description: "Role-based permissions and least privilege",
      details: [
        "Granular role-based access control",
        "Least privilege enforcement",
        "Regular access reviews",
        "Admin activity logging"
      ]
    },
    {
      icon: Bell,
      title: "24/7 Security Monitoring",
      description: "Continuous threat detection",
      details: [
        "Real-time security monitoring",
        "Automated threat detection",
        "Incident response protocols",
        "Regular vulnerability assessments"
      ]
    }
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-background via-muted/30 to-background">
      <ResponsiveContainer maxWidth="lg" padding="md">
        <div className="text-center mb-8 sm:mb-10 lg:mb-12">
          <div className="inline-flex items-center gap-2 mb-4 sm:mb-6 px-3 sm:px-4 py-1.5 sm:py-2 bg-success/10 border border-success/20 rounded-full">
            <Shield className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-success" />
            <span className="text-xs sm:text-sm font-medium text-success">Enterprise-Grade Security</span>
          </div>
          
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            className="font-bold mb-3 sm:mb-4 text-foreground"
          >
            Security You Can Trust
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', desktop: 'lg' }}
            className="text-muted-foreground max-w-2xl mx-auto mb-6 sm:mb-8"
          >
            Your data security is our top priority. We implement industry-leading practices, maintain rigorous compliance standards, and give you complete control.
          </ResponsiveText>

          <SecurityBadges variant="compact" className="justify-center mb-4 sm:mb-6" />
        </div>

        <ResponsiveGrid
          cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }}
          gap="md"
          className="mb-8 sm:mb-12"
        >
          {features.map((feature) => (
            <Card key={feature.title} className="border-border hover:shadow-lg transition-shadow">
              <CardHeader className="pb-2 sm:pb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-3 sm:mb-4">
                  <feature.icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                </div>
                <CardTitle className="text-base sm:text-lg">{feature.title}</CardTitle>
                <CardDescription className="text-xs sm:text-sm">{feature.description}</CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-muted-foreground">
                  {feature.details.map((detail, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-primary mt-0.5 sm:mt-1">•</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </ResponsiveGrid>

        {/* Enhanced CTA */}
        <div className="text-center mt-10 sm:mt-16">
          <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10 max-w-2xl mx-auto">
            <CardContent className="py-6 sm:py-8 px-4 sm:px-8">
              <ResponsiveText
                as="h3"
                size={{ mobile: 'xl', desktop: '2xl' }}
                className="font-bold mb-2 sm:mb-3 text-foreground"
              >
                Want to Learn More About Our Security?
              </ResponsiveText>
              <p className="text-sm sm:text-base text-muted-foreground mb-4 sm:mb-6">
                Explore our comprehensive security overview, compliance certifications, and data protection practices.
              </p>
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link to="/security-overview" className="inline-flex items-center gap-2">
                  View Full Security Overview
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </ResponsiveContainer>
    </section>
  );
}
