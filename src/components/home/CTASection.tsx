
import { Button } from "@/components/ui/button";
import { ArrowRight, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const CTASection = () => {
  const navigate = useNavigate();

  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-primary/10 to-primary-hover/10 rounded-2xl p-8 md:p-12 border border-primary/20 shadow-xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 rounded-full text-sm font-medium text-primary mb-4">
              🚀 Limited Time: Priority Matching Enabled
            </div>
            
            <h2 className="text-3xl md:text-5xl font-bold mb-4 animate-fade-in-up">
              Join 2,847 Professionals Who{" "}
              <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
                Got Hired This Month
              </span>
            </h2>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in">
              Start your AI interview now and get matched with top employers in 48 hours. 
              Your next career opportunity is one click away.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6 animate-slide-in-up">
            <Button 
              size="lg" 
              onClick={() => navigate('/interview')}
              className="w-full sm:w-auto min-h-[56px] bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary shadow-lg text-base sm:text-lg px-6 sm:px-8 py-4 sm:py-6 active:scale-95 transition-transform"
            >
              Start Your Free AI Interview
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto min-h-[56px] text-base sm:text-lg px-6 sm:px-8 py-4 sm:py-6 active:scale-95 transition-transform"
            >
              Take 2-Min Career Assessment
            </Button>
          </div>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              ✓ No credit card required • ✓ Always free for job seekers • ✓ 95% get interviews within 7 days
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 pt-8 border-t border-primary/20">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">15 min</div>
              <div className="text-sm text-muted-foreground">Average interview time</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">48 hours</div>
              <div className="text-sm text-muted-foreground">To first employer match</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">50K+</div>
              <div className="text-sm text-muted-foreground">Successful hires</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
