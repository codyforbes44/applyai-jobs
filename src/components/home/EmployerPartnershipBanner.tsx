import { Button } from "@/components/ui/button";
import { Building2, Users, Briefcase } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack } from "@/components/ui/responsive";

export const EmployerPartnershipBanner = () => {
  const navigate = useNavigate();

  const companies = [
    "Google", "Microsoft", "Amazon", "Meta", "Apple", "Netflix", 
    "Tesla", "Adobe", "Salesforce", "Oracle"
  ];

  return (
    <section className="py-12 sm:py-16 md:py-24 bg-gradient-to-br from-primary/5 via-background to-accent/10">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <ResponsiveGrid cols={{ mobile: 1, tabletLandscape: 2 }} gap="lg" className="items-stretch">
          {/* For Job Seekers */}
          <div className="bg-card rounded-2xl p-6 sm:p-8 border shadow-lg">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold mb-3">For Job Seekers</h3>
            <p className="text-sm sm:text-base text-muted-foreground mb-6">
              Connect with top employers through AI-powered interviews. 
              Practice, get feedback, and land your dream job—all for free.
            </p>
            <ul className="space-y-2 mb-6">
              <li className="flex items-center text-sm">
                <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                Free AI interviews forever
              </li>
              <li className="flex items-center text-sm">
                <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                Instant feedback & guidance
              </li>
              <li className="flex items-center text-sm">
                <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                Direct access to hiring managers
              </li>
            </ul>
            <Button 
              onClick={() => navigate('/jobs')}
              className="w-full min-h-[48px]"
            >
              Start Your Interview
            </Button>
          </div>

          {/* For Employers */}
          <div className="bg-card rounded-2xl p-6 sm:p-8 border shadow-lg">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold mb-3">For Employers</h3>
            <p className="text-sm sm:text-base text-muted-foreground mb-6">
              Screen candidates faster with AI-powered interviews. 
              Post jobs, review AI-scored candidates, and hire top talent.
            </p>
            <ul className="space-y-2 mb-6">
              <li className="flex items-center text-sm">
                <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                AI-powered candidate screening
              </li>
              <li className="flex items-center text-sm">
                <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                Reduce time-to-hire by 70%
              </li>
              <li className="flex items-center text-sm">
                <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                Access pre-screened talent pool
              </li>
            </ul>
            <Button 
              onClick={() => navigate('/employer-partnership')}
              variant="outline"
              className="w-full min-h-[48px]"
            >
              Learn About Hiring Solutions
            </Button>
          </div>
        </ResponsiveGrid>

        {/* Company Logos */}
        <div className="mt-12 sm:mt-16 text-center">
          <p className="text-xs sm:text-sm text-muted-foreground mb-6 flex items-center justify-center gap-2">
            <Briefcase className="h-4 w-4" />
            Top companies hiring through Apply AI
          </p>
          <ResponsiveStack 
            direction={{ mobile: 'row' }} 
            gap="lg" 
            justify="center" 
            align="center"
            className="flex-wrap opacity-60"
          >
            {companies.slice(0, 6).map((company, index) => (
              <div 
                key={index} 
                className="text-sm sm:text-lg font-semibold text-muted-foreground hover:text-foreground transition-colors"
              >
                {company}
              </div>
            ))}
          </ResponsiveStack>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
