import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { z } from 'zod';
import { AuthFormLayout } from '@/components/auth/AuthFormLayout';
import { EmailPasswordForm } from '@/components/auth/EmailPasswordForm';
import { ResponsiveOAuthButtons } from '@/components/auth/ResponsiveOAuthButtons';
import { PasswordResetDialog } from '@/components/auth/PasswordResetDialog';
import { UserTypeSelector } from '@/components/auth/UserTypeSelector';
import { PasswordStrengthIndicator } from '@/components/auth/PasswordStrengthIndicator';
import { FullNameInput } from '@/components/auth/FullNameInput';
import { useAuthSignIn } from '@/hooks/useAuthSignIn';
import { SEO } from '@/components/SEO';
import { CaptchaVerification } from '@/components/security/CaptchaVerification';
import { useDeviceType } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

// Validation schemas
const emailSchema = z.string().email('Please enter a valid email address').min(1, 'Email is required');

const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/\d/, 'Password must contain at least one number')
  .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character');

const signUpSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name is too long'),
  email: emailSchema,
  password: passwordSchema,
});

// Password strength calculator
function calculatePasswordStrength(password: string): number {
  if (!password) return 0;
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/\d/.test(password)) strength++;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
  return strength;
}

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [userType, setUserType] = useState<'jobseeker' | 'employer'>('jobseeker');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const { signIn: authSignIn, loading: signInLoading } = useAuthSignIn();
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';

  // Check if admin mode
  const isAdminMode = searchParams.get('mode') === 'admin';
  
  // Calculate password strength
  const passwordStrength = calculatePasswordStrength(password);

  // Handle password reset token from URL
  useEffect(() => {
    const resetToken = searchParams.get('reset');
    if (resetToken === 'true') {
      toast({
        title: "Check your email",
        description: "Password reset link has been sent to your email.",
      });
    }
  }, [searchParams, toast]);

  const checkAuthRef = useRef(false);

  useEffect(() => {
    if (checkAuthRef.current) return;
    checkAuthRef.current = true;

    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        if (isAdminMode) {
          const { data: roles } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', session.user.id)
            .in('role', ['admin', 'hr'])
            .maybeSingle();
          
          if (roles) {
            navigate('/admin', { replace: true });
          } else {
            await supabase.auth.signOut();
            toast({
              title: "Access Denied",
              description: "Your account does not have administrator privileges.",
              variant: "destructive",
            });
          }
        } else {
          navigate('/dashboard', { replace: true });
        }
      }
    };
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdminMode]);

  const validateEmail = (email: string): boolean => {
    try {
      emailSchema.parse(email);
      setErrors(prev => ({ ...prev, email: '' }));
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        setErrors(prev => ({ ...prev, email: error.errors[0].message }));
      }
      return false;
    }
  };

  const validatePassword = (password: string): boolean => {
    try {
      passwordSchema.parse(password);
      setErrors(prev => ({ ...prev, password: '' }));
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        setErrors(prev => ({ ...prev, password: error.errors[0].message }));
      }
      return false;
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!validateEmail(email) || !password) {
      toast({
        title: "Validation Error",
        description: "Please check your email and password",
        variant: "destructive",
      });
      return;
    }

    try {
      await authSignIn({
        email,
        password,
        requireAdminRole: isAdminMode,
      });
    } catch (error) {
      // Error is already handled in useAuthSignIn
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      signUpSchema.parse({ fullName, email, password });
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(fieldErrors);
        toast({
          title: "Validation Error",
          description: "Please check all fields and try again",
          variant: "destructive",
        });
        return;
      }
    }

    if (!captchaToken) {
      toast({
        title: "Verification Required",
        description: "Please complete the CAPTCHA verification to continue.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const redirectUrl = userType === 'employer' 
        ? `${window.location.origin}/pricing`
        : `${window.location.origin}/dashboard`;
      
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName.trim(),
            user_type: userType,
          }
        }
      });

      if (error) {
        if (error.message.includes('User already registered')) {
          throw new Error('An account with this email already exists. Please sign in instead.');
        }
        if (error.message.includes('Password should be')) {
          throw new Error('Password does not meet security requirements. Please try a stronger password.');
        }
        throw error;
      }

      if (data.user) {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session) {
          toast({
            title: "Account Created!",
            description: "Welcome to Apply AI. Let's get started!",
          });
          
          await supabase
            .from('profiles')
            .insert([{
              user_id: data.user.id,
              full_name: fullName.trim(),
              email: email.trim().toLowerCase(),
            }])
            .select()
            .single();

          if (userType === 'employer') {
            navigate('/pricing');
          } else {
            navigate('/dashboard');
          }
        } else {
          toast({
            title: "Verify Your Email",
            description: "Please check your email and click the verification link to complete registration.",
          });
          setEmail('');
          setPassword('');
          setFullName('');
          setUserType('jobseeker');
        }
      }
    } catch (error: any) {
      console.error('Sign up error:', error);
      toast({
        title: "Sign Up Failed",
        description: error.message || "Failed to create account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const isFormLoading = loading || signInLoading;

  return (
    <>
      <SEO
        title={isAdminMode ? "Administrator Login" : "Sign In"}
        description={isAdminMode 
          ? "Secure administrator access portal for Apply AI" 
          : "Sign in to your Apply AI account to access personalized job matching and AI-powered career tools"}
      />
      <AuthFormLayout isAdminMode={isAdminMode}>
        {isAdminMode && (
          <Alert className="mb-6 border-destructive/50">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This portal is restricted to authorized administrators only. All access attempts are logged and monitored.
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className={cn(
              "text-center",
              isMobile && "text-lg"
            )}>
              {isAdminMode ? 'Admin Sign In' : 'Authentication'}
            </CardTitle>
            <CardDescription className="text-center">
              {isAdminMode 
                ? 'Enter your administrator credentials' 
                : 'Choose an option below to continue'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isAdminMode ? (
              // Admin mode - sign in only
              <form onSubmit={handleSignIn} className="space-y-4" noValidate>
                <EmailPasswordForm
                  email={email}
                  password={password}
                  onEmailChange={(value) => {
                    setEmail(value);
                    if (errors.email) validateEmail(value);
                  }}
                  onPasswordChange={setPassword}
                  emailError={errors.email}
                  showPassword={showPassword}
                  onTogglePassword={() => setShowPassword(!showPassword)}
                  loading={isFormLoading}
                  emailId="admin-email"
                  passwordId="admin-password"
                  onEmailBlur={() => email && validateEmail(email)}
                />
                <Button 
                  type="submit" 
                  className={cn(
                    "w-full",
                    isMobile && "min-h-[48px]"
                  )}
                  disabled={isFormLoading}
                  variant="destructive"
                >
                  {isFormLoading ? "Verifying..." : "Sign In as Administrator"}
                </Button>

                <button
                  type="button"
                  onClick={() => setShowPasswordReset(true)}
                  className="w-full text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  Forgot your password?
                </button>

                <div className="mt-6 text-center text-sm text-muted-foreground">
                  <p>Not an administrator?</p>
                  <Link to="/auth" className="text-primary hover:underline">
                    Go to regular sign in
                  </Link>
                </div>
              </form>
            ) : (
              // Regular mode - tabs with sign in and sign up
              <Tabs defaultValue="signin" className="w-full">
                <TabsList className={cn(
                  "grid w-full grid-cols-2",
                  isMobile && "min-h-[44px]"
                )}>
                  <TabsTrigger value="signin" className={isMobile ? "min-h-[40px]" : ""}>
                    Sign In
                  </TabsTrigger>
                  <TabsTrigger value="signup" className={isMobile ? "min-h-[40px]" : ""}>
                    Sign Up
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="signin" className="space-y-4 mt-6">
                  <ResponsiveOAuthButtons disabled={isFormLoading} />
                  
                  <form onSubmit={handleSignIn} className="space-y-4" noValidate>
                    <EmailPasswordForm
                      email={email}
                      password={password}
                      onEmailChange={(value) => {
                        setEmail(value);
                        if (errors.email) validateEmail(value);
                      }}
                      onPasswordChange={setPassword}
                      emailError={errors.email}
                      showPassword={showPassword}
                      onTogglePassword={() => setShowPassword(!showPassword)}
                      loading={isFormLoading}
                      emailId="signin-email"
                      passwordId="signin-password"
                      onEmailBlur={() => email && validateEmail(email)}
                    />
                    <Button 
                      type="submit" 
                      className={cn(
                        "w-full",
                        isMobile && "min-h-[48px]"
                      )}
                      disabled={isFormLoading}
                    >
                      {isFormLoading ? "Signing in..." : "Sign In"}
                    </Button>
                    
                    <div className="text-center mt-4">
                      <Button
                        type="button"
                        variant="link"
                        className={cn(
                          "text-muted-foreground hover:text-foreground",
                          isMobile ? "min-h-[44px] text-base" : "text-sm"
                        )}
                        onClick={() => setShowPasswordReset(true)}
                      >
                        Forgot your password?
                      </Button>
                    </div>
                  </form>
                </TabsContent>
                
                <TabsContent value="signup" className="space-y-4 mt-6">
                  <ResponsiveOAuthButtons disabled={loading} />
                  
                  <form onSubmit={handleSignUp} className="space-y-4" noValidate>
                    {/* User Type Selection */}
                    <UserTypeSelector
                      value={userType}
                      onChange={setUserType}
                      disabled={loading}
                    />

                    <FullNameInput
                      value={fullName}
                      onChange={(value) => {
                        setFullName(value);
                        if (errors.fullName) setErrors(prev => ({ ...prev, fullName: '' }));
                      }}
                      error={errors.fullName}
                      disabled={loading}
                      id="signup-name"
                    />
                    
                    <EmailPasswordForm
                      email={email}
                      password={password}
                      onEmailChange={(value) => {
                        setEmail(value);
                        if (errors.email) validateEmail(value);
                      }}
                      onPasswordChange={(value) => {
                        setPassword(value);
                        if (errors.password) validatePassword(value);
                      }}
                      emailError={errors.email}
                      showPassword={showPassword}
                      onTogglePassword={() => setShowPassword(!showPassword)}
                      loading={loading}
                      emailId="signup-email"
                      passwordId="signup-password"
                      onEmailBlur={() => email && validateEmail(email)}
                    />

                    {/* Password Strength Indicator */}
                    <PasswordStrengthIndicator password={password} />
                    
                    {errors.password && (
                      <p className="text-sm text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.password}
                      </p>
                    )}

                    {/* CAPTCHA Verification */}
                    <div className="pt-2">
                      <CaptchaVerification
                        onVerify={(token) => setCaptchaToken(token)}
                        onError={(error) => {
                          console.error('CAPTCHA error:', error);
                          toast({
                            title: "Verification Error",
                            description: "Failed to load CAPTCHA. Please refresh the page.",
                            variant: "destructive",
                          });
                        }}
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className={cn(
                        "w-full",
                        isMobile && "min-h-[48px]"
                      )}
                      disabled={loading || passwordStrength < 3 || !captchaToken}
                    >
                      {loading ? "Creating account..." : "Create Account"}
                    </Button>
                    
                    {passwordStrength < 3 && password && (
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription className="text-xs">
                          Please create a stronger password to continue
                        </AlertDescription>
                      </Alert>
                    )}
                  </form>
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>

        {!isAdminMode && (
          <p className={cn(
            "text-center text-muted-foreground mt-6",
            isMobile ? "text-xs px-4" : "text-sm"
          )}>
            By continuing, you agree to our{' '}
            <Link to="/terms" className="text-primary hover:underline">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-primary hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        )}
      </AuthFormLayout>
      
      {/* Password Reset Dialog */}
      <PasswordResetDialog
        open={showPasswordReset}
        onOpenChange={setShowPasswordReset}
        initialEmail={email}
      />
    </>
  );
}
