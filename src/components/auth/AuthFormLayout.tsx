import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, User, Shield } from 'lucide-react';

interface AuthFormLayoutProps {
  children: ReactNode;
  isAdminMode?: boolean;
}

export function AuthFormLayout({ children, isAdminMode = false }: AuthFormLayoutProps) {
  return (
    <div className={`min-h-screen bg-gradient-to-br ${
      isAdminMode 
        ? 'from-background via-destructive/10 to-background' 
        : 'from-background via-accent/30 to-background'
    } flex flex-col`}>
      <div className="container mx-auto px-4 py-8 flex-1 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <Link 
              to="/" 
              className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
            <div className="flex justify-center mb-4">
              <div className={`p-3 ${
                isAdminMode ? 'bg-destructive/10' : 'bg-primary/10'
              } rounded-full`}>
                {isAdminMode ? (
                  <Shield className={`h-8 w-8 ${isAdminMode ? 'text-destructive' : 'text-primary'}`} />
                ) : (
                  <User className="h-8 w-8 text-primary" />
                )}
              </div>
            </div>
            <h1 className="text-2xl font-bold text-foreground">
              {isAdminMode ? 'Administrator Access' : 'Welcome to Apply AI'}
            </h1>
            <p className="text-muted-foreground mt-2">
              {isAdminMode 
                ? 'Secure sign-in for system administrators' 
                : 'Sign in to access your account'}
            </p>
          </div>

          {children}

          {isAdminMode && (
            <p className="text-center text-xs text-muted-foreground mt-6">
              Protected by role-based access control. Unauthorized access attempts will be reported.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
