import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, ArrowRight, FileText, Loader2 } from 'lucide-react';
import { getATSHandoffStatus } from '@/utils/atsPartnerHandoff';

const ATSPartnerRedirect = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [handoffData, setHandoffData] = useState<any>(null);

  const handoffId = searchParams.get('handoff_id');
  const candidateName = searchParams.get('candidate_name');
  const jobTitle = searchParams.get('job_title');
  const company = searchParams.get('company');
  const interviewScore = searchParams.get('interview_score');

  useEffect(() => {
    if (handoffId) {
      loadHandoffData();
    } else {
      setLoading(false);
    }
  }, [handoffId]);

  const loadHandoffData = async () => {
    try {
      if (!handoffId) return;
      const data = await getATSHandoffStatus(handoffId);
      setHandoffData(data);
    } catch (error) {
      console.error('Failed to load handoff data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading your information...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO 
        title="Next Steps - Apply AI"
        description="Complete your application with our ATS partner"
      />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
        <Card className="border-2 border-primary/20">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-success/10 rounded-full flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
            <CardTitle className="text-2xl sm:text-3xl mb-2">Interview Complete!</CardTitle>
            <p className="text-muted-foreground">
              Great job, {candidateName}! Your interview for <strong>{jobTitle}</strong> at <strong>{company}</strong> has been completed.
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Interview Summary */}
            <div className="bg-accent/30 rounded-lg p-6 space-y-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Interview Summary
              </h3>
              <div className="grid gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Position:</span>
                  <span className="font-medium">{jobTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Company:</span>
                  <span className="font-medium">{company}</span>
                </div>
                {interviewScore && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Interview Score:</span>
                    <span className="font-medium">{interviewScore}/100</span>
                  </div>
                )}
              </div>
            </div>

            {/* Next Steps */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Next Steps</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <p className="font-medium">Resume & Additional Documents</p>
                    <p className="text-sm text-muted-foreground">
                      Our ATS partner will collect your resume and any additional documents needed for the application.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <p className="font-medium">Employer Review</p>
                    <p className="text-sm text-muted-foreground">
                      Your interview responses will be shared with {company} for review along with your complete application.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <p className="font-medium">Follow-Up Communication</p>
                    <p className="text-sm text-muted-foreground">
                      You'll receive updates about your application status via email.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button
                size="lg"
                className="flex-1 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                onClick={() => window.open(handoffData?.redirect_url || 'https://partner-ats-url.com', '_blank')}
              >
                Complete Application with Partner
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
              
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate('/jobs')}
              >
                Browse More Jobs
              </Button>
            </div>

            {/* Privacy Note */}
            <div className="bg-muted/50 rounded-lg p-4 text-xs text-muted-foreground">
              <p className="font-medium mb-1">🔒 Privacy & Data Handling</p>
              <p>
                Your interview data and responses are securely transferred to our ATS partner who handles 
                resume collection and integration with hundreds of Applicant Tracking Systems. Your data 
                remains encrypted and is only shared with {company} for this application.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ATSPartnerRedirect;
