
import { ReactNode, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { BrainCircuit, Menu, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { ModeToggle } from "@/components/ui/mode-toggle";
import SecuredNavigation from "@/components/navigation/SecuredNavigation";
import PublicNavigation from "@/components/navigation/PublicNavigation";
import NavigationLink from "@/components/navigation/NavigationLink";
import Footer from "@/components/Footer";
import { publicNavigation } from "@/config/navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const pathnames = location.pathname.split("/").filter(Boolean);
  const formatSegment = (seg: string) => {
    if (/^[0-9a-fA-F-]{10,}$/.test(seg)) return "Details";
    return seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  // Show all public navigation items in desktop/tablet header
  const desktopNavItems = publicNavigation;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      {/* Header - Optimized for all device types */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            <Link to="/" className="flex items-center space-x-2">
              <BrainCircuit className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-primary" />
              <span className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground">Apply AI</span>
            </Link>
            
            {/* Desktop/Tablet Navigation */}
            <div className="hidden md:flex items-center space-x-3 lg:space-x-4">
              <nav className="flex space-x-1">
                {desktopNavItems.map((item) => (
                  <NavigationLink 
                    key={item.name} 
                    item={item} 
                    variant="default"
                  />
                ))}
              </nav>
              <div className="flex items-center space-x-2">
                <ModeToggle />
                {!isAuthenticated && (
                  <>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="default" size="sm" className="text-sm lg:text-base">
                          Sign In
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem asChild>
                          <Link to="/auth" className="flex items-center cursor-pointer">
                            <BrainCircuit className="h-4 w-4 mr-2" />
                            <div>
                              <div className="font-medium">User Sign In</div>
                              <div className="text-xs text-muted-foreground">Job seekers & employers</div>
                            </div>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link to="/admin/auth" className="flex items-center cursor-pointer">
                            <Shield className="h-4 w-4 mr-2 text-destructive" />
                            <div>
                              <div className="font-medium">Administrator</div>
                              <div className="text-xs text-muted-foreground">Secure admin access</div>
                            </div>
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                )}
              </div>
            </div>

            {/* Mobile/Small Tablet Navigation */}
            <div className="flex items-center space-x-2 md:hidden">
              <ModeToggle />
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" aria-label="Open navigation menu" className="p-2">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80 p-0 z-[100]">
                  <div className="flex flex-col h-full bg-background">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 sm:p-6 border-b bg-background">
                      <div className="flex items-center space-x-2">
                        <BrainCircuit className="h-6 w-6 text-primary" />
                        <span className="text-lg font-bold text-foreground">Apply AI</span>
                      </div>
                    </div>
                    
                    {/* Navigation Content */}
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-background">
                      {isAuthenticated ? (
                        <SecuredNavigation isMobile={true} onNavigate={() => setIsOpen(false)} />
                      ) : (
                        <PublicNavigation isMobile={true} onNavigate={() => setIsOpen(false)} />
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      <Footer />
    </div>
  );
};

export default Layout;
