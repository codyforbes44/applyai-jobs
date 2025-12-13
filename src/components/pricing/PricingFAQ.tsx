import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Brain, Shield, Zap } from "lucide-react";

export const PricingFAQ = () => {
  const faqs = [
    {
      question: "How does the AI-powered job matching work?",
      answer: "Our platform uses advanced AI models from OpenAI and Anthropic to analyze your skills, experience, and preferences. The AI compares this with job requirements to provide highly accurate match scores and personalized recommendations.",
      category: "AI Features"
    },
    {
      question: "What makes the voice interviews different from traditional interviews?",
      answer: "Our voice interviews use ElevenLabs' advanced AI to conduct natural, conversational interviews. The AI analyzes not just your answers but also speech patterns, confidence levels, and communication skills to provide comprehensive feedback.",
      category: "Voice Technology"
    },
    {
      question: "Is my data secure with AI processing?",
      answer: "Absolutely. We use enterprise-grade encryption and follow SOC 2 compliance standards. All AI processing is done securely, and your personal data is never shared with third parties without your explicit consent.",
      category: "Security"
    },
    {
      question: "Can I cancel my subscription anytime?",
      answer: "Yes, you can cancel your subscription at any time. You'll continue to have access to premium features until the end of your current billing period.",
      category: "Billing"
    },
    {
      question: "What AI models do you use?",
      answer: "We use cutting-edge AI models including OpenAI's GPT-4, Anthropic's Claude, and ElevenLabs' voice AI. This combination provides the most comprehensive and accurate recruitment experience available.",
      category: "AI Features"
    },
    {
      question: "Do you offer a free trial?",
      answer: "Yes! Our Free Starter plan allows you to experience our AI features with 5 applications per month. You can upgrade anytime to unlock unlimited access and advanced features.",
      category: "Billing"
    },
    {
      question: "How does the AI assessment work?",
      answer: "Our AI conducts natural voice conversations to assess skills and experience. The system evaluates responses based on role-specific criteria and provides detailed feedback to employers. The matching improves over time as the system learns from outcomes.",
      category: "AI Features"
    },
    {
      question: "Can enterprises customize the AI for their needs?",
      answer: "Yes, our Enterprise plan includes custom AI model training, white-label solutions, and dedicated support to tailor the platform to your organization's specific requirements.",
      category: "Enterprise"
    },
    {
      question: "What is your cancellation policy?",
      answer: "You can cancel anytime with no penalties or fees. You'll continue to have full access until the end of your billing period. Annual plans include a 30-day money-back guarantee.",
      category: "Billing"
    },
    {
      question: "Do you offer refunds?",
      answer: "Annual subscriptions come with a 30-day money-back guarantee. Monthly plans are non-refundable but you can cancel anytime to prevent future charges. Contact support@aiapply.dev for any refund requests.",
      category: "Billing"
    },
    {
      question: "What happens to my data if I cancel?",
      answer: "Your data is retained for 90 days after cancellation in case you want to reactivate. After 90 days, all data is permanently deleted unless you request immediate deletion.",
      category: "Billing"
    },
    {
      question: "Are there any hidden fees?",
      answer: "No hidden fees. All pricing is transparent and includes everything listed in your plan tier. The only additional costs would be for custom integrations or features beyond your plan (Enterprise only).",
      category: "Billing"
    }
  ];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "AI Features": return <Brain className="h-4 w-4" />;
      case "Security": return <Shield className="h-4 w-4" />;
      case "Voice Technology": return <Zap className="h-4 w-4" />;
      default: return null;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "AI Features": return "bg-primary/10 text-primary";
      case "Security": return "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400";
      case "Voice Technology": return "bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold">Frequently Asked Questions</CardTitle>
        <p className="text-muted-foreground mt-2">
          Get answers about our AI-powered recruitment platform
        </p>
      </CardHeader>
      
      <CardContent>
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem 
              key={index} 
              value={`item-${index}`}
              className="border border-border rounded-lg px-4"
            >
              <AccordionTrigger className="text-left hover:no-underline">
                <div className="flex items-start gap-3 text-left">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium">{faq.question}</span>
                    <Badge 
                      variant="secondary" 
                      className={`${getCategoryColor(faq.category)} flex items-center gap-1`}
                    >
                      {getCategoryIcon(faq.category)}
                      {faq.category}
                    </Badge>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pt-2 pb-4">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
};