import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Building2, Briefcase, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function UserTypeSelection() {
  const navigate = useNavigate();

  const userTypes = [
    {
      type: "job-seeker",
      title: "Job Seeker",
      description: "Find your next cybersecurity role with AI-powered matching",
      icon: Users,
      features: [
        "Voice-powered profile building",
        "Smart job matching",
        "Skills gap analysis",
        "Career path guidance"
      ],
      action: () => navigate("/profile"),
      buttonText: "Start Your Profile"
    },
    {
      type: "employer",
      title: "Employer",
      description: "Streamline hiring for critical cybersecurity positions",
      icon: Building2,
      features: [
        "AI-powered screening",
        "Custom question sets",
        "Skills validation",
        "Reduced bias hiring"
      ],
      action: () => navigate("/employer-partnership"),
      buttonText: "Explore Partnership"
    },
    {
      type: "cybersecurity-pro",
      title: "Cybersecurity Professional",
      description: "Advance your career with specialized tools and insights",
      icon: Shield,
      features: [
        "Career advancement tracking",
        "Certification roadmaps",
        "Salary benchmarking",
        "Industry networking"
      ],
      action: () => navigate("/cybersecurity"),
      buttonText: "Access Hub"
    },
    {
      type: "recruiter",
      title: "Recruiter/HR",
      description: "Enhanced recruiting tools for cybersecurity talent",
      icon: Briefcase,
      features: [
        "Talent pool insights",
        "Skills assessment tools",
        "Market intelligence",
        "Compliance support"
      ],
      action: () => navigate("/admin"),
      buttonText: "View Admin Panel"
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Welcome to AI Apply</h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Choose your path to get started with our AI-powered cybersecurity hiring and career platform
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {userTypes.map((userType) => {
          const IconComponent = userType.icon;
          
          return (
            <Card key={userType.type} className="relative overflow-hidden hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <IconComponent className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>{userType.title}</CardTitle>
                    <CardDescription>{userType.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {userType.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button onClick={userType.action} className="w-full">
                  {userType.buttonText}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-12 text-center">
        <p className="text-sm text-muted-foreground">
          Not sure which path is right for you? 
          <Button variant="link" className="text-primary ml-1">
            Take our quick assessment
          </Button>
        </p>
      </div>
    </div>
  );
}