import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { UserCircle, AlertCircle, AlertTriangle, Lock } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { z } from 'zod';
import { AuthFormLayout } from '@/components/auth/AuthFormLayout';
import { EmailPasswordForm } from '@/components/auth/EmailPasswordForm';
import { OAuthButtons } from '@/components/auth/OAuthButtons';
import { useAuthSignIn } from '@/hooks/useAuthSignIn';
import { SEO } from '@/components/SEO';
import { CaptchaVerification } from '@/components/security/CaptchaVerification';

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

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [userType, setUserType] = useState<'jobseeker' | 'employer'>('jobseeker');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [resetCaptchaToken, setResetCaptchaToken] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const { signIn: authSignIn, loading: signInLoading } = useAuthSignIn();

  // Check if admin mode
  const isAdminMode = searchParams.get('mode') === 'admin';

  // Password strength calculator
  useEffect(() => {
    if (!password) {
      setPasswordStrength(0);
      return;
    }
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    setPasswordStrength(strength);
  }, [password]);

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
    // Check if user is already authenticated - but only once
    if (checkAuthRef.current) return;
    checkAuthRef.current = true;

    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        // If admin mode, verify admin role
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
            // User is logged in but not admin, sign them out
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
  }, [isAdminMode]); // navigate and toast are stable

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

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!email) {
        toast({
          title: "Email required",
          description: "Please enter your email address.",
          variant: "destructive",
        });
        return;
      }

      if (!resetCaptchaToken) {
        toast({
          title: "Verification Required",
          description: "Please complete the CAPTCHA verification.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth?reset=true`,
      });

      if (error) throw error;

      toast({
        title: "Password reset sent",
        description: "Check your email for password reset instructions.",
      });
      
      setShowPasswordReset(false);
      setResetCaptchaToken(null);
    } catch (error: any) {
      console.error('Password reset error:', error);
      toast({
        title: "Reset failed",
        description: error.message || "Failed to send password reset email.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validate all fields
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
        // Check if email confirmation is required
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session) {
          // User is automatically logged in (email confirmation disabled)
          toast({
            title: "Account Created!",
            description: "Welcome to Apply AI. Let's get started!",
          });
          
          // Create profile entry
          await supabase
            .from('profiles')
            .insert([{
              user_id: data.user.id,
              full_name: fullName.trim(),
              email: email.trim().toLowerCase(),
            }])
            .select()
            .single();

          // Redirect based on user type
          if (userType === 'employer') {
            navigate('/pricing');
          } else {
            navigate('/dashboard');
          }
        } else {
          // Email confirmation required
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
            <CardTitle className="text-center">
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
                  loading={loading || signInLoading}
                  emailId="admin-email"
                  passwordId="admin-password"
                  onEmailBlur={() => email && validateEmail(email)}
                />
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loading || signInLoading}
                  variant="destructive"
                >
                  {loading || signInLoading ? "Verifying..." : "Sign In as Administrator"}
                </Button>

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
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="signin">Sign In</TabsTrigger>
                  <TabsTrigger value="signup">Sign Up</TabsTrigger>
                </TabsList>
                
                <TabsContent value="signin" className="space-y-4 mt-6">
                  <OAuthButtons disabled={loading || signInLoading} />
                  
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
                      loading={loading || signInLoading}
                      emailId="signin-email"
                      passwordId="signin-password"
                      onEmailBlur={() => email && validateEmail(email)}
                    />
                    <Button type="submit" className="w-full" disabled={loading || signInLoading}>
                      {loading || signInLoading ? "Signing in..." : "Sign In"}
                    </Button>
                    
                    <div className="text-center mt-4">
                      <Button
                        type="button"
                        variant="link"
                        className="text-sm text-muted-foreground hover:text-foreground"
                        onClick={() => setShowPasswordReset(true)}
                      >
                        Forgot your password?
                      </Button>
                    </div>
                  </form>
                </TabsContent>
                
                <TabsContent value="signup" className="space-y-4 mt-6">
                  <OAuthButtons disabled={loading} />
                  
                  <form onSubmit={handleSignUp} className="space-y-4" noValidate>
                    {/* User Type Selection */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">I am a...</Label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setUserType('jobseeker')}
                          className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                            userType === 'jobseeker'
                              ? 'border-primary bg-primary/5'
                              : 'border-muted hover:border-primary/50'
                          }`}
                        >
                          <UserCircle className="h-6 w-6" />
                          <span className="font-medium">Job Seeker</span>
                          <span className="text-xs text-muted-foreground text-center">
                            Looking for opportunities
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setUserType('employer')}
                          className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                            userType === 'employer'
                              ? 'border-primary bg-primary/5'
                              : 'border-muted hover:border-primary/50'
                          }`}
                        >
                          <Lock className="h-6 w-6" />
                          <span className="font-medium">Employer</span>
                          <span className="text-xs text-muted-foreground text-center">
                            Hiring talent
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-name" className="flex items-center gap-2">
                        <UserCircle className="h-4 w-4" />
                        Full Name
                      </Label>
                      <Input
                        id="signup-name"
                        type="text"
                        placeholder="John Doe"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) setErrors(prev => ({ ...prev, fullName: '' }));
                        }}
                        className={errors.fullName ? 'border-destructive' : ''}
                        required
                        autoComplete="name"
                        disabled={loading}
                      />
                      {errors.fullName && (
                        <p className="text-sm text-destructive flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {errors.fullName}
                        </p>
                      )}
                    </div>
                    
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

                    {password && (
                      <div className="space-y-2">
                        {/* Password Strength Indicator */}
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-300 ${
                                passwordStrength === 5 ? 'bg-green-500 w-full' :
                                passwordStrength === 4 ? 'bg-blue-500 w-4/5' :
                                passwordStrength === 3 ? 'bg-yellow-500 w-3/5' :
                                passwordStrength === 2 ? 'bg-orange-500 w-2/5' :
                                'bg-red-500 w-1/5'
                              }`}
                            />
                          </div>
                          <span className="text-xs font-medium">
                            {passwordStrength === 5 ? 'Strong' :
                             passwordStrength >= 3 ? 'Good' :
                             passwordStrength >= 2 ? 'Fair' : 'Weak'}
                          </span>
                        </div>
                        
                        {/* Requirements List */}
                        <div className="text-xs space-y-1 text-muted-foreground">
                          <p className="font-medium">Password must include:</p>
                          <ul className="space-y-1">
                            <li className={password.length >= 8 ? "text-green-600" : "text-red-500"}>
                              • At least 8 characters
                            </li>
                            <li className={/[A-Z]/.test(password) ? "text-green-600" : "text-red-500"}>
                              • One uppercase letter
                            </li>
                            <li className={/[a-z]/.test(password) ? "text-green-600" : "text-red-500"}>
                              • One lowercase letter
                            </li>
                            <li className={/\d/.test(password) ? "text-green-600" : "text-red-500"}>
                              • One number
                            </li>
                            <li className={/[!@#$%^&*(),.?":{}|<>]/.test(password) ? "text-green-600" : "text-red-500"}>
                              • One special character
                            </li>
                          </ul>
                        </div>
                      </div>
                    )}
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

                    <Button type="submit" className="w-full" disabled={loading || passwordStrength < 3 || !captchaToken}>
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
          <p className="text-center text-sm text-muted-foreground mt-6">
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
      {showPasswordReset && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Reset Password</CardTitle>
              <CardDescription>
                Enter your email address and we'll send you a link to reset your password.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email">Email</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                
                {/* CAPTCHA for Password Reset */}
                <div className="pt-2">
                  <CaptchaVerification
                    onVerify={(token) => setResetCaptchaToken(token)}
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
                
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setShowPasswordReset(false);
                      setResetCaptchaToken(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" disabled={loading || !resetCaptchaToken}>
                    {loading ? "Sending..." : "Send Reset Link"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
