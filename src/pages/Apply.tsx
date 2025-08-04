import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useParams, useNavigate } from "react-router-dom";
import { Clock, Shield, Zap, CheckCircle, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";

const Apply = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    agreedToTerms: false,
    accommodationNeeded: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    if (!formData.agreedToTerms) {
      toast({
        title: "Terms Required",
        description: "Please agree to the terms and conditions to continue.",
        variant: "destructive"
      });
      return;
    }

    setStep(2);

    try {
      // Submit application through API
      const response = await fetch(`https://shfmhmreawwfjbaeiogp.supabase.co/functions/v1/submit-application`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId,
          name: formData.name,
          email: formData.email,
          accommodationNeeded: formData.accommodationNeeded
        })
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to submit application');
      }

      toast({
        title: "Application Submitted!",
        description: result.message,
        variant: "default"
      });

      // Navigate to interview scheduled page after delay
      setTimeout(() => {
        navigate(`/interview-scheduled/${jobId}`, { 
          state: { 
            applicantName: formData.name, 
            email: formData.email,
            applicationId: result.applicationId,
            interviewReady: result.interviewReady
          } 
        });
      }, 2000);

    } catch (error) {
      console.error('Error submitting application:', error);
      toast({
        title: "Submission Failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive"
      });
      setStep(1); // Go back to form
    }
  };

  const jobTitles: { [key: string]: string } = {
    "1": "Senior Software Engineer",
    "2": "Product Manager"
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-2xl font-bold">Apply for {jobTitles[jobId || "1"]}</h1>
            <div className="text-sm text-muted-foreground">Step {step} of 2</div>
          </div>
          <Progress value={step * 50} className="h-2" />
        </div>

        {step === 1 && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Application Form */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Quick Application
                </CardTitle>
                <CardDescription>
                  Just your basic information to get started with our AI interview process.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter your email address"
                      required
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="accommodation"
                        checked={formData.accommodationNeeded}
                        onCheckedChange={(checked) => 
                          setFormData({ ...formData, accommodationNeeded: checked as boolean })
                        }
                      />
                      <Label htmlFor="accommodation" className="text-sm">
                        I need accommodations for the interview process
                      </Label>
                    </div>

                    <div className="flex items-start space-x-2">
                      <Checkbox
                        id="terms"
                        checked={formData.agreedToTerms}
                        onCheckedChange={(checked) => 
                          setFormData({ ...formData, agreedToTerms: checked as boolean })
                        }
                        required
                      />
                      <Label htmlFor="terms" className="text-sm leading-5">
                        I agree to the terms and conditions, including the AI interview process, 
                        wage details, and start date requirements. I understand that a response 
                        will be provided within 48 hours.
                      </Label>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" size="lg" variant="gradient">
                    Submit Application
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Process Information */}
            <div className="space-y-6">
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="text-primary">What Happens Next?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-primary font-semibold text-sm">1</span>
                    </div>
                    <div>
                      <h3 className="font-semibold">AI Interview Invitation</h3>
                      <p className="text-sm text-muted-foreground">
                        You'll receive an email with your personalized AI interview link within 24 hours.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-primary font-semibold text-sm">2</span>
                    </div>
                    <div>
                      <h3 className="font-semibold">Complete AI Interview</h3>
                      <p className="text-sm text-muted-foreground">
                        Take the 40-minute automated interview at your convenience. Available 24/7.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-primary font-semibold text-sm">3</span>
                    </div>
                    <div>
                      <h3 className="font-semibold">Fast Response</h3>
                      <p className="text-sm text-muted-foreground">
                        Receive your interview results and next steps within 48 hours.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-success" />
                    Privacy & Security
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>• Your data is encrypted and securely stored</p>
                  <p>• AI assessment tools comply with employment regulations</p>
                  <p>• Equal opportunity evaluation process</p>
                  <p>• Interview recordings are confidential</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    Interview Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>• Duration: ~40 minutes</p>
                  <p>• Format: Scripted questions + your questions</p>
                  <p>• Requirements: Webcam and microphone</p>
                  <p>• Available: 24/7, link doesn't expire</p>
                  <p>• Objective scoring based on skills and responses</p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {step === 2 && (
          <Card className="max-w-2xl mx-auto shadow-lg">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-success" />
              </div>
              <CardTitle className="text-2xl">Application Submitted!</CardTitle>
              <CardDescription>
                Thank you for your interest. We're processing your application now.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              <div className="bg-accent/30 rounded-lg p-6">
                <h3 className="font-semibold mb-2">What's happening now:</h3>
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-3 text-muted-foreground">Generating your personalized AI interview...</span>
                </div>
              </div>
              
              <div className="text-left space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-success" />
                  <span>Application received and validated</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating personalized interview questions</span>
                </div>
                <div className="flex items-center gap-3 opacity-50">
                  <Clock className="h-5 w-5" />
                  <span>Email invitation will be sent within 24 hours</span>
                </div>
              </div>

              <Button 
                variant="outline" 
                onClick={() => navigate("/jobs")}
                className="w-full"
              >
                Browse More Opportunities
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Apply;