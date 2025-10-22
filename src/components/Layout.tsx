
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

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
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
            <div className="flex items-center space-x-3">
              {isAuthenticated && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="hidden lg:flex p-2"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                >
                  <Menu className="h-5 w-5" />
                </Button>
              )}
              <Link to="/" className="flex items-center space-x-2">
                <BrainCircuit className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-primary" />
                <span className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground">Apply AI</span>
              </Link>
            </div>
            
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
                {!isAuthenticated ? (
                  <>
                    <Button asChild variant="default" size="sm" className="text-sm lg:text-base font-semibold">
                      <Link to="/auth">Sign In / Sign Up</Link>
                    </Button>
                    <Button asChild variant="outline" size="sm" className="text-xs lg:text-sm">
                      <Link to="/admin/auth" className="flex items-center gap-1">
                        <Shield className="h-3 w-3 lg:h-4 lg:w-4" />
                        Admin
                      </Link>
                    </Button>
                  </>
                ) : (
                  <Button asChild variant="default" size="sm" className="text-sm lg:text-base">
                    <Link to="/dashboard">Dashboard</Link>
                  </Button>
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

      {/* Main Content with Sidebar for Authenticated Users */}
      <div className="flex">
        {/* Desktop Sidebar */}
        {isAuthenticated && (
          <aside 
            className={`hidden lg:block sticky top-16 h-[calc(100vh-4rem)] border-r bg-background/95 backdrop-blur-sm transition-all duration-300 ${
              isSidebarOpen ? 'w-64' : 'w-0 border-0'
            } overflow-hidden`}
          >
            <div className="h-full overflow-y-auto p-6">
              <SecuredNavigation />
            </div>
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1">
          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default Layout;
