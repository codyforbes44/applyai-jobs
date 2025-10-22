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
      question: "Is AI Apply really free for job seekers?",
      answer: "Yes! AI Apply is 100% free for job seekers, always. We believe everyone deserves access to cutting-edge AI interview technology. Employers pay to post jobs and access our talent pool, which allows us to keep the platform free for candidates.",
    },
    {
      question: "How accurate is the AI interviewer?",
      answer: "Our AI interviewer is powered by OpenAI's GPT-4 and Anthropic's Claude, the most advanced language models available. The AI is trained on millions of real interviews and provides feedback that's been validated by hiring professionals. Many users report that our AI interviews feel more natural than traditional phone screens.",
    },
    {
      question: "What happens to my data and interview recordings?",
      answer: "Your privacy is our top priority. All interview data is encrypted and stored securely. You control who sees your interviews—employers only see your results if you choose to apply to their jobs. We never sell your personal data, and you can delete your account and all associated data at any time.",
    },
    {
      question: "Do real employers see my AI interviews?",
      answer: "Yes! When you complete an AI interview and apply for a job, employers receive a detailed interview report including your responses, AI-generated insights, and fit scores. However, you control which applications to submit. Practice interviews are private and only visible to you.",
    },
    {
      question: "How long does an AI interview take?",
      answer: "Most AI interviews take 15-25 minutes, depending on the role and your responses. The AI adapts to your pace—there's no rush. You can also pause and resume later if needed. Practice mode interviews can be as short or long as you want.",
    },
    {
      question: "Can I practice before a real interview?",
      answer: "Absolutely! That's one of the best features. Use our Interview Prep Academy to practice unlimited times with AI feedback. Practice different types of questions, industries, and difficulty levels. When you're confident, apply for real jobs.",
    },
    {
      question: "How does AI Apply match me with jobs?",
      answer: "Our matching algorithm analyzes your skills, experience, preferences, and interview performance. It then compares this with job requirements and company culture to generate personalized recommendations. The more you use the platform, the smarter the recommendations become.",
    },
    {
      question: "What if I don't have much work experience?",
      answer: "AI Apply is perfect for early-career professionals! The AI interviewer focuses on your potential, skills, and how you think—not just your years of experience. Many entry-level and junior roles are specifically looking for candidates with strong fundamentals, which our AI helps you demonstrate.",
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
