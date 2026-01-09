import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Lock, Eye, FileCheck, UserCheck, Mic, Activity, AlertTriangle } from "lucide-react";

export const SecurityStackComparison = () => {
  return (
    <section className="py-12 sm:py-16 px-4">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">Security Stack Deep Dive</h2>
          <p className="text-base sm:text-lg text-muted-foreground">Compare the security layers across platforms</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Card className="border-muted">
            <CardHeader>
              <CardTitle className="text-lg">Traditional ATS</CardTitle>
              <p className="text-sm text-muted-foreground">3 Security Layers</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <Lock className="h-4 w-4 mt-1 text-muted-foreground" />
                <span className="text-sm">Basic password auth</span>
              </div>
              <div className="flex items-start gap-2">
                <Shield className="h-4 w-4 mt-1 text-muted-foreground" />
                <span className="text-sm">Optional SSO (enterprise)</span>
              </div>
              <div className="flex items-start gap-2">
                <FileCheck className="h-4 w-4 mt-1 text-muted-foreground" />
                <span className="text-sm">Manual background checks</span>
              </div>
              <div className="flex items-center gap-2 pt-2 text-yellow-600">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-xs font-medium">Limited Protection</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-muted">
            <CardHeader>
              <CardTitle className="text-lg">AI Hiring Tools</CardTitle>
              <p className="text-sm text-muted-foreground">4 Security Layers</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <Lock className="h-4 w-4 mt-1 text-muted-foreground" />
                <span className="text-sm">Account login</span>
              </div>
              <div className="flex items-start gap-2">
                <Eye className="h-4 w-4 mt-1 text-muted-foreground" />
                <span className="text-sm">Video recording</span>
              </div>
              <div className="flex items-start gap-2">
                <Activity className="h-4 w-4 mt-1 text-muted-foreground" />
                <span className="text-sm">AI proctoring</span>
              </div>
              <div className="flex items-start gap-2">
                <UserCheck className="h-4 w-4 mt-1 text-muted-foreground" />
                <span className="text-sm">Manual review (paid)</span>
              </div>
              <div className="flex items-center gap-2 pt-2 text-yellow-600">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-xs font-medium">Still Vulnerable</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-muted">
            <CardHeader>
              <CardTitle className="text-lg">Tenstreet</CardTitle>
              <p className="text-sm text-muted-foreground">4 Security Layers</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <Lock className="h-4 w-4 mt-1 text-muted-foreground" />
                <span className="text-sm">Driver login portal</span>
              </div>
              <div className="flex items-start gap-2">
                <FileCheck className="h-4 w-4 mt-1 text-muted-foreground" />
                <span className="text-sm">MVR checks</span>
              </div>
              <div className="flex items-start gap-2">
                <Shield className="h-4 w-4 mt-1 text-muted-foreground" />
                <span className="text-sm">DOT compliance</span>
              </div>
              <div className="flex items-start gap-2">
                <UserCheck className="h-4 w-4 mt-1 text-muted-foreground" />
                <span className="text-sm">Employment verification</span>
              </div>
              <div className="flex items-center gap-2 pt-2 text-yellow-600">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-xs font-medium">Industry-Specific Only</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg text-primary">Apply AI</CardTitle>
              <p className="text-sm text-primary/80">7 Security Layers</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <Shield className="h-4 w-4 mt-1 text-primary" />
                <span className="text-sm font-medium">Multi-Factor Auth (100%)</span>
              </div>
              <div className="flex items-start gap-2">
                <Lock className="h-4 w-4 mt-1 text-primary" />
                <span className="text-sm font-medium">Compensation Verification</span>
              </div>
              <div className="flex items-start gap-2">
                <FileCheck className="h-4 w-4 mt-1 text-primary" />
                <span className="text-sm font-medium">Government ID Required</span>
              </div>
              <div className="flex items-start gap-2">
                <UserCheck className="h-4 w-4 mt-1 text-primary" />
                <span className="text-sm font-medium">Background Checks</span>
              </div>
              <div className="flex items-start gap-2">
                <Eye className="h-4 w-4 mt-1 text-primary" />
                <span className="text-sm font-medium">Knowledge-Based Auth</span>
              </div>
              <div className="flex items-start gap-2">
                <Mic className="h-4 w-4 mt-1 text-primary" />
                <span className="text-sm font-medium">Anti-Deepfake AI</span>
              </div>
              <div className="flex items-start gap-2">
                <Activity className="h-4 w-4 mt-1 text-primary" />
                <span className="text-sm font-medium">Continuous Monitoring</span>
              </div>
              <div className="flex items-center gap-2 pt-2 text-primary">
                <Shield className="h-4 w-4" />
                <span className="text-xs font-bold">Zero Fraud Cases</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 sm:mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto">
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-primary mb-2">100%</div>
              <p className="text-sm text-muted-foreground">MFA Verification Rate</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-primary mb-2">0</div>
              <p className="text-sm text-muted-foreground">Confirmed Fraud Cases</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-primary mb-2">48hrs</div>
              <p className="text-sm text-muted-foreground">Avg Verification Time</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-primary mb-2">$0</div>
              <p className="text-sm text-muted-foreground">Lost to Fraud</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
