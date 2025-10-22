
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Sparkles, Play, CheckCircle, Users, TrendingUp, Zap, ArrowRight, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface EngagingHeroSectionProps {
  className?: string;
}

export function EngagingHeroSection({ className }: EngagingHeroSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jobs?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleGetStarted = () => {
    navigate('/jobs');
  };

  const handleWatchDemo = () => {
    // Could integrate with video modal or demo page
    navigate('/guide');
  };

  const socialProof = [
    { count: '50K+', label: 'Job Seekers' },
    { count: '2K+', label: 'Companies' },
    { count: '95%', label: 'Match Rate' }
  ];

  const benefits = [
    'Skip traditional applications',
    'AI-powered matching',
    '24/7 availability',
    'Instant feedback'
  ];

  return (
    <section className={cn(
      "relative min-h-[90vh] lg:min-h-screen flex items-center",
      "bg-gradient-to-br from-background via-primary/5 to-secondary/10",
      "overflow-hidden",
      className
    )}>
      {/* Animated Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Content Section */}
          <div className={cn(
            "text-center lg:text-left space-y-6 lg:space-y-8",
            "transform transition-all duration-1000",
            isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          )}>
            {/* Social Proof Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20">
              <div className="flex -space-x-1">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="w-6 h-6 bg-gradient-to-r from-primary to-secondary rounded-full border-2 border-background" />
                ))}
              </div>
              <span className="text-sm font-medium text-primary">Join 50K+ successful job seekers</span>
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
            </div>

            {/* Main Headline */}
            <div className="space-y-4">
              <h1 className={cn(
                "text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight",
                "bg-gradient-to-r from-foreground via-primary to-secondary bg-clip-text text-transparent"
              )}>
                Find Your Next Career
                <span className="block text-primary">with AI-Powered Interviews</span>
              </h1>
              
              <p className="text-lg sm:text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Skip applications. Start with AI interviews. Get hired in days, not months.
              </p>
            </div>

            {/* Benefits List */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3 max-w-lg mx-auto lg:mx-0">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  <span className="text-sm sm:text-base text-muted-foreground">{benefit}</span>
                </div>
              ))}
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-lg mx-auto lg:mx-0">
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  type="text"
                  placeholder="Search: Software Engineer, Marketing, Design..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-14 text-base border-2 focus:border-primary transition-all duration-300 shadow-lg"
                />
                <Button 
                  type="submit" 
                  size="sm"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 h-10"
                >
                  Search
                </Button>
              </div>
            </form>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button 
                size="lg" 
                onClick={handleGetStarted}
                className="h-14 px-8 text-lg bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary transform hover:scale-105 transition-all duration-300 shadow-xl"
              >
                <Zap className="h-5 w-5 mr-2" />
                Start AI Interview
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
              
              <Button 
                variant="outline" 
                size="lg" 
                onClick={handleWatchDemo}
                className="h-14 px-8 text-lg border-2 hover:bg-primary/5 transform hover:scale-105 transition-all duration-300"
              >
                <Play className="h-5 w-5 mr-2" />
                Watch Demo
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="pt-4">
              <p className="text-sm text-muted-foreground mb-4">Trusted by job seekers at:</p>
              <div className="flex flex-wrap justify-center lg:justify-start gap-4 opacity-60">
                {['Google', 'Microsoft', 'Apple', 'Amazon', 'Meta'].map((company) => (
                  <div key={company} className="px-3 py-1 bg-muted/50 rounded text-sm font-medium">
                    {company}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stats & Social Proof Section */}
          <div className={cn(
            "space-y-6",
            "transform transition-all duration-1000 delay-300",
            isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          )}>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
              {socialProof.map((stat, index) => (
                <Card key={index} className="hover:shadow-lg transition-all duration-300 hover:scale-105 border-primary/20">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-primary mb-2">
                      {stat.count}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {stat.label}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Success Story */}
            <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="flex gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                      "I got 3 job offers in 2 weeks! The AI interviews were amazing - no more waiting for callbacks."
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full" />
                      <div>
                        <div className="text-sm font-semibold">Sarah Chen</div>
                        <div className="text-xs text-muted-foreground">Software Engineer at Google</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card className="border-green-200 bg-green-50/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-green-800">Platform Performance</h3>
                  <TrendingUp className="h-5 w-5 text-green-600" />
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-green-700">Avg. Time to Hire</span>
                    <span className="font-bold text-green-800">7 days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-green-700">Interview Pass Rate</span>
                    <span className="font-bold text-green-800">87%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-green-700">User Satisfaction</span>
                    <span className="font-bold text-green-800">4.9/5</span>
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
