
import { ReactNode, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { BrainCircuit, Menu } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/useAuth";
import { ModeToggle } from "@/components/ui/mode-toggle";
import SecuredNavigation from "@/components/navigation/SecuredNavigation";
import PublicNavigation from "@/components/navigation/PublicNavigation";
import NavigationLink from "@/components/navigation/NavigationLink";
import Footer from "@/components/Footer";
import { publicNavigation } from "@/config/navigation";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const pathnames = location.pathname.split("/").filter(Boolean);
  const formatSegment = (seg: string) => {
    if (/^[0-9a-fA-F-]{10,}$/.test(seg)) return "Details";
    return seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  // Show key navigation items in desktop header
  const desktopNavItems = publicNavigation.slice(0, 4); // Show Jobs, Pricing, How It Works, Employers

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <BrainCircuit className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              <span className="text-lg sm:text-xl font-bold text-foreground">Apply AI</span>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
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
                  <Button asChild variant="default" size="sm">
                    <Link to="/auth">Sign In</Link>
                  </Button>
                )}
              </div>
            </div>

            {/* Mobile Navigation */}
            <div className="flex items-center space-x-2">
              <div className="md:hidden">
                <ModeToggle />
              </div>
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" aria-label="Open navigation menu">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80 p-0 z-[100]">
                  <div className="flex flex-col h-full bg-background">
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b bg-background">
                      <div className="flex items-center space-x-2">
                        <BrainCircuit className="h-6 w-6 text-primary" />
                        <span className="text-lg font-bold text-foreground">Apply AI</span>
                      </div>
                    </div>
                    
                    {/* Navigation Content */}
                    <div className="flex-1 overflow-y-auto p-6 bg-background">
                      {isAuthenticated ? (
                        <SecuredNavigation isMobile={isMobile} onNavigate={() => setIsOpen(false)} />
                      ) : (
                        <PublicNavigation isMobile={isMobile} onNavigate={() => setIsOpen(false)} />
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
