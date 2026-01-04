import { SEO } from '@/components/SEO';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Target, Sparkles, Shield, Users, Mail, Linkedin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText, ResponsiveStack } from '@/components/ui/responsive';

export default function About() {
  return (
    <>
      <SEO
        title="About Us - Building the Most Secure AI Hiring Platform | Apply AI"
        description="Learn how Apply AI is revolutionizing secure hiring with MFA verification, fraud protection, and SOC 2 compliance. Our mission: eliminate hiring fraud."
        ogImage="/og-image-apply-ai-v3-security.png"
        structuredData={{
          '@type': 'Organization',
          name: 'Apply AI',
          url: 'https://applyai.jobs',
          logo: 'https://applyai.jobs/ai-recruit-logo-square.png',
          description: 'Building the most secure AI hiring platform with fraud protection',
          foundingDate: '2024',
          sameAs: [
            'https://www.linkedin.com/company/108142287',
            'https://x.com/applyai_jobs'
          ]
        }}
      />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-12 sm:py-16 md:py-20">
          <ResponsiveContainer maxWidth="lg" padding="md" className="text-center">
            <div className="flex justify-center mb-6">
              <BrainCircuit className="h-16 w-16 sm:h-20 sm:w-20 text-primary animate-pulse" />
            </div>
            <ResponsiveText
              as="h1"
              size={{ mobile: '3xl', tabletPortrait: '4xl', desktop: '5xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="text-foreground mb-4 sm:mb-6"
            >
              Transforming Careers with AI
            </ResponsiveText>
            <ResponsiveText
              size={{ mobile: 'base', tabletPortrait: 'lg', desktop: 'xl' }}
              align={{ mobile: 'center' }}
              className="text-muted-foreground max-w-2xl mx-auto"
            >
              Apply AI is revolutionizing the hiring process by combining cutting-edge artificial intelligence 
              with human-centered design to create better opportunities for job seekers and employers alike.
            </ResponsiveText>
          </ResponsiveContainer>
        </section>

        {/* Mission Section */}
        <section className="py-12 sm:py-16">
          <ResponsiveContainer maxWidth="lg" padding="md">
            <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="text-2xl sm:text-3xl flex items-center gap-3">
                  <Target className="h-6 w-6 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
                  Our Mission
                </CardTitle>
              </CardHeader>
              <CardContent className="prose prose-lg dark:prose-invert max-w-none">
                <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
                  Our mission is to democratize access to career opportunities by leveraging AI to create fair, 
                  efficient, and personalized hiring experiences. We believe that talent exists everywhere, 
                  but opportunity doesn't—and we're changing that.
                </p>
              </CardContent>
            </Card>
          </ResponsiveContainer>
        </section>

        {/* Story Section */}
        <section className="py-12 sm:py-16 bg-secondary/5">
          <ResponsiveContainer maxWidth="lg" padding="md">
            <ResponsiveText
              as="h2"
              size={{ mobile: '2xl', tabletPortrait: '3xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="mb-8 sm:mb-12"
            >
              Our Story
            </ResponsiveText>
            <div className="space-y-4 sm:space-y-6 text-muted-foreground">
              <p className="text-base sm:text-lg leading-relaxed">
                Apply AI was founded with a simple observation: the traditional hiring process is broken. 
                Talented candidates get lost in resume black holes. Unconscious bias affects hiring decisions. 
                Interview processes are inconsistent and often fail to identify the best candidates.
              </p>
              <p className="text-base sm:text-lg leading-relaxed">
                We saw an opportunity to use artificial intelligence not to replace human judgment, but to enhance it—
                making hiring more fair, efficient, and focused on what truly matters: skills, potential, and fit.
              </p>
              <p className="text-base sm:text-lg leading-relaxed">
                Today, Apply AI serves a growing community of job seekers and employers, facilitating 
                AI-powered interviews and helping people find careers where they can thrive. 
                We're proud to be at the forefront of the AI revolution in recruitment, but we're just getting started.
              </p>
            </div>
          </ResponsiveContainer>
        </section>

        {/* Values Section */}
        <section className="py-12 sm:py-16">
          <ResponsiveContainer maxWidth="xl" padding="md">
            <ResponsiveText
              as="h2"
              size={{ mobile: '2xl', tabletPortrait: '3xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="mb-8 sm:mb-12"
            >
              Our Values
            </ResponsiveText>
            <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }} gap="md">
              {[
                { icon: Sparkles, title: "Innovation", description: "We push the boundaries of what's possible with AI, continuously improving our technology to deliver cutting-edge solutions." },
                { icon: Shield, title: "Trust & Security", description: "We prioritize data privacy, security, and ethical AI practices. Your information is protected with enterprise-grade security measures." },
                { icon: Users, title: "Inclusivity", description: "We're committed to reducing bias and creating equal opportunities for all candidates, regardless of background or identity." },
                { icon: Target, title: "Results-Driven", description: "We measure success by the outcomes we deliver—better hires for employers, better opportunities for candidates." },
                { icon: Heart, title: "Empathy", description: "We understand the human impact of hiring decisions and design our platform with compassion for both job seekers and employers." },
                { icon: BrainCircuit, title: "Transparency", description: "We believe in clear communication about how our AI works, what data we collect, and how decisions are made." },
              ].map((value, index) => (
                <Card key={index} className="text-center hover:shadow-lg transition-shadow active:scale-[0.98]">
                  <CardHeader>
                    <div className="flex justify-center mb-4">
                      <value.icon className="h-10 w-10 sm:h-12 sm:w-12 text-primary" />
                    </div>
                    <CardTitle className="text-lg sm:text-xl">{value.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm sm:text-base text-muted-foreground">{value.description}</p>
                  </CardContent>
                </Card>
              ))}
            </ResponsiveGrid>
          </ResponsiveContainer>
        </section>

        {/* What We Do Section */}
        <section className="py-12 sm:py-16 bg-secondary/5">
          <ResponsiveContainer maxWidth="xl" padding="md">
            <ResponsiveText
              as="h2"
              size={{ mobile: '2xl', tabletPortrait: '3xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="mb-8 sm:mb-12"
            >
              What We Do
            </ResponsiveText>
            <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2 }} gap="md">
              {/* For Job Seekers */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl sm:text-2xl">For Job Seekers</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm sm:text-base text-muted-foreground">
                    {[
                      { title: "AI Job Matching", desc: "Get personalized job recommendations based on your skills, experience, and career goals" },
                      { title: "Interview Preparation", desc: "Practice with AI-powered mock interviews and receive detailed feedback" },
                      { title: "Career Guidance", desc: "Access AI career coaching and personalized development recommendations" },
                      { title: "Real-Time Interviews", desc: "Complete AI-conducted interviews at your convenience, 24/7" },
                    ].map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary mt-1 flex-shrink-0">✓</span>
                        <span><strong>{item.title}:</strong> {item.desc}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* For Employers */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl sm:text-2xl">For Employers</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm sm:text-base text-muted-foreground">
                    {[
                      { title: "Intelligent Screening", desc: "AI-powered candidate screening helps streamline your hiring process" },
                      { title: "Scalable Interviews", desc: "Conduct hundreds of interviews simultaneously with consistent evaluation" },
                      { title: "Data-Driven Insights", desc: "Comprehensive candidate analytics and performance predictions" },
                      { title: "ATS Integration", desc: "Seamlessly integrate with your existing applicant tracking system" },
                    ].map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary mt-1 flex-shrink-0">✓</span>
                        <span><strong>{item.title}:</strong> {item.desc}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </ResponsiveGrid>
          </ResponsiveContainer>
        </section>

        {/* Technology Section */}
        <section className="py-12 sm:py-16">
          <ResponsiveContainer maxWidth="lg" padding="md">
            <ResponsiveText
              as="h2"
              size={{ mobile: '2xl', tabletPortrait: '3xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="mb-8 sm:mb-12"
            >
              Our Technology
            </ResponsiveText>
            <Card>
              <CardContent className="pt-6">
                <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-4">
                  Apply AI is built on state-of-the-art artificial intelligence and machine learning technologies, including:
                </p>
                <ul className="space-y-3 text-sm sm:text-base text-muted-foreground ml-4 sm:ml-6">
                  {[
                    { title: "Natural Language Processing (NLP)", desc: "Understanding and analyzing candidate responses with human-like comprehension" },
                    { title: "Conversational AI", desc: "Conducting natural, adaptive interviews powered by advanced language models" },
                    { title: "Predictive Analytics", desc: "Machine learning models that predict candidate success and cultural fit" },
                    { title: "Voice Analysis", desc: "Real-time voice interview processing with ElevenLabs integration" },
                    { title: "Enterprise Security", desc: "SOC 2 compliant infrastructure with end-to-end encryption" },
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-primary mt-1 flex-shrink-0">•</span>
                      <span><strong>{item.title}:</strong> {item.desc}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </ResponsiveContainer>
        </section>

        {/* Contact CTA Section */}
        <section className="py-12 sm:py-16 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
          <ResponsiveContainer maxWidth="lg" padding="md" className="text-center">
            <ResponsiveText
              as="h2"
              size={{ mobile: '2xl', tabletPortrait: '3xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="mb-4 sm:mb-6"
            >
              Get in Touch
            </ResponsiveText>
            <ResponsiveText
              size={{ mobile: 'base', desktop: 'lg' }}
              align={{ mobile: 'center' }}
              className="text-muted-foreground mb-6 sm:mb-8 max-w-2xl mx-auto"
            >
              Have questions about Apply AI? Want to partner with us or learn more about our technology? 
              We'd love to hear from you.
            </ResponsiveText>
            <ResponsiveStack 
              direction={{ mobile: 'col', tabletPortrait: 'row' }} 
              gap="sm" 
              justify="center" 
              align="center"
            >
              <Button asChild size="lg" className="min-h-[48px] min-w-[200px] w-full sm:w-auto">
                <a href="mailto:support@aiapply.dev">
                  <Mail className="mr-2 h-5 w-5" />
                  Email Us
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="min-h-[48px] min-w-[200px] w-full sm:w-auto">
                <Link to="/employer-partnership">
                  <Users className="mr-2 h-5 w-5" />
                  Partner With Us
                </Link>
              </Button>
            </ResponsiveStack>
            <div className="flex items-center justify-center gap-6 mt-8">
              <a
                href="https://www.linkedin.com/company/108142287"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-8 w-8" />
              </a>
              <a
                href="https://x.com/applyai_jobs"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="X (Twitter)"
              >
                <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>
                </svg>
              </a>
            </div>
          </ResponsiveContainer>
        </section>

        {/* Final CTA */}
        <section className="py-12 sm:py-16">
          <ResponsiveContainer maxWidth="lg" padding="md" className="text-center">
            <ResponsiveText
              as="h2"
              size={{ mobile: '2xl', tabletPortrait: '3xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="mb-4 sm:mb-6"
            >
              Ready to Get Started?
            </ResponsiveText>
            <ResponsiveText
              size={{ mobile: 'base', desktop: 'lg' }}
              align={{ mobile: 'center' }}
              className="text-muted-foreground mb-6 sm:mb-8"
            >
              Join job seekers and employers transforming their hiring experience with AI.
            </ResponsiveText>
            <ResponsiveStack 
              direction={{ mobile: 'col', tabletPortrait: 'row' }} 
              gap="sm" 
              justify="center"
            >
              <Button asChild size="lg" className="min-h-[48px] min-w-[200px] w-full sm:w-auto">
                <Link to="/auth">Start Free Today</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="min-h-[48px] min-w-[200px] w-full sm:w-auto">
                <Link to="/features">Explore Features</Link>
              </Button>
            </ResponsiveStack>
          </ResponsiveContainer>
        </section>
      </div>
    </>
  );
}
