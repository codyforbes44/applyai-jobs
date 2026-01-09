import { SEO } from '@/components/SEO';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Shield, Lock, Eye, Database, Globe, Mail } from 'lucide-react';
import { ResponsiveContainer } from '@/components/ui/responsive';

export default function Privacy() {
  return (
    <>
      <SEO
        title="Privacy Policy"
        description="Learn how Apply AI collects, uses, and protects your personal information. Your privacy and data security are our top priorities."
      />
      <div className="min-h-screen bg-background">
        <ResponsiveContainer maxWidth="lg" padding="md" className="py-8 sm:py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-4">
              <Shield className="h-16 w-16 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">Privacy Policy</h1>
            <p className="text-lg text-muted-foreground">
              Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>

          {/* Introduction */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Our Commitment to Your Privacy
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none dark:prose-invert">
              <p>
                At Apply AI ("we," "our," or "us"), we take your privacy seriously. This Privacy Policy explains how we collect, 
                use, disclose, and safeguard your information when you use our AI-powered job matching and interview platform 
                at applyai.jobs (the "Platform").
              </p>
              <p>
                By using our Platform, you agree to the collection and use of information in accordance with this Privacy Policy. 
                If you do not agree with our policies and practices, please do not use our Platform.
              </p>
            </CardContent>
          </Card>

          {/* Information We Collect */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Information We Collect
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">1. Personal Information</h3>
                <p className="text-muted-foreground mb-2">When you create an account, we collect:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>Full name and email address</li>
                  <li>Password (encrypted and never stored in plain text)</li>
                  <li>User type (job seeker or employer)</li>
                  <li>Profile information (skills, experience, preferences)</li>
                  <li>Resume and application materials</li>
                </ul>
              </div>

              <Separator />

              <div>
                <h3 className="text-lg font-semibold mb-3">2. Interview Data</h3>
                <p className="text-muted-foreground mb-2">During AI-powered interviews, we collect:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>Voice recordings and transcriptions</li>
                  <li>Video recordings (if enabled)</li>
                  <li>Interview responses and performance metrics</li>
                  <li>AI-generated feedback and assessments</li>
                </ul>
              </div>

              <Separator />

              <div>
                <h3 className="text-lg font-semibold mb-3">3. Automatically Collected Information</h3>
                <p className="text-muted-foreground mb-2">When you use our Platform, we automatically collect:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>Device information (type, operating system, browser)</li>
                  <li>IP address and location data</li>
                  <li>Usage data (pages visited, features used, time spent)</li>
                  <li>Cookies and similar tracking technologies</li>
                </ul>
              </div>

              <Separator />

              <div>
                <h3 className="text-lg font-semibold mb-3">4. Third-Party Data</h3>
                <p className="text-muted-foreground mb-2">We may receive information from:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>LinkedIn, Google, or other authentication providers</li>
                  <li>Job boards and ATS integrations</li>
                  <li>Background check and verification services (with consent)</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* How We Use Your Information */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                How We Use Your Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">We use the information we collect to:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Provide, maintain, and improve our Platform services</li>
                <li>Match candidates with relevant job opportunities using AI</li>
                <li>Conduct and evaluate AI-powered interviews</li>
                <li>Generate personalized recommendations and insights</li>
                <li>Communicate with you about your account and services</li>
                <li>Respond to your inquiries and provide customer support</li>
                <li>Detect, prevent, and address security issues or fraud</li>
                <li>Comply with legal obligations and enforce our Terms of Service</li>
                <li>Analyze usage patterns to improve user experience</li>
                <li>Send marketing communications (with your consent)</li>
              </ul>
            </CardContent>
          </Card>

          {/* AI Processing and Third-Party Services */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                AI Processing and Third-Party Services
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Our Platform uses advanced AI services to provide intelligent matching and interview capabilities. 
                Your data may be processed by:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li><strong>OpenAI:</strong> For conversational AI, interview analysis, and natural language processing</li>
                <li><strong>Anthropic (Claude):</strong> For advanced reasoning and content analysis</li>
                <li><strong>ElevenLabs:</strong> For voice synthesis and conversational voice agents</li>
                <li><strong>Supabase:</strong> For secure database storage and authentication</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                These services are bound by strict data processing agreements and comply with applicable privacy regulations. 
                We do not share your data for training AI models without explicit consent.
              </p>
            </CardContent>
          </Card>

          {/* Data Sharing and Disclosure */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Data Sharing and Disclosure</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">We may share your information with:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li><strong>Employers:</strong> When you apply for jobs or participate in their interview process</li>
                <li><strong>Service Providers:</strong> Third-party vendors who assist in Platform operations</li>
                <li><strong>Business Partners:</strong> With your consent, for partnership or integration features</li>
                <li><strong>Legal Authorities:</strong> When required by law or to protect rights and safety</li>
                <li><strong>Business Transfers:</strong> In connection with mergers, acquisitions, or asset sales</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                We never sell your personal information to third parties.
              </p>
            </CardContent>
          </Card>

          {/* Data Security */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Data Security
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                We implement industry-standard security measures to protect your information:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Encryption in transit (TLS/SSL) and at rest (AES-256)</li>
                <li>Multi-factor authentication (MFA) support</li>
                <li>Regular security audits and penetration testing</li>
                <li>SOC 2 compliance monitoring and reporting</li>
                <li>Role-based access controls for internal systems</li>
                <li>Automated anomaly detection and threat monitoring</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                However, no method of transmission over the internet is 100% secure. While we strive to protect your data, 
                we cannot guarantee absolute security.
              </p>
            </CardContent>
          </Card>

          {/* Your Rights and Choices */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Your Rights and Choices</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">Depending on your location, you may have the following rights:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li><strong>Access:</strong> Request a copy of the personal data we hold about you</li>
                <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                <li><strong>Deletion:</strong> Request deletion of your personal data (right to be forgotten)</li>
                <li><strong>Portability:</strong> Receive your data in a machine-readable format</li>
                <li><strong>Objection:</strong> Object to processing of your data for certain purposes</li>
                <li><strong>Withdrawal:</strong> Withdraw consent for data processing at any time</li>
                <li><strong>Opt-Out:</strong> Unsubscribe from marketing communications</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                To exercise these rights, please contact us at <a href="mailto:privacy@aiapply.dev" className="text-primary hover:underline">privacy@aiapply.dev</a>
              </p>
            </CardContent>
          </Card>

          {/* Cookies and Tracking */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Cookies and Tracking Technologies</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                We use cookies and similar technologies to enhance your experience, analyze usage, and provide personalized content:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li><strong>Essential Cookies:</strong> Required for Platform functionality (authentication, security)</li>
                <li><strong>Analytics Cookies:</strong> Help us understand how users interact with our Platform</li>
                <li><strong>Preference Cookies:</strong> Remember your settings and preferences</li>
                <li><strong>Marketing Cookies:</strong> Used to deliver relevant advertisements (with consent)</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                You can control cookie preferences through your browser settings, but disabling certain cookies may limit Platform functionality.
              </p>
            </CardContent>
          </Card>

          {/* Data Retention */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Data Retention</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">We retain your information for as long as necessary to:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Provide services and maintain your account</li>
                <li>Comply with legal, tax, and regulatory requirements</li>
                <li>Resolve disputes and enforce agreements</li>
                <li>Fulfill legitimate business purposes</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                When you delete your account, we will delete or anonymize your personal data within 90 days, 
                except where retention is required by law or for legitimate business needs.
              </p>
            </CardContent>
          </Card>

          {/* International Data Transfers */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>International Data Transfers</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Your information may be transferred to and processed in countries other than your own. 
                We ensure that such transfers comply with applicable data protection laws through appropriate safeguards, 
                including Standard Contractual Clauses (SCCs) approved by the European Commission.
              </p>
            </CardContent>
          </Card>

          {/* Children's Privacy */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Children's Privacy</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Our Platform is not intended for individuals under 18 years of age. We do not knowingly collect personal 
                information from children. If we become aware that we have collected data from a child without parental consent, 
                we will take steps to delete that information promptly.
              </p>
            </CardContent>
          </Card>

          {/* Changes to Privacy Policy */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Changes to This Privacy Policy</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. 
                We will notify you of material changes by email or through a prominent notice on our Platform. 
                Your continued use of the Platform after such changes constitutes acceptance of the updated Privacy Policy.
              </p>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Contact Us
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                If you have questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us:
              </p>
              <div className="space-y-2 text-muted-foreground">
                <p><strong>Email:</strong> <a href="mailto:privacy@aiapply.dev" className="text-primary hover:underline">privacy@aiapply.dev</a></p>
                <p><strong>Support:</strong> <a href="mailto:support@aiapply.dev" className="text-primary hover:underline">support@aiapply.dev</a></p>
                <p><strong>Mailing Address:</strong> Apply AI, Data Protection Officer, [Address to be provided]</p>
              </div>
            </CardContent>
          </Card>

          {/* GDPR/CCPA Specific */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>GDPR and CCPA Compliance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">For European Union Residents (GDPR)</h3>
                <p className="text-muted-foreground">
                  If you are located in the EU/EEA, you have additional rights under the General Data Protection Regulation (GDPR), 
                  including the right to lodge a complaint with your local data protection authority.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">For California Residents (CCPA)</h3>
                <p className="text-muted-foreground mb-2">
                  If you are a California resident, you have specific rights under the California Consumer Privacy Act (CCPA):
                </p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>Right to know what personal information is collected, used, and shared</li>
                  <li>Right to delete personal information held by businesses</li>
                  <li>Right to opt-out of the sale of personal information (we do not sell your data)</li>
                  <li>Right to non-discrimination for exercising your privacy rights</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </ResponsiveContainer>
      </div>
    </>
  );
}
