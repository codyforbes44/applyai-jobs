import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Shield, Lock, Eye, FileCheck, Users, Bell, CheckCircle2, Mail } from "lucide-react";
import { Link } from "react-router-dom";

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
    { name: "SOC 2 Type II", status: "Active Monitoring", color: "default", description: "Continuous security controls and monitoring" },
    { name: "GDPR Compliant", status: "Certified", color: "default", description: "EU data protection compliance" },
    { name: "CCPA Compliant", status: "Certified", color: "default", description: "California privacy protection" },
    { name: "ISO 27001 Aligned", status: "In Progress", color: "secondary", description: "Information security management" },
    { name: "OWASP Top 10", status: "Protected", color: "default", description: "Web application security" },
    { name: "PCI DSS Ready", status: "Compliant", color: "default", description: "Payment security standards" }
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
        <section className="py-20 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 bg-success/10 border border-success/20 rounded-full">
              <Shield className="h-4 w-4 text-success" />
              <span className="text-sm font-medium text-success">Enterprise-Grade Security</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
              Your Security is Our Priority
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              We implement industry-leading security practices, maintain rigorous compliance standards, 
              and put you in control of your data every step of the way.
            </p>

            <div className="flex flex-wrap gap-3 justify-center mb-6">
              {certifications.map((cert) => (
                <Badge 
                  key={cert.name}
                  variant={cert.color === "default" ? "default" : "secondary"}
                  className="px-4 py-2 text-sm"
                >
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  {cert.name}: {cert.status}
                </Badge>
              ))}
            </div>

            <Link to="/certifications">
              <Button variant="outline" size="lg">
                View Detailed Certifications & Audit Reports →
              </Button>
            </Link>
          </div>
        </section>

        {/* Security Pillars */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4 text-foreground">Six Pillars of Security</h2>
              <p className="text-muted-foreground">
                Comprehensive protection across all aspects of our platform
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {securityPillars.map((pillar) => (
                <Card key={pillar.title} className="border-border hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                      <pillar.icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">{pillar.title}</CardTitle>
                    <CardDescription>{pillar.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {pillar.details.map((detail, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Data Protection Practices */}
        <section className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto max-w-4xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4 text-foreground">Data Protection Practices</h2>
              <p className="text-muted-foreground">
                How we keep your information safe and give you control
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="h-5 w-5 text-primary" />
                    Data Encryption
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>All data is encrypted using industry-standard AES-256 encryption at rest and TLS 1.3 in transit.</p>
                  <p>Database backups are encrypted and stored in geographically distributed locations.</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5 text-primary" />
                    Data Retention
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>We retain your data only as long as necessary to provide our services or as required by law.</p>
                  <p>You can request data deletion at any time through your account settings.</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Access Controls
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>Strict role-based access controls ensure that only authorized personnel can access sensitive data.</p>
                  <p>All access is logged and regularly audited for compliance.</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-primary" />
                    Continuous Monitoring
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>24/7 security monitoring with automated threat detection and incident response.</p>
                  <p>Regular penetration testing and vulnerability assessments by third-party experts.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Security FAQ */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-3xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4 text-foreground">Security Questions</h2>
              <p className="text-muted-foreground">
                Common questions about our security practices
              </p>
            </div>

            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Responsible Disclosure */}
        <section className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto max-w-4xl">
            <Card className="border-2 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Mail className="h-6 w-6 text-primary" />
                  Responsible Disclosure
                </CardTitle>
                <CardDescription>
                  Help us keep Apply AI secure
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  We value the security research community and welcome responsible disclosure of security vulnerabilities. 
                  If you've discovered a security issue, please report it to us privately.
                </p>
                
                <div className="bg-accent/50 border border-border rounded-lg p-4 space-y-2">
                  <p className="font-medium text-foreground">To report a security vulnerability:</p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground ml-2">
                    <li>Email us at <a href="mailto:security@applyai.jobs" className="text-primary hover:underline">security@applyai.jobs</a></li>
                    <li>Include detailed steps to reproduce the vulnerability</li>
                    <li>Allow us reasonable time to address the issue before public disclosure</li>
                    <li>Avoid exploiting the vulnerability beyond what's necessary for demonstration</li>
                  </ul>
                </div>

                <p className="text-sm text-muted-foreground">
                  We commit to acknowledging receipt within 48 hours and providing regular updates on resolution progress.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              Have More Security Questions?
            </h2>
            <p className="text-muted-foreground mb-8">
              Our security team is here to help. Reach out with any concerns or questions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg">
                <a href="mailto:security@applyai.jobs">Contact Security Team</a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/privacy">View Privacy Policy</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default SecurityOverview;
