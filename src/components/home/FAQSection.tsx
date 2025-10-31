import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const FAQSection = () => {
  const navigate = useNavigate();

  const faqs = [
    {
      question: "Why do I need multi-factor authentication for a job interview?",
      answer: "MFA protects both you and employers from fraud. Before every interview, you'll receive a 6-digit code via email that verifies your identity. This prevents fake applicants, identity theft, and ensures only genuine candidates are considered. The verification takes less than 1 minute and significantly increases your credibility with employers.",
    },
    {
      question: "What is the 7-step security protocol?",
      answer: "Every interview includes: (1) Job details collection, (2) Contact information, (3) MFA verification with 6-digit code, (4) Compensation & timing acknowledgment, (5) Structured interview questions, (6) ID verification confirmation, (7) Background check consent & knowledge-based authentication. This comprehensive process ensures all applicants are genuine and qualified.",
    },
    {
      question: "What is knowledge-based authentication and why is it required?",
      answer: "Knowledge-based authentication (KBA) asks you a personal question that only you can answer—like describing an artistic experience from your teenage years. This prevents deepfakes and AI-generated applications. Your answer is encrypted and used to verify your identity at in-person interviews. It's the most effective anti-fraud technology available.",
    },
    {
      question: "Do you conduct background checks on all applicants?",
      answer: "Yes, after your interview is submitted, we coordinate background checks including ID verification, education verification, and state/national records. You'll provide consent during the interview process. Any concerning information will be disclosed to you first. Background checks are included at no cost to you as a job seeker.",
    },
    {
      question: "How long does the secure interview process take?",
      answer: "The complete process takes 20-30 minutes: job details (2 min), contact info (1 min), MFA verification (1 min), compensation acknowledgment (1 min), interview questions (15-20 min), security checks (3-5 min). While this is longer than traditional applications, it dramatically reduces fraud and increases your chances of being hired.",
    },
    {
      question: "Is Apply AI really free for job seekers?",
      answer: "Yes! Apply AI is 100% free for job seekers, always. All security features—MFA, background checks, fraud detection—are included at no cost. Employers pay position-based annual fees (salary × 1.30) which covers unlimited verified interviews per position. We never charge candidates.",
    },
    {
      question: "How does the position-based pricing work for employers?",
      answer: "Employers pay an annual fee per position (base salary × 1.30 to include 30% overhead). For example, a $100,000 position costs $130,000/year with unlimited verified interviews. Maximum 5 positions per contract. Volume discounts available: 5% for 3-5 positions, 10% for 5+ positions. All security features included.",
    },
    {
      question: "What happens if an employer finds multiple qualified candidates?",
      answer: "Employers using our job catalog system can have multiple companies interview the same candidate. For example, if you apply for a 'Nursing Position,' three hospitals might each conduct a separate 15-minute interview with custom questions. This natural friction ensures serious applicants while giving you multiple opportunities from one application.",
    },
    {
      question: "How do you prevent fake applicants and deepfakes?",
      answer: "Our 6-layer fraud detection includes: MFA verification, voice analysis for deepfakes, KBA questions, background checks, ID verification, and behavioral pattern monitoring. The system auto-flags suspicious activity (fast submissions, duplicate answers, call center backgrounds) for human review. We have a 100% prevention rate against confirmed fraud attempts.",
    },
    {
      question: "What personal data do you collect and how is it protected?",
      answer: "We collect: name, email, phone, job preferences, interview responses, and KBA answers. All data is encrypted at rest and in transit. KBA responses are flagged for additional encryption and never appear in standard transcripts. You control which employers see your profile. We never sell data. You can delete your account and all data anytime.",
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-accent/5 to-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Frequently Asked{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              Questions
            </span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Everything you need to know about AI-powered job interviews
          </p>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem 
              key={index} 
              value={`item-${index}`}
              className="bg-card border rounded-lg px-6"
            >
              <AccordionTrigger className="text-left hover:no-underline">
                <span className="font-semibold">{faq.question}</span>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="mt-12 text-center bg-primary/5 rounded-xl p-8 border border-primary/20">
          <h3 className="text-xl font-bold mb-3">Still have questions?</h3>
          <p className="text-muted-foreground mb-6">
            Chat with our AI assistant to get instant answers to your specific questions
          </p>
          <Button 
            onClick={() => navigate('/ai-chat')}
            size="lg"
          >
            <MessageSquare className="mr-2 h-5 w-5" />
            Chat with AI Assistant
          </Button>
        </div>
      </div>
    </section>
  );
};
