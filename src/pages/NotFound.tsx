import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Home, AlertTriangle } from "lucide-react";
import Layout from "@/components/Layout";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <Layout>
      <div className="min-h-[70vh] flex items-center justify-center">
        <Card className="max-w-lg w-full mx-4 shadow-2xl text-center bg-gradient-to-br from-background to-accent/10">
          <CardHeader>
            <div className="w-24 h-24 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="h-12 w-12 text-destructive" />
            </div>
            <CardTitle className="text-4xl mb-2">404</CardTitle>
            <CardTitle className="text-xl font-medium text-muted-foreground">Page Not Found</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pb-8">
            <div>
              <p className="text-lg text-muted-foreground mb-3">We couldn't find what you're looking for</p>
              <p className="text-sm text-muted-foreground">
                The page you're trying to access doesn't exist or has been moved to a new location.
              </p>
            </div>
            <Button asChild size="lg" className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
              <Link to="/" className="flex items-center gap-2">
                <Home className="h-5 w-5" />
                Return to Apply AI Home
              </Link>
            </Button>
            <p className="text-sm text-muted-foreground mt-4">
              Need help? Contact us at <a href="mailto:support@aiapply.dev" className="text-primary hover:underline">support@aiapply.dev</a>
            </p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default NotFound;
