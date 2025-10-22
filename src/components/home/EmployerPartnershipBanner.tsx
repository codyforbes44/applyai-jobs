import { Button } from "@/components/ui/button";
import { Building2, Users, Briefcase } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const EmployerPartnershipBanner = () => {
  const navigate = useNavigate();

  const companies = [
    "Google", "Microsoft", "Amazon", "Meta", "Apple", "Netflix", 
    "Tesla", "Adobe", "Salesforce", "Oracle"
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-primary/5 via-background to-accent/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* For Job Seekers */}
          <div className="bg-card rounded-2xl p-8 border shadow-lg">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-2xl font-bold mb-3">For Job Seekers</h3>
            <p className="text-muted-foreground mb-6">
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
              className="w-full"
            >
              Start Your Interview
            </Button>
          </div>

          {/* For Employers */}
          <div className="bg-card rounded-2xl p-8 border shadow-lg">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-2xl font-bold mb-3">For Employers</h3>
            <p className="text-muted-foreground mb-6">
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
              className="w-full"
            >
              Learn About Hiring Solutions
            </Button>
          </div>
        </div>

        {/* Company Logos */}
        <div className="mt-16 text-center">
          <p className="text-sm text-muted-foreground mb-6 flex items-center justify-center gap-2">
            <Briefcase className="h-4 w-4" />
            Top companies hiring through AI Apply
          </p>
          <div className="flex flex-wrap justify-center gap-8 items-center opacity-60">
            {companies.slice(0, 6).map((company, index) => (
              <div 
                key={index} 
                className="text-lg font-semibold text-muted-foreground hover:text-foreground transition-colors"
              >
                {company}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
