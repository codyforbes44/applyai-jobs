import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { 
  Search, 
  HelpCircle, 
  Users, 
  Briefcase, 
  Shield, 
  CreditCard, 
  Wrench, 
  Mail 
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

const HelpCenter = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const faqCategories = [
    {
      category: "Getting Started",
      icon: HelpCircle,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
      faqs: [
        {
          question: "How do I create an account?",
          answer: "Click 'Sign Up' in the top right corner. You can register with email or Google. The process takes less than 2 minutes and is completely free for job seekers.",
        },
        {
          question: "Is Apply AI really free for job seekers?",
          answer: "Yes! Job seekers can use all core features—AI interviews, job matching, profile building, and applications—100% free forever. No credit card required. Our pricing is only for employers who want to post jobs.",
        },
        {
          question: "How do I start an AI interview?",
          answer: "After creating your account, click 'Start Interview' on the dashboard or navigate to the Interview page. Choose a job type or general practice interview, and our AI will guide you through the process.",
        },
      ],
    },
    {
      category: "For Job Seekers",
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20",
      faqs: [
        {
          question: "How does the AI interview work?",
          answer: "Our AI conducts voice interviews using ElevenLabs technology. It asks relevant questions based on the job you're applying for, analyzes your responses in real-time, and provides instant feedback on your performance.",
        },
        {
          question: "What happens after I complete an interview?",
          answer: "You'll receive immediate feedback on your interview performance. The interview recording and analysis are shared with employers who posted relevant jobs. You can also use practice interviews to improve your skills without employer visibility.",
        },
        {
          question: "How do I improve my job match score?",
          answer: "Complete your profile with detailed work experience and skills. Take practice interviews to improve your communication scores. Keep your profile updated with new certifications and achievements.",
        },
        {
          question: "Can I retake an interview?",
          answer: "Practice interviews can be retaken unlimited times. Real job interviews can be retaken once if the employer allows it (this varies by company policy).",
        },
      ],
    },
    {
      category: "For Employers",
      icon: Briefcase,
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
      faqs: [
        {
          question: "How do I post a job?",
          answer: "Employers need a paid plan to post jobs. After subscribing, go to your Admin Dashboard and click 'Post New Job.' Fill in the job details, and our AI will optimize the description for better candidate matching.",
        },
        {
          question: "How does AI screening save time?",
          answer: "Our AI conducts initial interviews with all applicants, analyzing responses for relevance, communication skills, and cultural fit. You only review candidates who pass the AI screening, significantly reducing time spent on unqualified applications.",
        },
        {
          question: "Can I integrate with my existing ATS?",
          answer: "Yes! We integrate with Greenhouse, Lever, Workday, BambooHR, iCIMS, and more. Enterprise plans include custom integrations via our REST API.",
        },
        {
          question: "What's included in the implementation process?",
          answer: "All paid plans include onboarding support, ATS integration setup, team training, and ongoing customer success management. Enterprise customers get a dedicated success manager. Typical implementation takes 4 weeks.",
        },
      ],
    },
    {
      category: "Security & Privacy",
      icon: Shield,
      color: "text-red-600",
      bgColor: "bg-red-100 dark:bg-red-900/20",
      faqs: [
        {
          question: "How is my data protected?",
          answer: "We use 256-bit AES encryption for all data, both in transit and at rest. We're SOC 2 Type II compliant and follow GDPR/CCPA regulations. Your data is never shared without your explicit consent.",
        },
        {
          question: "Who can see my interview recordings?",
          answer: "Only employers for jobs you've applied to can access your job interview recordings. Practice interviews are private and never shared. You can delete any interview from your profile at any time.",
        },
        {
          question: "Do you sell my data to third parties?",
          answer: "Never. We do not sell, rent, or share your personal information with third parties for marketing purposes. Your data is used solely to provide our services and improve your job matching.",
        },
      ],
    },
    {
      category: "Billing & Pricing",
      icon: CreditCard,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
      faqs: [
        {
          question: "What are your pricing plans?",
          answer: "We offer three employer plans: Professional ($199/month), Premium ($399/month), and Enterprise (custom pricing). All plans include AI screening, job posting, and ATS integration. Job seekers use the platform free forever.",
        },
        {
          question: "What is your cancellation policy?",
          answer: "You can cancel anytime with no penalties. You'll continue to have access until the end of your billing period. Annual plans come with a 30-day money-back guarantee.",
        },
        {
          question: "Do you offer refunds?",
          answer: "Annual subscriptions include a 30-day money-back guarantee. Monthly subscriptions are non-refundable but you can cancel anytime to prevent future charges. Contact support@aiapply.dev for refund requests.",
        },
        {
          question: "What happens to my data if I cancel?",
          answer: "Your data is retained for 90 days in case you want to reactivate your account. After 90 days, all data is permanently deleted. You can request immediate deletion at any time by contacting support.",
        },
      ],
    },
    {
      category: "Technical Support",
      icon: Wrench,
      color: "text-orange-600",
      bgColor: "bg-orange-100 dark:bg-orange-900/20",
      faqs: [
        {
          question: "What browsers are supported?",
          answer: "We support the latest versions of Chrome, Firefox, Safari, and Edge. For the best experience with voice interviews, we recommend Chrome or Edge.",
        },
        {
          question: "The AI interview isn't working. What should I do?",
          answer: "First, ensure your browser has microphone permissions enabled. Refresh the page and try again. If issues persist, try a different browser or contact support@aiapply.dev with details about the error.",
        },
        {
          question: "Can I use Apply AI on mobile?",
          answer: "Yes! Our platform is fully responsive and works on mobile devices. However, for the best voice interview experience, we recommend using a desktop or laptop with a quality microphone.",
        },
      ],
    },
  ];

  const filteredCategories = faqCategories.map((category) => ({
    ...category,
    faqs: category.faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter((category) => category.faqs.length > 0);

  return (
    <Layout>
      <SEO 
        title="Help Center - Apply AI"
        description="Get answers to your questions about Apply AI. Browse FAQs for job seekers, employers, security, pricing, and technical support."
        structuredData={{
          '@type': 'FAQPage',
          name: 'Apply AI Help Center',
          description: 'Frequently asked questions and support'
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-background via-accent/10 to-background py-8 sm:py-12">
        <ResponsiveContainer maxWidth="xl" padding="md">
          {/* Header */}
          <div className="text-center mb-8 sm:mb-12">
            <Badge variant="secondary" className="mb-4">
              Help & Support
            </Badge>
            <ResponsiveText
              as="h1"
              size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="mb-4 sm:mb-6 text-foreground"
            >
              How Can We <span className="text-primary">Help You?</span>
            </ResponsiveText>
            <ResponsiveText
              size={{ mobile: 'base', tabletPortrait: 'lg', desktop: 'xl' }}
              align={{ mobile: 'center' }}
              className="text-muted-foreground max-w-2xl mx-auto mb-6 sm:mb-8"
            >
              Search our knowledge base or browse by category to find answers to common questions.
            </ResponsiveText>

            {/* Search */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search for help..."
                className="pl-12 py-5 sm:py-6 text-base sm:text-lg min-h-[48px]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Quick Links */}
          <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 3 }} gap="sm" className="mb-8 sm:mb-12">
            <Link to="/privacy">
              <Card className="border-border hover:border-primary/30 transition-colors cursor-pointer active:scale-[0.98]">
                <CardContent className="p-4 sm:p-6 text-center">
                  <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-primary mx-auto mb-2" />
                  <h3 className="font-semibold text-sm sm:text-base">Privacy Policy</h3>
                </CardContent>
              </Card>
            </Link>
            <Link to="/terms">
              <Card className="border-border hover:border-primary/30 transition-colors cursor-pointer active:scale-[0.98]">
                <CardContent className="p-4 sm:p-6 text-center">
                  <HelpCircle className="h-6 w-6 sm:h-8 sm:w-8 text-primary mx-auto mb-2" />
                  <h3 className="font-semibold text-sm sm:text-base">Terms of Service</h3>
                </CardContent>
              </Card>
            </Link>
            <Link to="/security-overview">
              <Card className="border-border hover:border-primary/30 transition-colors cursor-pointer active:scale-[0.98]">
                <CardContent className="p-4 sm:p-6 text-center">
                  <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-primary mx-auto mb-2" />
                  <h3 className="font-semibold text-sm sm:text-base">Security Overview</h3>
                </CardContent>
              </Card>
            </Link>
          </ResponsiveGrid>

          {/* FAQ Categories */}
          <div className="space-y-6 sm:space-y-8">
            {filteredCategories.length > 0 ? (
              filteredCategories.map((category, catIndex) => {
                const Icon = category.icon;
                return (
                  <Card key={catIndex}>
                    <CardHeader className="p-4 sm:p-6">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 sm:p-3 rounded-lg ${category.bgColor}`}>
                          <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${category.color}`} />
                        </div>
                        <CardTitle className="text-lg sm:text-2xl">{category.category}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6 pt-0">
                      <Accordion type="single" collapsible className="space-y-2">
                        {category.faqs.map((faq, faqIndex) => (
                          <AccordionItem
                            key={faqIndex}
                            value={`item-${catIndex}-${faqIndex}`}
                            className="border border-border rounded-lg px-3 sm:px-4"
                          >
                            <AccordionTrigger className="text-left hover:no-underline text-sm sm:text-base min-h-[56px]">
                              <span className="font-medium pr-2">{faq.question}</span>
                            </AccordionTrigger>
                            <AccordionContent className="text-xs sm:text-sm text-muted-foreground pt-2 pb-4">
                              {faq.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <Card>
                <CardContent className="p-8 sm:p-12 text-center">
                  <HelpCircle className="h-12 w-12 sm:h-16 sm:w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-2">No results found</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Try different keywords or contact our support team for assistance.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Contact Support */}
          <Card className="mt-8 sm:mt-12 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/30">
            <CardContent className="p-6 sm:p-8 text-center">
              <Mail className="h-10 w-10 sm:h-12 sm:w-12 text-primary mx-auto mb-4" />
              <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2">
                Still Need Help?
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground mb-6">
                Can't find what you're looking for? Our support team is here to help.
              </p>
              <a href="mailto:support@aiapply.dev">
                <button className="px-6 sm:px-8 py-3 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors font-medium min-h-[48px] w-full sm:w-auto active:scale-95">
                  Contact Support
                </button>
              </a>
            </CardContent>
          </Card>
        </ResponsiveContainer>
      </div>
    </Layout>
  );
};

export default HelpCenter;
