import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, DollarSign, Users, Calendar, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";

const Jobs = () => {
  const jobs = [
    {
      id: 1,
      title: "Senior Software Engineer",
      company: "TechCorp Inc.",
      location: "Remote",
      salary: "$120,000 - $160,000",
      type: "Full-time",
      posted: "2 days ago",
      applicants: 23,
      description: "We're looking for a senior software engineer to join our growing team. You'll work on cutting-edge projects using React, TypeScript, and cloud technologies.",
      requirements: ["5+ years experience", "React/TypeScript", "Cloud platforms", "Team leadership"],
      benefits: ["Health insurance", "401k matching", "Flexible PTO", "Remote work"],
      startDate: "February 15, 2024"
    },
    {
      id: 2,
      title: "Product Manager",
      company: "Innovation Labs",
      location: "San Francisco, CA",
      salary: "$140,000 - $180,000",
      type: "Full-time",
      posted: "1 week ago",
      applicants: 31,
      description: "Lead product strategy and development for our AI-powered platform. Work with cross-functional teams to deliver exceptional user experiences.",
      requirements: ["3+ years PM experience", "AI/ML knowledge", "Agile methodology", "Analytics tools"],
      benefits: ["Equity package", "Health insurance", "Commuter benefits", "Learning budget"],
      startDate: "March 1, 2024"
    }
  ];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            AI-Powered Job Opportunities
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Experience the future of hiring. Apply with just your name and email, 
            then complete an AI interview to fast-track your application process.
          </p>
        </div>

        {/* Features Banner */}
        <div className="bg-gradient-to-r from-primary/10 to-accent border border-border/50 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-center">How Our AI Hiring Process Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Simple Application</h3>
              <p className="text-sm text-muted-foreground">Just enter your name and email to get started</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">AI Interview</h3>
              <p className="text-sm text-muted-foreground">40-minute automated interview available 24/7</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Fast Response</h3>
              <p className="text-sm text-muted-foreground">Receive feedback within 48 hours</p>
            </div>
          </div>
        </div>

        {/* Job Listings */}
        <div className="space-y-6">
          {jobs.map((job) => (
            <Card key={job.id} className="shadow-lg hover:shadow-xl transition-all duration-300 border-border/50">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl mb-2">{job.title}</CardTitle>
                    <CardDescription className="text-lg font-medium text-foreground">{job.company}</CardDescription>
                  </div>
                  <Badge variant="secondary" className="ml-4">
                    {job.type}
                  </Badge>
                </div>
                
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-4">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {job.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4" />
                    {job.salary}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {job.posted}
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {job.applicants} applicants
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Start: {job.startDate}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <p className="text-muted-foreground mb-4">{job.description}</p>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">Requirements:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {job.requirements.map((req, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Benefits:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {job.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-success rounded-full" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="bg-accent/30 border-t border-border/30">
                <div className="flex justify-between items-center w-full">
                  <div className="text-sm text-muted-foreground">
                    AI interview takes ~40 minutes • Response within 48 hours
                  </div>
                  <Button asChild variant="gradient" size="lg">
                    <Link to={`/apply/${job.id}`}>
                      Apply Now with AI Interview
                    </Link>
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Jobs;