import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { BrainCircuit, Menu, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { ModeToggle } from "@/components/ui/mode-toggle";
import SecuredNavigation from "@/components/navigation/SecuredNavigation";
import PublicNavigation from "@/components/navigation/PublicNavigation";
import NavigationLink from "@/components/navigation/NavigationLink";
import Footer from "@/components/Footer";
import { publicNavigation } from "@/config/navigation";
import { AppSidebar } from "@/components/navigation/AppSidebar";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const { isAuthenticated } = useAuth();

  // Show all public navigation items in desktop/tablet header
  const desktopNavItems = publicNavigation;

  if (isAuthenticated) {
    return (
      <SidebarProvider defaultOpen={true}>
        <div className="min-h-screen flex w-full bg-gradient-to-br from-background via-accent/20 to-background">
          {/* Desktop Sidebar - hidden on mobile */}
          <div className="hidden lg:block">
            <AppSidebar />
          </div>
          
          <div className="flex-1 flex flex-col w-full">
            {/* Header */}
            <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-40 w-full">
              <div className="flex justify-between items-center h-14 sm:h-16 px-3 sm:px-4 md:px-6 lg:px-8">
                <div className="flex items-center space-x-3">
                  {/* Desktop Sidebar Trigger */}
                  <SidebarTrigger className="hidden lg:flex" />
                  
                  <Link to="/" className="flex items-center space-x-2">
                    <BrainCircuit className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-primary" />
                    <span className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground">Apply AI</span>
                  </Link>
                </div>
                
                <div className="flex items-center space-x-2">
                  <ModeToggle />
                  
                  {/* Desktop Quick Link */}
                  <Button asChild variant="default" size="sm" className="hidden lg:flex text-sm lg:text-base">
                    <Link to="/dashboard">Dashboard</Link>
                  </Button>
                  
                  {/* Mobile/Tablet Menu */}
                  <div className="lg:hidden">
                    <Sheet>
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
                            <SecuredNavigation isMobile={true} />
                          </div>
                        </div>
                      </SheetContent>
                    </Sheet>
                  </div>
                </div>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 w-full">
              {children}
            </main>

            <Footer />
          </div>
        </div>
      </SidebarProvider>
    );
  }

  // Public (unauthenticated) layout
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
            <div className="hidden md:flex items-center space-x-2 lg:space-x-3">
              <nav className="flex items-center space-x-1">
                {desktopNavItems.map((item) => (
                  <NavigationLink 
                    key={item.name} 
                    item={item} 
                    variant="default"
                  />
                ))}
              </nav>
              <Separator orientation="vertical" className="h-6 mx-2" />
              <div className="flex items-center space-x-2">
                <ModeToggle />
                <Button asChild variant="default" size="sm" className="text-sm lg:text-base font-semibold">
                  <Link to="/auth">Sign In / Sign Up</Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="text-xs lg:text-sm">
                  <Link to="/admin/auth" className="flex items-center gap-1">
                    <Shield className="h-3 w-3 lg:h-4 lg:w-4" />
                    Admin
                  </Link>
                </Button>
              </div>
            </div>

            {/* Mobile/Small Tablet Navigation */}
            <div className="flex items-center space-x-2 md:hidden">
              <ModeToggle />
              <Sheet>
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
                      <PublicNavigation isMobile={true} />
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
