import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";

interface ResponsiveCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg';
}

const paddingClasses = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8'
};

export function ResponsiveCard({ 
  children, 
  className, 
  hover = true,
  padding = 'md'
}: ResponsiveCardProps) {
  return (
    <Card className={cn(
      'w-full transition-all duration-300',
      hover && 'hover:shadow-lg hover:-translate-y-1',
      className
    )}>
      <div className={paddingClasses[padding]}>
        {children}
      </div>
    </Card>
  );
}

interface ResponsiveButtonProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: {
    xs?: "default" | "sm" | "lg" | "icon";
    sm?: "default" | "sm" | "lg" | "icon";
    md?: "default" | "sm" | "lg" | "icon";
    lg?: "default" | "sm" | "lg" | "icon";
  };
  fullWidth?: {
    xs?: boolean;
    sm?: boolean;
    md?: boolean;
    lg?: boolean;
  };
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export function ResponsiveButton({ 
  children, 
  className, 
  variant = "default",
  size = { xs: "default", md: "lg" },
  fullWidth = { xs: true, sm: false },
  onClick,
  disabled,
  type = "button"
}: ResponsiveButtonProps) {
  const sizeClasses = [];
  const widthClasses = [];
  
  // Handle responsive sizing
  if (size.xs) sizeClasses.push(size.xs === "default" ? "" : `${size.xs}`);
  if (size.sm) sizeClasses.push(`sm:${size.sm === "default" ? "" : size.sm}`);
  if (size.md) sizeClasses.push(`md:${size.md === "default" ? "" : size.md}`);
  if (size.lg) sizeClasses.push(`lg:${size.lg === "default" ? "" : size.lg}`);

  // Handle responsive width
  if (fullWidth.xs) widthClasses.push('w-full');
  else widthClasses.push('w-auto');
  
  if (fullWidth.sm !== undefined) {
    widthClasses.push(fullWidth.sm ? 'sm:w-full' : 'sm:w-auto');
  }
  if (fullWidth.md !== undefined) {
    widthClasses.push(fullWidth.md ? 'md:w-full' : 'md:w-auto');
  }
  if (fullWidth.lg !== undefined) {
    widthClasses.push(fullWidth.lg ? 'lg:w-full' : 'lg:w-auto');
  }

  return (
    <Button
      variant={variant}
      size={size.xs}
      className={cn(
        'transition-all duration-300',
        ...widthClasses,
        className
      )}
      onClick={onClick}
      disabled={disabled}
      type={type}
    >
      {children}
    </Button>
  );
}

interface ResponsiveLayoutProps {
  children: React.ReactNode;
  className?: string;
  sidebar?: React.ReactNode;
  sidebarPosition?: 'left' | 'right';
  sidebarWidth?: {
    md?: string;
    lg?: string;
    xl?: string;
  };
  collapseSidebar?: {
    xs?: boolean;
    sm?: boolean;
    md?: boolean;
  };
}

export function ResponsiveLayout({ 
  children, 
  className,
  sidebar,
  sidebarPosition = 'left',
  sidebarWidth = { md: 'w-64', lg: 'w-72', xl: 'w-80' },
  collapseSidebar = { xs: true, sm: true, md: false }
}: ResponsiveLayoutProps) {
  const sidebarClasses = [
    'transition-all duration-300',
    // Handle collapsing
    collapseSidebar.xs ? 'hidden' : 'block',
    collapseSidebar.sm !== undefined ? (collapseSidebar.sm ? 'sm:hidden' : 'sm:block') : '',
    collapseSidebar.md !== undefined ? (collapseSidebar.md ? 'md:hidden' : 'md:block') : 'md:block',
    // Handle width
    sidebarWidth.md || 'md:w-64',
    sidebarWidth.lg || 'lg:w-72',
    sidebarWidth.xl || 'xl:w-80'
  ].filter(Boolean);

  const mainClasses = [
    'flex-1 min-w-0',
    // Adjust margin based on sidebar
    sidebar && !collapseSidebar.md ? (sidebarPosition === 'left' ? 'md:ml-64 lg:ml-72 xl:ml-80' : 'md:mr-64 lg:mr-72 xl:mr-80') : ''
  ].filter(Boolean);

  if (!sidebar) {
    return (
      <div className={cn('w-full', className)}>
        {children}
      </div>
    );
  }

  return (
    <div className={cn('flex min-h-screen', className)}>
      {sidebarPosition === 'left' && sidebar && (
        <aside className={cn(...sidebarClasses)}>
          {sidebar}
        </aside>
      )}
      
      <main className={cn(...mainClasses)}>
        {children}
      </main>
      
      {sidebarPosition === 'right' && sidebar && (
        <aside className={cn(...sidebarClasses)}>
          {sidebar}
        </aside>
      )}
    </div>
  );
}

interface ResponsiveModalProps {
  children: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
  size?: {
    xs?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    sm?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    md?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    lg?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  };
}

const modalSizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-full'
};

export function ResponsiveModal({ 
  children, 
  isOpen, 
  onClose, 
  className,
  size = { xs: 'full', sm: 'md', md: 'lg' }
}: ResponsiveModalProps) {
  if (!isOpen) return null;

  const sizeClasses = [];
  if (size.xs) sizeClasses.push(modalSizeClasses[size.xs]);
  if (size.sm) sizeClasses.push(`sm:${modalSizeClasses[size.sm]}`);
  if (size.md) sizeClasses.push(`md:${modalSizeClasses[size.md]}`);
  if (size.lg) sizeClasses.push(`lg:${modalSizeClasses[size.lg]}`);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={cn(
        'relative w-full mx-4 my-8 bg-background rounded-lg shadow-xl',
        'max-h-[90vh] overflow-auto',
        ...sizeClasses,
        className
      )}>
        {children}
      </div>
    </div>
  );
}