import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AuthRequiredProps {
  title?: string;
  description?: string;
  action?: string;
  className?: string;
}

export function AuthRequired({ 
  title = "Authentication Required", 
  description = "Sign in to access this content and features",
  action = "Sign In",
  className = ""
}: AuthRequiredProps) {
  return (
    <Card className={`border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 ${className}`}>
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <Shield className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="flex items-center justify-center gap-2">
          <Lock className="h-5 w-5" />
          {title}
        </CardTitle>
        <CardDescription className="text-base">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Access to this content requires authentication for security and data protection.
          </p>
          <div className="flex gap-2 justify-center">
            <Button asChild>
              <Link to="/auth">{action}</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/">Return Home</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function AuthRequiredBanner({ message = "Sign in to view full details" }: { message?: string }) {
  return (
    <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 text-center">
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Lock className="h-4 w-4" />
        <span>{message}</span>
        <Button size="sm" variant="outline" asChild>
          <Link to="/auth">Sign In</Link>
        </Button>
      </div>
    </div>
  );
}