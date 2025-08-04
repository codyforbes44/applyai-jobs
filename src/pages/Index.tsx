import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin, BrainCircuit, Zap, Clock, Users, ArrowRight, TrendingUp, Building2, Briefcase } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";

const Index = () => {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const navigate = useNavigate();

  const handleSearch = () => {
    navigate("/jobs");
  };

  const popularSearches = [
    "Remote Work", "Software Engineer", "Marketing Manager", "Data Analyst", 
    "Product Manager", "Sales Representative", "Customer Service", "Nurse"
  ];

  const popularLocations = [
    "New York, NY", "San Francisco, CA", "Chicago, IL", "Austin, TX",
    "Seattle, WA", "Boston, MA", "Remote", "Los Angeles, CA"
  ];

  return (
    <Layout>
      <div className="min-h-screen">
        {/* Hero Search Section */}
        <section className="bg-gradient-to-br from-primary/5 via-background to-accent/5 py-8 sm:py-12 md:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4">
                Find your next job with AI
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
                Apply instantly and get interviewed by AI. Fast, fair, and available 24/7.
              </p>
            </div>

            {/* Search Bar */}
            <div className="max-w-4xl mx-auto">
              <Card className="shadow-lg border-0 bg-background/95 backdrop-blur-sm">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col lg:flex-row gap-3 lg:gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Job title, keywords, or company"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        className="pl-10 h-12 text-base border-border/50"
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      />
                    </div>
                    <div className="flex-1 relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="City, state, or remote"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="pl-10 h-12 text-base border-border/50"
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      />
                    </div>
                    <Button 
                      onClick={handleSearch}
                      size="lg" 
                      variant="gradient"
                      className="h-12 px-6 sm:px-8 w-full lg:w-auto text-base font-medium"
                    >
                      Find jobs
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Popular Searches */}
              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground mb-3">Popular searches:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {popularSearches.slice(0, 6).map((search) => (
                    <Button
                      key={search}
                      variant="outline"
                      size="sm"
                      className="text-xs sm:text-sm h-8 px-3 border-border/50 hover:bg-accent/50"
                      onClick={() => {
                        setJobTitle(search);
                        handleSearch();
                      }}
                    >
                      {search}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-8 border-y border-border/30 bg-accent/20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-primary">24/7</div>
                <div className="text-sm text-muted-foreground">AI Interviews</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-primary">48hrs</div>
                <div className="text-sm text-muted-foreground">Response Time</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-primary">100%</div>
                <div className="text-sm text-muted-foreground">Fair Evaluation</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-primary">1 Min</div>
                <div className="text-sm text-muted-foreground">To Apply</div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">How it works</h2>
              <p className="text-lg text-muted-foreground">Get hired in 3 simple steps</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">1</span>
                </div>
                <h3 className="text-xl font-semibold mb-3">Search & Apply</h3>
                <p className="text-muted-foreground">Find jobs that match your skills. Apply instantly with just your name and email.</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">2</span>
                </div>
                <h3 className="text-xl font-semibold mb-3">AI Interview</h3>
                <p className="text-muted-foreground">Complete a personalized AI interview at your convenience, available 24/7.</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">3</span>
                </div>
                <h3 className="text-xl font-semibold mb-3">Get Hired</h3>
                <p className="text-muted-foreground">Receive feedback within 48 hours and connect directly with employers.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-12 sm:py-16 bg-accent/20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-12">Why job seekers choose us</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300">
                <CardContent className="p-6 text-center">
                  <Zap className="h-8 w-8 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Instant Applications</h3>
                  <p className="text-sm text-muted-foreground">No lengthy forms or resume uploads needed</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300">
                <CardContent className="p-6 text-center">
                  <Clock className="h-8 w-8 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Fast Process</h3>
                  <p className="text-sm text-muted-foreground">Complete hiring process in days, not weeks</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300">
                <CardContent className="p-6 text-center">
                  <Users className="h-8 w-8 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Fair Evaluation</h3>
                  <p className="text-sm text-muted-foreground">AI removes bias from the hiring process</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300">
                <CardContent className="p-6 text-center">
                  <BrainCircuit className="h-8 w-8 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">24/7 Available</h3>
                  <p className="text-sm text-muted-foreground">Interview on your schedule, anytime</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Ready to find your dream job?</h2>
            <p className="text-lg text-muted-foreground mb-8">Join thousands of job seekers using AI-powered hiring</p>
            <Button asChild size="lg" variant="gradient" className="px-8 py-4 text-lg">
              <Link to="/jobs">
                Start your job search
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Index;
