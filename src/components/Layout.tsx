import { ReactNode, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { BrainCircuit, Menu, Building2, FileText, User, MessageCircle } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { useAuth } from "@/hooks/useAuth";
import SecuredNavigation from "@/components/navigation/SecuredNavigation";
import PublicNavigation from "@/components/navigation/PublicNavigation";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  // Simplified public navigation for desktop header
  const publicNavigation = [
    { name: "Jobs", href: "/jobs", icon: FileText },
    { name: "For Employers", href: "/employer-partnership", icon: Building2 },
  ];

  const pathnames = location.pathname.split("/").filter(Boolean);
  const formatSegment = (seg: string) => {
    if (/^[0-9a-fA-F-]{10,}$/.test(seg)) return "Details";
    return seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <BrainCircuit className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              <span className="text-lg sm:text-xl font-bold text-foreground">AI Apply</span>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Desktop Navigation - Show relevant links based on auth status */}
              <nav className="flex space-x-1">
                {!isAuthenticated ? (
                  // Public navigation for non-authenticated users
                  publicNavigation.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.href;
                    return (
                      <Button
                        key={item.name}
                        variant={isActive ? "default" : "ghost"}
                        size="sm"
                        asChild
                        className="transition-all duration-200"
                      >
                        <Link to={item.href} className="flex items-center space-x-2">
                          <Icon className="h-4 w-4" />
                          <span>{item.name}</span>
                        </Link>
                      </Button>
                    );
                  })
                ) : (
                  // Secured navigation for authenticated users
                  [
                    { name: "Jobs", href: "/jobs", icon: FileText },
                    { name: "Profile", href: "/profile", icon: User },
                  ].map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.href;
                    return (
                      <Button
                        key={item.name}
                        variant={isActive ? "default" : "ghost"}
                        size="sm"
                        asChild
                        className="transition-all duration-200"
                      >
                        <Link to={item.href} className="flex items-center space-x-2">
                          <Icon className="h-4 w-4" />
                          <span>{item.name}</span>
                        </Link>
                      </Button>
                    );
                  })
                )}
              </nav>
            </div>

            {/* Mobile Navigation */}
            <div className="flex items-center space-x-2">
              {!isMobile && <ModeToggle />}
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80 p-0">
                  <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b">
                      <div className="flex items-center space-x-2">
                        <BrainCircuit className="h-6 w-6 text-primary" />
                        <span className="text-lg font-bold text-foreground">AI Apply</span>
                      </div>
                    </div>
                    
                    {/* Navigation Content */}
                    <div className="flex-1 overflow-y-auto p-6">
                      {isAuthenticated ? (
                        <SecuredNavigation isMobile={isMobile} onNavigate={() => setIsOpen(false)} />
                      ) : (
                        <PublicNavigation isMobile={isMobile} onNavigate={() => setIsOpen(false)} />
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
              {isMobile && <ModeToggle />}
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumbs */}
      {location.pathname !== "/" && (
        <nav aria-label="Breadcrumb" className="border-b border-border/40 bg-background/60 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/">Home</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {pathnames.map((segment, idx) => {
                  const href = "/" + pathnames.slice(0, idx + 1).join("/");
                  const isLast = idx === pathnames.length - 1;
                  const label = formatSegment(segment);
                  return (
                    <span key={href} className="flex items-center">
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        {isLast ? (
                          <BreadcrumbPage>{label}</BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink asChild>
                            <Link to={href}>{label}</Link>
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                    </span>
                  );
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>


      {/* Footer */}
      <footer className="bg-secondary/10 border-t border-border/50 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>&copy; 2024 AI Apply. Revolutionizing hiring with AI-powered interviews by Ʒʙɪ.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;