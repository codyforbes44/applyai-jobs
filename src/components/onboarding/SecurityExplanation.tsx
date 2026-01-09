import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Shield, Lock, Phone, Mic, Database, Users } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid } from "@/components/ui/responsive";

export default function SecurityExplanation() {
  return (
    <ResponsiveContainer maxWidth="lg" padding="md" className="py-6 sm:py-8">
      <div className="text-center mb-6 sm:mb-8">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Shield className="h-8 w-8 text-primary" />
          <h2 className="text-3xl font-bold">Your Security & Privacy</h2>
        </div>
        <p className="text-muted-foreground">
          Understanding how Apply AI protects your data and ensures secure interactions
        </p>
      </div>

      <div className="space-y-6">
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            <strong>Cybersecurity Focus:</strong> As a cybersecurity-focused platform, 
            we implement the highest security standards that professionals expect and trust.
          </AlertDescription>
        </Alert>

        <ResponsiveGrid cols={{ mobile: 1, tabletLandscape: 2 }} gap="md">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Phone Number Identity
              </CardTitle>
              <CardDescription>Why we use phone numbers as unique identifiers</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>• Most stable identifier across platforms</li>
                <li>• Enables secure 2FA/MFA authentication</li>
                <li>• Allows seamless voice agent interactions</li>
                <li>• Industry standard for identity verification</li>
                <li>• Easy profile recovery across sessions</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mic className="h-5 w-5" />
                Voice Data Security
              </CardTitle>
              <CardDescription>How we protect your voice interactions</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>• Real-time encryption during transmission</li>
                <li>• No permanent voice storage</li>
                <li>• Converted to structured data only</li>
                <li>• GDPR and CCPA compliant processing</li>
                <li>• User consent required for each session</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Data Normalization
              </CardTitle>
              <CardDescription>Creating clean, secure data profiles</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>• AI sanitizes all input data</li>
                <li>• Removes PII while preserving insights</li>
                <li>• Standardizes formats across sources</li>
                <li>• Prevents injection attacks</li>
                <li>• Audit trail for all processing</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Anonymous Profiles
              </CardTitle>
              <CardDescription>Building insights without compromising privacy</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>• Start anonymous, upgrade when ready</li>
                <li>• Behavioral patterns without identity</li>
                <li>• Secure profile linking options</li>
                <li>• Full control over data sharing</li>
                <li>• Easy account deletion anytime</li>
              </ul>
            </CardContent>
          </Card>
        </ResponsiveGrid>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Multi-Factor Authentication (MFA)
            </CardTitle>
            <CardDescription>Enhanced security for voice interactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm">
                When you interact with our voice agents, we implement multiple layers of verification:
              </p>
              <ResponsiveGrid cols={{ mobile: 1, tabletLandscape: 3 }} gap="sm">
                <div className="text-center">
                  <Badge variant="secondary" className="mb-2">Step 1</Badge>
                  <p className="text-sm">Phone number verification</p>
                </div>
                <div className="text-center">
                  <Badge variant="secondary" className="mb-2">Step 2</Badge>
                  <p className="text-sm">SMS confirmation code</p>
                </div>
                <div className="text-center">
                  <Badge variant="secondary" className="mb-2">Step 3</Badge>
                  <p className="text-sm">Voice pattern recognition</p>
                </div>
              </ResponsiveGrid>
            </div>
          </CardContent>
        </Card>

        <Alert>
          <AlertDescription>
            <strong>Your Control:</strong> You maintain full control over your data. 
            View, modify, or delete your profile at any time. All voice interactions 
            require explicit consent and can be disabled in your settings.
          </AlertDescription>
        </Alert>
      </div>
    </ResponsiveContainer>
  );
}