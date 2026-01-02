import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, User, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ResponsiveContainer } from '@/components/ui/responsive-components';

interface AuthFormLayoutProps {
  children: ReactNode;
  isAdminMode?: boolean;
}

export function AuthFormLayout({ children, isAdminMode = false }: AuthFormLayoutProps) {
  return (
    <div className={cn(
      "min-h-screen flex flex-col bg-gradient-to-br",
      isAdminMode 
        ? 'from-background via-destructive/10 to-background' 
        : 'from-background via-accent/30 to-background'
    )}>
      {/* Safe area padding for notched devices */}
      <div className="container mx-auto flex-1 flex items-center justify-center px-4 py-6 sm:py-8 pt-safe pb-safe">
        <ResponsiveContainer maxWidth="md" className="w-full">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8">
            <Link 
              to="/" 
              className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors text-sm mb-4 sm:mb-6 min-h-[44px] sm:min-h-0"
            >
              <ArrowLeft className="mr-2 h-5 w-5 sm:h-4 sm:w-4" />
              Back to Home
            </Link>
            
            {/* Icon */}
            <div className="flex justify-center mb-4">
              <div className={cn(
                "rounded-full p-3 sm:p-3",
                isAdminMode ? 'bg-destructive/10' : 'bg-primary/10'
              )}>
                {isAdminMode ? (
                  <Shield className="text-destructive h-8 w-8 sm:h-8 sm:w-8" />
                ) : (
                  <User className="text-primary h-8 w-8 sm:h-8 sm:w-8" />
                )}
              </div>
            </div>
            
            {/* Title */}
            <h1 className="font-bold text-foreground text-xl sm:text-2xl">
              {isAdminMode ? 'Administrator Access' : 'Welcome to Apply AI'}
            </h1>
            <p className="text-muted-foreground mt-2 text-sm sm:text-base">
              {isAdminMode 
                ? 'Secure sign-in for system administrators' 
                : 'Sign in to access your account'}
            </p>
          </div>

          {/* Content */}
          {children}

          {/* Footer */}
          {isAdminMode && (
            <p className="text-center text-muted-foreground mt-6 text-xs px-2 sm:px-0">
              Protected by role-based access control. Unauthorized access attempts will be reported.
            </p>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
