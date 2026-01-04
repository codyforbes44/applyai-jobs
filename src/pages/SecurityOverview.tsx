import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Shield, Lock, Eye, FileCheck, Users, Bell, CheckCircle2, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText, ResponsiveStack } from "@/components/ui/responsive";

const SecurityOverview = () => {
  const securityPillars = [
    {
      icon: Lock,
      title: "End-to-End Encryption",
      description: "All data encrypted in transit and at rest",
      details: [
        "TLS 1.3 for all data in transit",
        "AES-256 encryption for data at rest",
        "Encrypted database backups",
        "Secure key management systems"
      ]
    },
    {
      icon: Shield,
      title: "Multi-Factor Authentication",
      description: "Enhanced account security with MFA support",
      details: [
        "Time-based one-time passwords (TOTP)",
        "SMS verification options",
        "Secure session management",
        "Automated logout on suspicious activity"
      ]
    },
    {
      icon: FileCheck,
      title: "Compliance & Standards",
      description: "Meeting industry security standards",
      details: [
        "SOC 2 Type II monitoring and controls",
        "GDPR compliance for EU data protection",
        "CCPA compliance for California residents",
        "Regular third-party security audits"
      ]
    },
    {
      icon: Eye,
      title: "AI Data Protection",
      description: "Your data stays yours",
      details: [
        "No AI model training on user data",
        "Data processing agreements in place",
        "Transparent AI usage policies",
        "User control over AI interactions"
      ]
    },
    {
      icon: Users,
      title: "Access Controls",
      description: "Role-based permissions and least privilege",
      details: [
        "Granular role-based access control (RBAC)",
        "Principle of least privilege enforcement",
        "Regular access reviews",
        "Admin activity logging and monitoring"
      ]
    },
    {
      icon: Bell,
      title: "24/7 Security Monitoring",
      description: "Continuous threat detection and response",
      details: [
        "Real-time security event monitoring",
        "Automated threat detection systems",
        "Incident response protocols",
        "Regular vulnerability assessments"
      ]
    }
  ];

  const certifications = [
    { name: "SOC 2 Type II", status: "In Progress", color: "warning" },
    { name: "GDPR Compliant", status: "Active", color: "success" },
    { name: "CCPA Compliant", status: "Active", color: "success" },
    { name: "ISO 27001", status: "Planned", color: "muted" }
  ];

  const faqs = [
    {
      question: "How is my personal data protected?",
      answer: "All personal data is encrypted at rest using AES-256 encryption and in transit using TLS 1.3. We implement strict access controls, regular security audits, and comply with GDPR and CCPA regulations to ensure your data remains private and secure."
    },
    {
      question: "Do you use my interview data to train AI models?",
      answer: "No. We never use your interview data, recordings, or personal information to train AI models. Your data is used solely to provide you with our services and is protected under our data processing agreements."
    },
    {
      question: "What happens to my data if I delete my account?",
      answer: "Upon account deletion, we permanently remove all your personal data within 30 days, in accordance with our data retention policy and legal requirements. Some anonymized, aggregated analytics may be retained for service improvement."
    },
    {
      question: "How do you handle data breaches?",
      answer: "We have a comprehensive incident response plan. In the unlikely event of a data breach, we will notify affected users within 72 hours, provide details about the incident, and outline remediation steps. We also notify relevant authorities as required by law."
    },
    {
      question: "Is my payment information secure?",
      answer: "Yes. We do not store credit card information on our servers. All payment processing is handled by PCI-DSS compliant payment processors with industry-standard security measures."
    },
    {
      question: "Can employers see my interview recordings?",
      answer: "Employers only receive access to interview results and assessments after you've explicitly applied to their positions. You maintain control over which employers can view your information, and you can revoke access at any time."
    }
  ];

  return (
    <Layout>
      <SEO 
        title="Security & Compliance - SOC 2, MFA, Background Checks | Apply AI" 
        description="Comprehensive security documentation: SOC 2 Type II, MFA verification, background screening, KBA authentication, and anti-deepfake measures."
        ogImage="/og-image-apply-ai-v3-security.png"
        structuredData={{
          '@type': 'WebPage',
          name: 'Security & Compliance Documentation',
          description: 'Complete security protocol and compliance certification details',
          about: {
            '@type': 'SecurityAction',
            name: '7-Step Security Protocol',
            description: 'Multi-layered security verification process',
            potentialAction: [
              {
                '@type': 'AuthenticateAction',
                name: 'MFA Verification',
                description: '6-digit code verification via email/SMS'
              },
              {
                '@type': 'AssessAction',
                name: 'Background Check',
                description: 'Comprehensive ID and education verification'
              },
              {
                '@type': 'AuthenticateAction',
                name: 'Knowledge-Based Authentication',
                description: 'Personal questions to prevent impersonation'
              }
            ]
          }
        }}
      />
      
      <div className="min-h-screen bg-gradient-to-b from-background via-accent/20 to-background">
        {/* Hero Section */}
        <section className="py-12 sm:py-16 md:py-20">
          <ResponsiveContainer maxWidth="lg" padding="md" className="text-center">
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 bg-success/10 border border-success/20 rounded-full">
              <Shield className="h-4 w-4 text-success" />
              <span className="text-xs sm:text-sm font-medium text-success">Enterprise-Grade Security</span>
            </div>
            
            <ResponsiveText
              as="h1"
              size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="mb-4 sm:mb-6 text-foreground"
            >
              Your Security is Our Priority
            </ResponsiveText>
            
            <ResponsiveText
              size={{ mobile: 'base', tabletPortrait: 'lg', desktop: 'xl' }}
              align={{ mobile: 'center' }}
              className="text-muted-foreground mb-6 sm:mb-8 max-w-2xl mx-auto"
            >
              We implement industry-leading security practices, maintain rigorous compliance standards, 
              and put you in control of your data every step of the way.
            </ResponsiveText>

            <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
              {certifications.map((cert) => (
                <Badge 
                  key={cert.name}
                  variant={cert.color === "success" ? "default" : cert.color === "warning" ? "secondary" : "outline"}
                  className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm"
                >
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  {cert.name}
                </Badge>
              ))}
            </div>
          </ResponsiveContainer>
        </section>

        {/* Security Pillars */}
        <section className="py-12 sm:py-16">
          <ResponsiveContainer maxWidth="xl" padding="md">
            <div className="text-center mb-8 sm:mb-12">
              <ResponsiveText
                as="h2"
                size={{ mobile: '2xl', tabletPortrait: '3xl' }}
                weight="bold"
                align={{ mobile: 'center' }}
                className="mb-4 text-foreground"
              >
                Six Pillars of Security
              </ResponsiveText>
              <p className="text-sm sm:text-base text-muted-foreground">
                Comprehensive protection across all aspects of our platform
              </p>
            </div>

            <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }} gap="md">
              {securityPillars.map((pillar) => (
                <Card key={pillar.title} className="border-border hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                      <pillar.icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg sm:text-xl">{pillar.title}</CardTitle>
                    <CardDescription className="text-sm">{pillar.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {pillar.details.map((detail, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </ResponsiveGrid>
          </ResponsiveContainer>
        </section>

        {/* Data Protection Practices */}
        <section className="py-12 sm:py-16 bg-muted/30">
          <ResponsiveContainer maxWidth="lg" padding="md">
            <div className="text-center mb-8 sm:mb-12">
              <ResponsiveText
                as="h2"
                size={{ mobile: '2xl', tabletPortrait: '3xl' }}
                weight="bold"
                align={{ mobile: 'center' }}
                className="mb-4 text-foreground"
              >
                Data Protection Practices
              </ResponsiveText>
              <p className="text-sm sm:text-base text-muted-foreground">
                How we keep your information safe and give you control
              </p>
            </div>

            <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2 }} gap="md">
              {[
                { icon: Lock, title: "Data Encryption", content: ["All data is encrypted using industry-standard AES-256 encryption at rest and TLS 1.3 in transit.", "Database backups are encrypted and stored in geographically distributed locations."] },
                { icon: Eye, title: "Data Retention", content: ["We retain your data only as long as necessary to provide our services or as required by law.", "You can request data deletion at any time through your account settings."] },
                { icon: Users, title: "Access Controls", content: ["Strict role-based access controls ensure that only authorized personnel can access sensitive data.", "All access is logged and regularly audited for compliance."] },
                { icon: Bell, title: "Continuous Monitoring", content: ["24/7 security monitoring with automated threat detection and incident response.", "Regular penetration testing and vulnerability assessments by third-party experts."] },
              ].map((item, idx) => (
                <Card key={idx}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                      <item.icon className="h-5 w-5 text-primary" />
                      {item.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs sm:text-sm text-muted-foreground">
                    {item.content.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </ResponsiveGrid>
          </ResponsiveContainer>
        </section>

        {/* Security FAQ */}
        <section className="py-12 sm:py-16">
          <ResponsiveContainer maxWidth="md" padding="md">
            <div className="text-center mb-8 sm:mb-12">
              <ResponsiveText
                as="h2"
                size={{ mobile: '2xl', tabletPortrait: '3xl' }}
                weight="bold"
                align={{ mobile: 'center' }}
                className="mb-4 text-foreground"
              >
                Security Questions
              </ResponsiveText>
              <p className="text-sm sm:text-base text-muted-foreground">
                Common questions about our security practices
              </p>
            </div>

            <Accordion type="single" collapsible className="w-full space-y-3">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="border rounded-lg px-4">
                  <AccordionTrigger className="text-left text-sm sm:text-base min-h-[56px]">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-xs sm:text-sm text-muted-foreground pb-4">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </ResponsiveContainer>
        </section>

        {/* Responsible Disclosure */}
        <section className="py-12 sm:py-16 bg-muted/30">
          <ResponsiveContainer maxWidth="lg" padding="md">
            <Card className="border-2 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                  <Mail className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  Responsible Disclosure
                </CardTitle>
                <CardDescription className="text-sm">
                  Help us keep Apply AI secure
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm sm:text-base text-muted-foreground">
                  We value the security research community and welcome responsible disclosure of security vulnerabilities. 
                  If you've discovered a security issue, please report it to us privately.
                </p>
                
                <div className="bg-accent/50 border border-border rounded-lg p-4 space-y-2">
                  <p className="font-medium text-sm sm:text-base text-foreground">To report a security vulnerability:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-muted-foreground ml-2">
                    <li>Email us at <a href="mailto:security@applyai.jobs" className="text-primary hover:underline">security@applyai.jobs</a></li>
                    <li>Include detailed steps to reproduce the vulnerability</li>
                    <li>Allow us reasonable time to address the issue before public disclosure</li>
                    <li>Avoid exploiting the vulnerability beyond what's necessary for demonstration</li>
                  </ul>
                </div>

                <p className="text-xs sm:text-sm text-muted-foreground">
                  We commit to acknowledging receipt within 48 hours and providing regular updates on resolution progress.
                </p>
              </CardContent>
            </Card>
          </ResponsiveContainer>
        </section>

        {/* CTA Section */}
        <section className="py-12 sm:py-16">
          <ResponsiveContainer maxWidth="md" padding="md" className="text-center">
            <ResponsiveText
              as="h2"
              size={{ mobile: '2xl', tabletPortrait: '3xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="mb-4 text-foreground"
            >
              Have More Security Questions?
            </ResponsiveText>
            <p className="text-sm sm:text-base text-muted-foreground mb-6 sm:mb-8">
              Our security team is here to help. Reach out with any concerns or questions.
            </p>
            <ResponsiveStack direction={{ mobile: 'col', tabletPortrait: 'row' }} gap="sm" justify="center">
              <Button asChild size="lg" className="min-h-[48px] w-full sm:w-auto">
                <a href="mailto:security@applyai.jobs">Contact Security Team</a>
              </Button>
              <Button asChild variant="outline" size="lg" className="min-h-[48px] w-full sm:w-auto">
                <Link to="/privacy">View Privacy Policy</Link>
              </Button>
            </ResponsiveStack>
          </ResponsiveContainer>
        </section>
      </div>
    </Layout>
  );
};

export default SecurityOverview;
