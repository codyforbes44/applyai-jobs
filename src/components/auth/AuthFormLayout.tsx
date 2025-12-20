import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, User, Shield } from 'lucide-react';
import { useDeviceType } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface AuthFormLayoutProps {
  children: ReactNode;
  isAdminMode?: boolean;
}

export function AuthFormLayout({ children, isAdminMode = false }: AuthFormLayoutProps) {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';
  const isTablet = deviceType === 'tabletPortrait';

  return (
    <div className={cn(
      "min-h-screen flex flex-col bg-gradient-to-br",
      isAdminMode 
        ? 'from-background via-destructive/10 to-background' 
        : 'from-background via-accent/30 to-background'
    )}>
      {/* Safe area padding for notched devices */}
      <div className={cn(
        "container mx-auto flex-1 flex items-center justify-center",
        isMobile ? "px-4 py-6 pt-safe pb-safe" : "px-4 py-8"
      )}>
        <div className={cn(
          "w-full",
          isMobile ? "max-w-full" : isTablet ? "max-w-lg" : "max-w-md"
        )}>
          {/* Header */}
          <div className={cn(
            "text-center",
            isMobile ? "mb-6" : "mb-8"
          )}>
            <Link 
              to="/" 
              className={cn(
                "inline-flex items-center text-muted-foreground hover:text-foreground transition-colors",
                isMobile ? "text-sm mb-4 min-h-[44px]" : "text-sm mb-6"
              )}
            >
              <ArrowLeft className={cn(
                "mr-2",
                isMobile ? "h-5 w-5" : "h-4 w-4"
              )} />
              Back to Home
            </Link>
            
            {/* Icon */}
            <div className="flex justify-center mb-4">
              <div className={cn(
                "rounded-full",
                isAdminMode ? 'bg-destructive/10' : 'bg-primary/10',
                isMobile ? "p-4" : "p-3"
              )}>
                {isAdminMode ? (
                  <Shield className={cn(
                    "text-destructive",
                    isMobile ? "h-10 w-10" : "h-8 w-8"
                  )} />
                ) : (
                  <User className={cn(
                    "text-primary",
                    isMobile ? "h-10 w-10" : "h-8 w-8"
                  )} />
                )}
              </div>
            </div>
            
            {/* Title */}
            <h1 className={cn(
              "font-bold text-foreground",
              isMobile ? "text-xl" : "text-2xl"
            )}>
              {isAdminMode ? 'Administrator Access' : 'Welcome to Apply AI'}
            </h1>
            <p className={cn(
              "text-muted-foreground mt-2",
              isMobile && "text-sm"
            )}>
              {isAdminMode 
                ? 'Secure sign-in for system administrators' 
                : 'Sign in to access your account'}
            </p>
          </div>

          {/* Content */}
          {children}

          {/* Footer */}
          {isAdminMode && (
            <p className={cn(
              "text-center text-muted-foreground mt-6",
              isMobile ? "text-xs px-4" : "text-xs"
            )}>
              Protected by role-based access control. Unauthorized access attempts will be reported.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
