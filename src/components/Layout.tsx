import { ReactNode, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BrainCircuit, Home, FileText, Settings, Menu, Target, BookOpen, Puzzle, User, LogOut, Building2, LayoutDashboard } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { useAuth } from "@/hooks/useAuth";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const { user, signOut, isAuthenticated } = useAuth();

  const navigation = [
    { name: "For Employers", href: "/employer-partnership", icon: Building2 },
    ...(isAuthenticated ? [
      { name: "Recommendations", href: "/recommendations", icon: Target },
      { name: "Interview Prep", href: "/interview-prep", icon: BookOpen },
      { name: "Integrations", href: "/integrations", icon: Puzzle },
    ] : []),
  ];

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
              <nav className="flex space-x-1">
                {navigation.map((item) => {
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
                })}
              </nav>
              
              {/* Auth Section */}
              <div className="flex items-center space-x-2">
                {isAuthenticated ? (
                  <>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/dashboard" className="flex items-center space-x-2">
                        <LayoutDashboard className="h-4 w-4" />
                        <span className="hidden lg:inline">Dashboard</span>
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/admin" className="flex items-center space-x-2">
                        <Settings className="h-4 w-4" />
                        <span className="hidden lg:inline">Admin</span>
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/profile" className="flex items-center space-x-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">
                            {user?.user_metadata?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="hidden lg:inline">Profile</span>
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm" onClick={signOut}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <Button variant="default" size="sm" asChild>
                    <Link to="/auth" className="flex items-center space-x-2">
                      <User className="h-4 w-4" />
                      <span>Sign In</span>
                    </Link>
                  </Button>
                )}
                
                {/* Theme Toggle */}
                <ModeToggle />
              </div>
            </div>

            {/* Mobile Navigation */}
            {isMobile && (
              <div className="md:hidden flex items-center space-x-2">
                <ModeToggle />
                <Sheet open={isOpen} onOpenChange={setIsOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <Menu className="h-5 w-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-64">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-2">
                        <BrainCircuit className="h-6 w-6 text-primary" />
                        <span className="text-lg font-bold text-foreground">AI Apply</span>
                      </div>
                    </div>
                    <nav className="flex flex-col space-y-2">
                      {navigation.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.href;
                        return (
                          <Button
                            key={item.name}
                            variant={isActive ? "default" : "ghost"}
                            size="sm"
                            asChild
                            className="justify-start transition-all duration-200"
                            onClick={() => setIsOpen(false)}
                          >
                            <Link to={item.href} className="flex items-center space-x-2">
                              <Icon className="h-4 w-4" />
                              <span>{item.name}</span>
                            </Link>
                          </Button>
                        );
                      })}
                      
                      {/* Mobile Auth Section */}
                      <div className="pt-4 border-t border-border/50 space-y-2">
                        {isAuthenticated ? (
                          <>
                            <Button variant="ghost" size="sm" asChild className="justify-start">
                              <Link to="/dashboard" className="flex items-center space-x-2" onClick={() => setIsOpen(false)}>
                                <LayoutDashboard className="h-4 w-4" />
                                <span>Dashboard</span>
                              </Link>
                            </Button>
                            <Button variant="ghost" size="sm" asChild className="justify-start">
                              <Link to="/admin" className="flex items-center space-x-2" onClick={() => setIsOpen(false)}>
                                <Settings className="h-4 w-4" />
                                <span>Admin</span>
                              </Link>
                            </Button>
                            <Button variant="ghost" size="sm" asChild className="justify-start">
                              <Link to="/profile" className="flex items-center space-x-2" onClick={() => setIsOpen(false)}>
                                <User className="h-4 w-4" />
                                <span>Profile</span>
                              </Link>
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => { signOut(); setIsOpen(false); }} className="justify-start w-full">
                              <LogOut className="h-4 w-4 mr-2" />
                              Sign Out
                            </Button>
                          </>
                        ) : (
                          <Button variant="default" size="sm" asChild className="justify-start w-full">
                            <Link to="/auth" className="flex items-center space-x-2" onClick={() => setIsOpen(false)}>
                              <User className="h-4 w-4" />
                              <span>Sign In</span>
                            </Link>
                          </Button>
                        )}
                      </div>
                    </nav>
                  </SheetContent>
                </Sheet>
              </div>
            )}
          </div>
        </div>
      </header>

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