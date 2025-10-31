import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, Lock, Eye, FileCheck, Users, Bell, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SecurityBadges } from "@/components/common/SecurityBadges";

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
    <section className="py-20 px-4 bg-gradient-to-b from-background via-muted/30 to-background">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 bg-success/10 border border-success/20 rounded-full">
            <Shield className="h-4 w-4 text-success" />
            <span className="text-sm font-medium text-success">Enterprise-Grade Security</span>
          </div>
          
          <h2 className="text-4xl font-bold mb-4 text-foreground">Security You Can Trust</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Your data security is our top priority. We implement industry-leading practices, maintain rigorous compliance standards, and give you complete control.
          </p>

          <SecurityBadges variant="compact" className="justify-center mb-6" />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {features.map((feature) => (
            <Card key={feature.title} className="border-border hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {feature.details.map((detail, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Enhanced CTA */}
        <div className="text-center mt-16">
          <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10 max-w-2xl mx-auto">
            <CardContent className="pt-8 pb-8">
              <h3 className="text-2xl font-bold mb-3 text-foreground">
                Want to Learn More About Our Security?
              </h3>
              <p className="text-muted-foreground mb-6">
                Explore our comprehensive security overview, compliance certifications, and data protection practices.
              </p>
              <Button asChild size="lg">
                <Link to="/security-overview" className="inline-flex items-center gap-2">
                  View Full Security Overview
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
