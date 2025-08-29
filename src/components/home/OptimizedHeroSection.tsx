
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Sparkles, TrendingUp, Users, Award, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OptimizedHeroSectionProps {
  className?: string;
}

export function OptimizedHeroSection({ className }: OptimizedHeroSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/jobs?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const stats = [
    { icon: Users, label: 'Active Users', value: '50K+' },
    { icon: TrendingUp, label: 'Job Matches', value: '95%' },
    { icon: Award, label: 'Success Rate', value: '87%' }
  ];

  const features = [
    'AI-Powered Job Matching',
    'Real-time Interview Prep',
    'Smart Application Tracking',
    'Career Path Analytics'
  ];

  return (
    <section className={cn(
      "relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5",
      "pt-16 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-32",
      className
    )}>
      {/* Background Effects */}
      <div className="absolute inset-0 -z-10">
        <div className={cn(
          "absolute top-1/4 left-1/4 w-72 h-72 bg-primary/10 rounded-full",
          "blur-3xl animate-pulse"
        )} />
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content Section */}
          <div className="text-center lg:text-left">
            <Badge variant="secondary" className="mb-4 inline-flex items-center gap-2">
              <Sparkles className="h-3 w-3" />
              AI-Powered Career Platform
            </Badge>

            <h1 className={cn(
              "text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight",
              "bg-gradient-to-r from-primary via-primary/80 to-secondary bg-clip-text text-transparent",
              "mb-6"
            )}>
              Land Your Dream Job with AI
            </h1>

            <p className={cn(
              "text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl",
              "lg:max-w-none"
            )}>
              Experience the future of job searching with our AI-powered platform. 
              Get personalized matches, practice interviews, and accelerate your career journey.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className={cn(
              "flex flex-col sm:flex-row gap-3 mb-8 max-w-lg mx-auto lg:mx-0"
            )}>
              <div className={cn(
                "relative flex-1"
              )}>
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search jobs, companies, or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 text-base"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 px-8">
                Search Jobs
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </form>

            {/* Feature Tags */}
            <div className={cn(
              "flex flex-wrap gap-2 justify-center lg:justify-start mb-8"
            )}>
              {features.map((feature, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {feature}
                </Badge>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className={cn(
              "flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            )}>
              <Button size="lg" className="h-12 px-8">
                Get Started Free
              </Button>
              <Button variant="outline" size="lg" className="h-12 px-8">
                Watch Demo
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-6">
            <div className={cn(
              "grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4"
            )}>
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Card key={index} className="hover:shadow-lg transition-all duration-300 hover:scale-105">
                    <CardContent className="p-6 text-center">
                      <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <div className="text-2xl font-bold text-foreground mb-1">
                        {stat.value}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {stat.label}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Success Story Card */}
            <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Award className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Success Story</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      "AIApply helped me land my dream job at a Fortune 500 company. 
                      The AI matching was spot-on!"
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-primary/20 rounded-full" />
                      <span className="text-xs font-medium">Sarah Chen, Software Engineer</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
