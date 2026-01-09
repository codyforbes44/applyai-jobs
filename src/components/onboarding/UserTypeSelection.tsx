import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Building2, Briefcase } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";
import { useNavigate } from "react-router-dom";

export default function UserTypeSelection() {
  const navigate = useNavigate();

  const userTypes = [
    {
      type: "job-seeker",
      title: "Job Seeker",
      description: "Find your next role with AI-powered matching",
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
      description: "Streamline hiring with secure, fraud-preventing interviews",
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
      type: "recruiter",
      title: "Recruiter/HR",
      description: "Enhanced recruiting tools and analytics",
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
    <ResponsiveContainer maxWidth="xl" padding="md" className="py-8 sm:py-12">
      <div className="text-center mb-8 sm:mb-12">
        <ResponsiveText 
          as="h1" 
          size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }} 
          weight="bold" 
          align={{ mobile: 'center' }}
          className="mb-4"
        >
          Welcome to Apply AI
        </ResponsiveText>
        <ResponsiveText 
          size={{ mobile: 'base', tabletPortrait: 'lg', desktop: 'xl' }} 
          align={{ mobile: 'center' }}
          className="text-muted-foreground max-w-3xl mx-auto"
        >
          Choose your path to get started with our AI-powered hiring and career platform
        </ResponsiveText>
      </div>

      <ResponsiveGrid cols={{ mobile: 1, tabletLandscape: 3 }} gap="md">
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
                <Button onClick={userType.action} className="w-full min-h-[44px]">
                  {userType.buttonText}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </ResponsiveGrid>

      <div className="mt-8 sm:mt-12 text-center">
        <p className="text-sm text-muted-foreground">
          Not sure which path is right for you? 
          <Button variant="link" className="text-primary ml-1 min-h-[44px]">
            Take our quick assessment
          </Button>
        </p>
      </div>
    </ResponsiveContainer>
  );
}