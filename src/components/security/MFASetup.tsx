import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/components/ui/use-toast";
import { Shield, Phone, Smartphone, Key, CheckCircle } from "lucide-react";

interface MFASetupProps {
  phoneNumber?: string;
  onComplete: (method: string) => void;
}

export default function MFASetup({ phoneNumber, onComplete }: MFASetupProps) {
  const [step, setStep] = useState<'select' | 'verify' | 'complete'>('select');
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const { toast } = useToast();

  const mfaMethods = [
    {
      id: 'sms',
      name: 'SMS Verification',
      description: 'Receive codes via text message',
      icon: Phone,
      available: !!phoneNumber,
      primary: true
    },
    {
      id: 'voice',
      name: 'Voice Call',
      description: 'Receive codes via phone call',
      icon: Smartphone,
      available: !!phoneNumber,
      primary: false
    },
    {
      id: 'authenticator',
      name: 'Authenticator App',
      description: 'Use apps like Google Authenticator',
      icon: Key,
      available: true,
      primary: false
    }
  ];

  const handleMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId);
    setStep('verify');
    
    // Simulate sending verification code
    toast({
      title: "Verification code sent",
      description: `A verification code has been sent to your ${methodId === 'sms' ? 'phone' : 'selected method'}.`,
    });
  };

  const handleVerification = async () => {
    if (!verificationCode) {
      toast({
        title: "Code required",
        description: "Please enter the verification code.",
        variant: "destructive"
      });
      return;
    }

    setIsVerifying(true);
    
    // Simulate verification process
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsVerifying(false);
    setStep('complete');
    
    toast({
      title: "MFA enabled successfully",
      description: "Your account is now protected with multi-factor authentication.",
    });

    setTimeout(() => {
      onComplete(selectedMethod);
    }, 2000);
  };

  if (step === 'complete') {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle>MFA Setup Complete</CardTitle>
          <CardDescription>
            Your account is now secured with multi-factor authentication
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <Badge variant="secondary" className="mb-4">
              {mfaMethods.find(m => m.id === selectedMethod)?.name}
            </Badge>
            <p className="text-sm text-muted-foreground">
              You'll be prompted for verification during future voice interactions and sensitive operations.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (step === 'verify') {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Verify Your Method</CardTitle>
          <CardDescription>
            Enter the verification code to complete MFA setup
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="code">Verification Code</Label>
            <Input
              id="code"
              placeholder="Enter 6-digit code"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              maxLength={6}
            />
          </div>
          
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Check your {selectedMethod === 'sms' ? 'text messages' : 'phone'} for the verification code.
            </AlertDescription>
          </Alert>

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => setStep('select')}
              className="flex-1"
            >
              Back
            </Button>
            <Button 
              onClick={handleVerification}
              disabled={isVerifying || !verificationCode}
              className="flex-1"
            >
              {isVerifying ? "Verifying..." : "Verify"}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Enable Multi-Factor Authentication
        </CardTitle>
        <CardDescription>
          Add an extra layer of security to your voice interactions and account access
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mfaMethods.map((method) => {
            const IconComponent = method.icon;
            
            return (
              <div 
                key={method.id}
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  method.available 
                    ? 'hover:bg-accent/50 hover:border-primary/50' 
                    : 'opacity-50 cursor-not-allowed'
                }`}
                onClick={() => method.available && handleMethodSelect(method.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <IconComponent className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{method.name}</h3>
                      {method.primary && (
                        <Badge variant="secondary" className="text-xs">
                          Recommended
                        </Badge>
                      )}
                      {!method.available && (
                        <Badge variant="outline" className="text-xs">
                          Unavailable
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {method.description}
                    </p>
                    {method.id === 'sms' && phoneNumber && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Will send to: {phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-****')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!phoneNumber && (
          <Alert className="mt-4">
            <Phone className="h-4 w-4" />
            <AlertDescription>
              Add a phone number to your profile to enable SMS and voice verification options.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}