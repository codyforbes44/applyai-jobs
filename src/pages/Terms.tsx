import { SEO } from '@/components/SEO';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { FileText, AlertTriangle, Scale, Users, CreditCard, Shield } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ResponsiveContainer } from '@/components/ui/responsive';

export default function Terms() {
  return (
    <>
      <SEO
        title="Terms of Service"
        description="Read Apply AI's Terms of Service to understand the rules and guidelines for using our AI-powered job matching and interview platform."
      />
      <div className="min-h-screen bg-background">
        <ResponsiveContainer maxWidth="lg" padding="md" className="py-8 sm:py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-4">
              <FileText className="h-16 w-16 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">Terms of Service</h1>
            <p className="text-lg text-muted-foreground">
              Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>

          {/* Important Notice */}
          <Alert className="mb-8">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Important:</strong> Please read these Terms of Service carefully before using Apply AI. 
              By accessing or using our Platform, you agree to be bound by these terms.
            </AlertDescription>
          </Alert>

          {/* Agreement to Terms */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="h-5 w-5" />
                Agreement to Terms
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none dark:prose-invert">
              <p>
                These Terms of Service ("Terms") constitute a legally binding agreement between you ("User," "you," or "your") 
                and Apply AI ("Company," "we," "us," or "our") concerning your access to and use of the applyai.jobs website 
                and our AI-powered job matching and interview platform (collectively, the "Platform").
              </p>
              <p>
                <strong>By creating an account, accessing, or using the Platform, you agree to comply with and be bound by these Terms. 
                If you do not agree to these Terms, you must not access or use the Platform.</strong>
              </p>
            </CardContent>
          </Card>

          {/* Platform Description */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Platform Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">Apply AI provides:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li><strong>For Job Seekers:</strong> AI-powered job matching, interview preparation, mock interviews, 
                    personalized recommendations, and career development tools</li>
                <li><strong>For Employers:</strong> Candidate screening, AI-powered interviews, talent matching, 
                    ATS integrations, and recruitment workflow automation</li>
              </ul>
            </CardContent>
          </Card>

          {/* Eligibility */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Eligibility and Account Requirements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Age Requirements</h3>
                <p className="text-muted-foreground">
                  You must be at least 18 years old to use the Platform. By creating an account, you represent and warrant 
                  that you meet this age requirement.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Account Registration</h3>
                <p className="text-muted-foreground mb-2">To use certain features, you must:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>Provide accurate, complete, and current information</li>
                  <li>Maintain and promptly update your account information</li>
                  <li>Maintain the security of your password</li>
                  <li>Accept responsibility for all activities under your account</li>
                  <li>Notify us immediately of any unauthorized access</li>
                </ul>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Account Termination</h3>
                <p className="text-muted-foreground">
                  We reserve the right to suspend or terminate accounts that violate these Terms, engage in fraudulent activity, 
                  or misuse the Platform.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* User Responsibilities */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>User Responsibilities and Prohibited Conduct</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">You agree NOT to:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Provide false, misleading, or inaccurate information</li>
                <li>Impersonate any person or entity</li>
                <li>Use automated systems (bots, scrapers) without permission</li>
                <li>Attempt to bypass security measures or access unauthorized areas</li>
                <li>Upload malicious code, viruses, or harmful software</li>
                <li>Harass, abuse, or harm other users</li>
                <li>Violate any applicable laws or regulations</li>
                <li>Infringe on intellectual property rights</li>
                <li>Reverse engineer or attempt to extract source code</li>
                <li>Use the Platform for any illegal or unauthorized purpose</li>
                <li>Share or resell access to the Platform without authorization</li>
              </ul>
            </CardContent>
          </Card>

          {/* Job Seeker Specific Terms */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Job Seeker Specific Terms</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Profile and Application Accuracy</h3>
                <p className="text-muted-foreground">
                  You represent that all information in your profile, resume, and applications is truthful and accurate. 
                  False information may result in account termination and disqualification from opportunities.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Interview Conduct</h3>
                <p className="text-muted-foreground mb-2">During AI-powered interviews, you agree to:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>Participate honestly without third-party assistance</li>
                  <li>Not record or share interview questions without permission</li>
                  <li>Respect the confidentiality of employer-specific information</li>
                  <li>Allow voice and/or video recording as required for interview evaluation</li>
                </ul>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">No Employment Guarantee</h3>
                <p className="text-muted-foreground">
                  Apply AI provides tools and connections but does not guarantee employment, interviews, or specific outcomes. 
                  Final hiring decisions rest with employers.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Employer Specific Terms */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Employer Specific Terms</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Job Posting Requirements</h3>
                <p className="text-muted-foreground mb-2">Employers agree to:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>Post only legitimate, lawful job opportunities</li>
                  <li>Comply with all employment and anti-discrimination laws</li>
                  <li>Not collect unnecessary personal information from candidates</li>
                  <li>Respect candidate privacy and data protection rights</li>
                  <li>Not use the Platform to solicit for purposes other than employment</li>
                </ul>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Candidate Data</h3>
                <p className="text-muted-foreground">
                  Employers accessing candidate data through the Platform must comply with applicable privacy laws and 
                  use such data solely for legitimate recruitment purposes. Employers are prohibited from sharing or 
                  selling candidate data to third parties without explicit consent.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Fair Hiring Practices</h3>
                <p className="text-muted-foreground">
                  Employers must comply with equal employment opportunity (EEO) laws and not discriminate based on 
                  race, color, religion, sex, national origin, age, disability, or other protected characteristics.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Pricing and Payment */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Pricing, Payment, and Refunds
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Free and Paid Services</h3>
                <p className="text-muted-foreground">
                  Apply AI offers both free and paid subscription tiers. Specific features, limitations, and pricing 
                  are detailed on our <a href="/pricing" className="text-primary hover:underline">Pricing Page</a>.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Payment Terms</h3>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>Subscription fees are billed in advance on a monthly or annual basis</li>
                  <li>Payment is processed via secure third-party payment processors</li>
                  <li>All fees are non-refundable unless otherwise stated or required by law</li>
                  <li>You authorize us to charge your payment method for recurring subscriptions</li>
                  <li>Prices are subject to change with 30 days' notice</li>
                </ul>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Cancellation and Refunds</h3>
                <p className="text-muted-foreground mb-2">
                  You may cancel your subscription at any time through your account settings. Cancellation terms:
                </p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>Cancellations take effect at the end of the current billing period</li>
                  <li>No refunds are provided for partial subscription periods</li>
                  <li>Access to paid features will cease upon cancellation effective date</li>
                  <li>Refunds may be provided at our discretion for service outages or billing errors</li>
                </ul>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Free Trial and Promotional Offers</h3>
                <p className="text-muted-foreground">
                  Free trials and promotional offers are subject to specific terms and limitations. Unless canceled before 
                  the trial period ends, your payment method will be charged automatically.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Intellectual Property */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Intellectual Property Rights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Platform Ownership</h3>
                <p className="text-muted-foreground">
                  All rights, title, and interest in the Platform, including software, algorithms, designs, trademarks, 
                  and content, are owned by Apply AI or our licensors. You are granted a limited, non-exclusive, 
                  non-transferable license to use the Platform in accordance with these Terms.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">User Content License</h3>
                <p className="text-muted-foreground">
                  By uploading content (resumes, profiles, interview responses), you grant Apply AI a worldwide, 
                  non-exclusive, royalty-free license to use, store, process, and display such content for the purpose 
                  of providing Platform services.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">AI-Generated Content</h3>
                <p className="text-muted-foreground">
                  AI-generated feedback, recommendations, and insights provided by the Platform are for informational 
                  purposes only. Apply AI retains ownership of AI algorithms and training methodologies.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Privacy and Data */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Privacy and Data Protection</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Your use of the Platform is also governed by our <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a>, 
                which explains how we collect, use, and protect your personal information. By using the Platform, 
                you consent to our data practices as described in the Privacy Policy.
              </p>
            </CardContent>
          </Card>

          {/* Disclaimers */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Disclaimers and Limitations of Liability</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Platform "As Is"</h3>
                <p className="text-muted-foreground">
                  THE PLATFORM IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. 
                  WE DO NOT WARRANT THAT THE PLATFORM WILL BE UNINTERRUPTED, ERROR-FREE, OR SECURE.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">AI Accuracy Disclaimer</h3>
                <p className="text-muted-foreground">
                  While we strive for accuracy, AI-generated content (job matches, interview assessments, recommendations) 
                  may contain errors or inaccuracies. Apply AI is not responsible for decisions made based on AI outputs.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Third-Party Content</h3>
                <p className="text-muted-foreground">
                  The Platform may contain links to third-party websites or services. We are not responsible for the 
                  content, accuracy, or practices of third parties.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Limitation of Liability</h3>
                <p className="text-muted-foreground">
                  TO THE MAXIMUM EXTENT PERMITTED BY LAW, APPLY AI SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, 
                  SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES, WHETHER INCURRED 
                  DIRECTLY OR INDIRECTLY, OR ANY LOSS OF DATA, USE, OR GOODWILL ARISING OUT OF YOUR USE OF THE PLATFORM.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Indemnification */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Indemnification</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                You agree to indemnify, defend, and hold harmless Apply AI, its affiliates, officers, directors, 
                employees, and agents from any claims, liabilities, damages, losses, and expenses (including legal fees) 
                arising out of or related to your use of the Platform, violation of these Terms, or infringement of 
                any third-party rights.
              </p>
            </CardContent>
          </Card>

          {/* Dispute Resolution */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Dispute Resolution and Governing Law</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Governing Law</h3>
                <p className="text-muted-foreground">
                  These Terms are governed by and construed in accordance with the laws of [Jurisdiction to be specified], 
                  without regard to its conflict of law provisions.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Arbitration Agreement</h3>
                <p className="text-muted-foreground">
                  Any dispute arising out of or relating to these Terms or the Platform shall be resolved through binding 
                  arbitration in accordance with the rules of [Arbitration Association to be specified], except where 
                  prohibited by law.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2">Class Action Waiver</h3>
                <p className="text-muted-foreground">
                  You agree that disputes will be resolved on an individual basis and not as part of a class, 
                  consolidated, or representative action, except where such waiver is prohibited by law.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Modifications */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Modifications to Terms</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                We reserve the right to modify these Terms at any time. Material changes will be communicated via email 
                or a prominent notice on the Platform. Your continued use of the Platform after such changes constitutes 
                acceptance of the modified Terms. If you do not agree to the changes, you must discontinue use of the Platform.
              </p>
            </CardContent>
          </Card>

          {/* Termination */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Termination</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                We may terminate or suspend your access to the Platform immediately, without prior notice or liability, 
                for any reason, including breach of these Terms. Upon termination, your right to use the Platform will 
                cease immediately, but provisions related to intellectual property, disclaimers, and limitations of 
                liability will survive termination.
              </p>
            </CardContent>
          </Card>

          {/* Miscellaneous */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Miscellaneous</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li><strong>Entire Agreement:</strong> These Terms, together with the Privacy Policy, constitute the entire 
                    agreement between you and Apply AI</li>
                <li><strong>Severability:</strong> If any provision is found unenforceable, the remaining provisions will 
                    remain in effect</li>
                <li><strong>Waiver:</strong> Failure to enforce any provision does not constitute a waiver of that provision</li>
                <li><strong>Assignment:</strong> You may not assign these Terms without our consent; we may assign freely</li>
                <li><strong>Force Majeure:</strong> We are not liable for delays or failures due to circumstances beyond 
                    our reasonable control</li>
              </ul>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                For questions about these Terms of Service, please contact:
              </p>
              <div className="space-y-2 text-muted-foreground">
                <p><strong>Email:</strong> <a href="mailto:legal@aiapply.dev" className="text-primary hover:underline">legal@aiapply.dev</a></p>
                <p><strong>Support:</strong> <a href="mailto:support@aiapply.dev" className="text-primary hover:underline">support@aiapply.dev</a></p>
              </div>
            </CardContent>
          </Card>
        </ResponsiveContainer>
      </div>
    </>
  );
}
