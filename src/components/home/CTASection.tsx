
import { Button } from "@/components/ui/button";
import { ArrowRight, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const CTASection = () => {
  const navigate = useNavigate();

  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-6 animate-fade-in-up">
          Ready to Improve Your Interview Skills?
        </h2>
        
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in">
          Join professionals who are using AI to practice interviews and enhance their job search strategy.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-in-up">
          <Button 
            size="lg" 
            onClick={() => navigate('/interview')}
            className="bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary shadow-lg"
          >
            Start Your First Interview
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          
          <Button 
            variant="outline" 
            size="lg"
            onClick={() => navigate('/ai-chat')}
          >
            <MessageSquare className="mr-2 h-5 w-5" />
            Chat with AI Assistant
          </Button>
        </div>
      </div>
    </section>
  );
};
