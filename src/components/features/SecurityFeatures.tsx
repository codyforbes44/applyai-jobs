import { Card, CardContent } from "@/components/ui/card";
import { Shield, Lock, Eye, Database, FileCheck, Server, UserCheck, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function SecurityFeatures() {
  const certifications = [
    { name: "SOC 2 Type II", status: "Certified" },
    { name: "GDPR Compliant", status: "Verified" },
    { name: "ISO 27001", status: "In Progress" },
    { name: "CCPA Ready", status: "Compliant" }
  ];

  const features = [
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Bank-level encryption for all data in transit and at rest",
      details: "AES-256 encryption, TLS 1.3, zero-trust architecture"
    },
    {
      icon: Lock,
      title: "Access Control",
      description: "Role-based permissions with multi-factor authentication",
      details: "SSO support, audit logs, session management"
    },
    {
      icon: Eye,
      title: "Privacy First",
      description: "Your data is yours. We never sell or share personal information",
      details: "GDPR compliant, right to deletion, data portability"
    },
    {
      icon: Database,
      title: "Secure Storage",
      description: "Redundant backups with point-in-time recovery",
      details: "Daily backups, geo-redundancy, 99.99% uptime SLA"
    },
    {
      icon: FileCheck,
      title: "Audit Trails",
      description: "Complete activity logs for compliance and security",
      details: "Immutable logs, real-time monitoring, breach detection"
    },
    {
      icon: Server,
      title: "Infrastructure",
      description: "Hosted on secure, SOC 2 certified cloud infrastructure",
      details: "AWS/Supabase, DDoS protection, auto-scaling"
    },
    {
      icon: UserCheck,
      title: "Identity Verification",
      description: "Advanced verification to prevent fraud and impersonation",
      details: "Email verification, phone validation, document checks"
    },
    {
      icon: AlertTriangle,
      title: "Threat Detection",
      description: "AI-powered monitoring for suspicious activity",
      details: "Anomaly detection, rate limiting, IP blocking"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-background via-secondary/5 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 animate-fade-in">
          <Badge variant="outline" className="mb-4 px-4 py-2 border-green-500/30 text-green-600">
            <Shield className="h-4 w-4 mr-2" />
            Enterprise-Grade Security
          </Badge>
          
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Your Trust is Our Priority
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            We implement industry-leading security measures to protect your data and privacy
          </p>
          
          {/* Certifications */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {certifications.map((cert, idx) => (
              <div 
                key={idx}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-background border border-primary/20"
              >
                <FileCheck className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">{cert.name}</span>
                <Badge variant="secondary" className="text-xs">{cert.status}</Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <Card 
              key={idx}
              className="group hover:shadow-lg transition-all duration-300 hover:scale-105 animate-fade-in border-primary/10 hover:border-green-500/30"
              style={{ animationDelay: `${idx * 70}ms` }}
            >
              <CardContent className="p-6">
                <div className="mb-4">
                  <div className="p-3 rounded-lg bg-green-500/10 group-hover:bg-green-500/20 transition-colors inline-block">
                    <feature.icon className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                
                <p className="text-sm text-muted-foreground mb-3">
                  {feature.description}
                </p>
                
                <p className="text-xs text-muted-foreground/70">
                  {feature.details}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
