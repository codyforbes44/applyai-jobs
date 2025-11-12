import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Lock, CheckCircle, Award, FileCheck, Globe } from "lucide-react";

export default function Certifications() {
  const breadcrumbs = [
    { label: "Home", url: "https://applyai.jobs" },
    { label: "Certifications", url: "https://applyai.jobs/certifications" }
  ];

  const certifications = [
    {
      name: "SOC 2 Type II Compliant",
      icon: Shield,
      status: "Active Monitoring",
      description: "Independent audit of our security controls, policies, and procedures ensuring data protection and privacy.",
      details: [
        "Annual third-party audits",
        "Continuous security monitoring",
        "Incident response procedures",
        "Access control management",
        "Data encryption standards"
      ]
    },
    {
      name: "GDPR Compliant",
      icon: Globe,
      status: "Certified",
      description: "Full compliance with European data protection regulations, ensuring user privacy rights and data sovereignty.",
      details: [
        "Right to be forgotten",
        "Data portability",
        "Consent management",
        "Data processing agreements",
        "EU data residency options"
      ]
    },
    {
      name: "CCPA Compliant",
      icon: FileCheck,
      status: "Certified",
      description: "California Consumer Privacy Act compliance protecting user data rights and transparency.",
      details: [
        "Data disclosure rights",
        "Opt-out mechanisms",
        "Non-discrimination policies",
        "Third-party data sharing controls",
        "Privacy policy transparency"
      ]
    },
    {
      name: "ISO 27001 Aligned",
      icon: Lock,
      status: "In Progress",
      description: "International standard for information security management systems implementation.",
      details: [
        "Risk assessment framework",
        "Security policy documentation",
        "Asset management",
        "Supplier security",
        "Business continuity planning"
      ]
    },
    {
      name: "OWASP Top 10 Protection",
      icon: CheckCircle,
      status: "Implemented",
      description: "Protection against the most critical web application security risks.",
      details: [
        "SQL injection prevention",
        "XSS attack mitigation",
        "Authentication security",
        "Sensitive data exposure prevention",
        "Security misconfiguration hardening"
      ]
    },
    {
      name: "PCI DSS Ready",
      icon: Award,
      status: "Compliant",
      description: "Payment Card Industry Data Security Standard compliance for secure payment processing.",
      details: [
        "Secure payment gateway integration",
        "Encrypted transmission",
        "Access control measures",
        "Network security monitoring",
        "Regular security testing"
      ]
    }
  ];

  return (
    <>
      <SEO
        title="Security Certifications - Apply AI Trust & Compliance"
        description="View Apply AI's security certifications including SOC 2 Type II, GDPR, CCPA compliance, ISO 27001 alignment, and OWASP Top 10 protection. Bank-level security for AI hiring."
        keywords={["SOC 2 certified", "GDPR compliant", "CCPA compliant", "ISO 27001", "security certifications", "trust badges", "compliance"]}
        breadcrumbs={breadcrumbs}
        canonical="https://applyai.jobs/certifications"
      />

      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <Award className="w-16 h-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl font-bold mb-4">Security Certifications & Compliance</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Apply AI maintains the highest security standards through continuous monitoring, 
              third-party audits, and compliance with international regulations.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-16">
            {certifications.map((cert, idx) => {
              const Icon = cert.icon;
              return (
                <Card key={idx} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Icon className="w-8 h-8 text-primary" />
                      <Badge variant={cert.status === "Active Monitoring" ? "default" : "secondary"}>
                        {cert.status}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl">{cert.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">{cert.description}</p>
                    <ul className="space-y-2">
                      {cert.details.map((detail, detailIdx) => (
                        <li key={detailIdx} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="max-w-4xl mx-auto">
            <CardHeader>
              <CardTitle>Security Audit Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                We maintain transparency through regular third-party security audits and compliance assessments.
              </p>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg">
                  <div>
                    <p className="font-medium">SOC 2 Type II Audit Report</p>
                    <p className="text-sm text-muted-foreground">Last updated: Q4 2024</p>
                  </div>
                  <Badge>Available to Enterprise</Badge>
                </div>
                <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg">
                  <div>
                    <p className="font-medium">Penetration Testing Report</p>
                    <p className="text-sm text-muted-foreground">Last conducted: November 2024</p>
                  </div>
                  <Badge variant="secondary">Under NDA</Badge>
                </div>
                <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg">
                  <div>
                    <p className="font-medium">GDPR Data Protection Assessment</p>
                    <p className="text-sm text-muted-foreground">Last reviewed: November 2024</p>
                  </div>
                  <Badge>Public</Badge>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-6">
                Enterprise customers can request full audit reports. Contact{" "}
                <a href="mailto:security@aiapply.dev" className="text-primary hover:underline">
                  security@aiapply.dev
                </a>{" "}
                for access.
              </p>
            </CardContent>
          </Card>

          <div className="text-center mt-12">
            <p className="text-muted-foreground mb-4">
              Learn more about our security measures
            </p>
            <a
              href="/security"
              className="text-primary hover:underline font-medium"
            >
              View Security Overview →
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
