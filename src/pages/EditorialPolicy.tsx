import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, CheckCircle, Users, FileText, Clock, Award } from "lucide-react";

export default function EditorialPolicy() {
  const breadcrumbs = [
    { label: "Home", url: "https://applyai.jobs" },
    { label: "Editorial Policy", url: "https://applyai.jobs/editorial-policy" }
  ];

  return (
    <>
      <SEO
        title="Editorial Policy - Apply AI Content Standards & Review Process"
        description="Learn about Apply AI's rigorous editorial standards, fact-checking procedures, expert vetting process, and commitment to accurate, trustworthy content about AI hiring and recruitment security."
        keywords={["editorial policy", "content standards", "fact checking", "expert review", "trustworthy content", "AI hiring information"]}
        breadcrumbs={breadcrumbs}
        canonical="https://applyai.jobs/editorial-policy"
      />

      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <div className="container mx-auto px-4 py-16 max-w-4xl">
          <div className="text-center mb-12">
            <Shield className="w-16 h-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl font-bold mb-4">Editorial Policy</h1>
            <p className="text-xl text-muted-foreground">
              Our commitment to accuracy, transparency, and trustworthy content
            </p>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <FileText className="w-6 h-6 text-primary" />
                  Content Standards
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Apply AI is committed to providing accurate, reliable, and trustworthy information
                  about AI-powered hiring, recruitment security, and employment technology.
                </p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold">Accuracy First</h4>
                      <p className="text-sm text-muted-foreground">
                        All technical information is verified by our security and AI experts before publication.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold">Evidence-Based</h4>
                      <p className="text-sm text-muted-foreground">
                        Claims are supported by peer-reviewed research, industry standards, and verifiable data.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold">Transparency</h4>
                      <p className="text-sm text-muted-foreground">
                        We clearly disclose our methodologies, limitations, and any potential conflicts of interest.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Users className="w-6 h-6 text-primary" />
                  Expert Review Process
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  All content undergoes rigorous review by qualified experts in their respective fields:
                </p>
                <ol className="space-y-3 list-decimal list-inside">
                  <li className="text-sm">
                    <strong>Initial Draft:</strong> Content created by subject matter experts with relevant credentials
                  </li>
                  <li className="text-sm">
                    <strong>Technical Review:</strong> Security and AI specialists verify technical accuracy
                  </li>
                  <li className="text-sm">
                    <strong>Editorial Review:</strong> Editors ensure clarity, readability, and SEO optimization
                  </li>
                  <li className="text-sm">
                    <strong>Compliance Check:</strong> Legal team reviews for regulatory compliance (GDPR, CCPA, etc.)
                  </li>
                  <li className="text-sm">
                    <strong>Final Approval:</strong> Senior editorial team approves for publication
                  </li>
                </ol>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Award className="w-6 h-6 text-primary" />
                  Author Credentials
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>Our content is created by qualified professionals with verified expertise:</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Security Content:</strong> CISSP, CEH, or equivalent certifications with 10+ years experience
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>AI Content:</strong> Advanced degrees in AI/ML or equivalent industry experience
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>HR Content:</strong> SHRM-SCP, PHR, or equivalent with enterprise HR technology experience
                    </span>
                  </li>
                </ul>
                <p className="text-sm text-muted-foreground pt-2">
                  View our <a href="/authors" className="text-primary hover:underline">expert contributors</a>
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Clock className="w-6 h-6 text-primary" />
                  Update Frequency
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>We maintain content accuracy through regular updates:</p>
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-sm">Technical Documentation</h4>
                    <p className="text-sm text-muted-foreground">
                      Reviewed quarterly or immediately when security standards change
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">Best Practices Guides</h4>
                    <p className="text-sm text-muted-foreground">
                      Reviewed semi-annually and updated as industry standards evolve
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">Statistical Information</h4>
                    <p className="text-sm text-muted-foreground">
                      Updated monthly with latest platform metrics and user data
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Shield className="w-6 h-6 text-primary" />
                  Fact-Checking Procedures
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>Our multi-layer fact-checking process ensures information accuracy:</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>Primary sources cited for all statistics and claims</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>Cross-verification with multiple authoritative sources</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>Technical testing of security features and AI capabilities</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>Independent review by external experts when necessary</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>Prompt corrections published when errors are identified</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contact Us</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4">
                  If you notice any inaccuracies or have questions about our content, please contact us:
                </p>
                <p className="text-sm">
                  <strong>Editorial Team:</strong>{" "}
                  <a href="mailto:editorial@aiapply.dev" className="text-primary hover:underline">
                    editorial@aiapply.dev
                  </a>
                </p>
                <p className="text-sm mt-4 text-muted-foreground">
                  Last updated: {new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
