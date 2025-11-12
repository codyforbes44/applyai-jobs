import { SEO } from '@/components/SEO';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Target, Sparkles, Shield, Users, Mail, Linkedin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AuthorCard } from '@/components/seo/AuthorCard';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export default function About() {
  const [authors, setAuthors] = useState<any[]>([]);

  useEffect(() => {
    fetchAuthors();
  }, []);

  const fetchAuthors = async () => {
    const { data } = await supabase
      .from("authors")
      .select("*")
      .eq("is_active", true)
      .order("name")
      .limit(3);
    
    if (data) setAuthors(data);
  };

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
          description: 'Building the most secure AI hiring platform with fraud prevention',
          foundingDate: '2024',
          sameAs: [
            'https://www.linkedin.com/company/108142287',
            'https://x.com/applyai_jobs'
          ]
        }}
      />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="flex justify-center mb-6">
              <BrainCircuit className="h-20 w-20 text-primary animate-pulse" />
            </div>
            <h1 className="text-5xl font-bold text-foreground mb-6">
              Transforming Careers with AI
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Apply AI is revolutionizing the hiring process by combining cutting-edge artificial intelligence 
              with human-centered design to create better opportunities for job seekers and employers alike.
            </p>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="text-3xl flex items-center gap-3">
                  <Target className="h-8 w-8 text-primary" />
                  Our Mission
                </CardTitle>
              </CardHeader>
              <CardContent className="prose prose-lg dark:prose-invert max-w-none">
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Our mission is to democratize access to career opportunities by leveraging AI to create fair, 
                  efficient, and personalized hiring experiences. We believe that talent exists everywhere, 
                  but opportunity doesn't—and we're changing that.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Story Section */}
        <section className="py-16 bg-secondary/5">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-12">Our Story</h2>
            <div className="space-y-6 text-muted-foreground">
              <p className="text-lg leading-relaxed">
                Apply AI was founded with a simple observation: the traditional hiring process is broken. 
                Talented candidates get lost in resume black holes. Unconscious bias affects hiring decisions. 
                Interview processes are inconsistent and often fail to identify the best candidates.
              </p>
              <p className="text-lg leading-relaxed">
                We saw an opportunity to use artificial intelligence not to replace human judgment, but to enhance it—
                making hiring more fair, efficient, and focused on what truly matters: skills, potential, and fit.
              </p>
              <p className="text-lg leading-relaxed">
                Today, Apply AI serves thousands of job seekers and hundreds of employers, facilitating tens of 
                thousands of AI-powered interviews and helping people find careers where they can thrive. 
                We're proud to be at the forefront of the AI revolution in recruitment, but we're just getting started.
              </p>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Value 1 */}
              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    <Sparkles className="h-12 w-12 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Innovation</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    We push the boundaries of what's possible with AI, continuously improving our technology 
                    to deliver cutting-edge solutions.
                  </p>
                </CardContent>
              </Card>

              {/* Value 2 */}
              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    <Shield className="h-12 w-12 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Trust & Security</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    We prioritize data privacy, security, and ethical AI practices. Your information is protected 
                    with enterprise-grade security measures.
                  </p>
                </CardContent>
              </Card>

              {/* Value 3 */}
              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    <Users className="h-12 w-12 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Inclusivity</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    We're committed to reducing bias and creating equal opportunities for all candidates, 
                    regardless of background or identity.
                  </p>
                </CardContent>
              </Card>

              {/* Value 4 */}
              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    <Target className="h-12 w-12 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Results-Driven</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    We measure success by the outcomes we deliver—better hires for employers, 
                    better opportunities for candidates.
                  </p>
                </CardContent>
              </Card>

              {/* Value 5 */}
              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    <Heart className="h-12 w-12 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Empathy</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    We understand the human impact of hiring decisions and design our platform with compassion 
                    for both job seekers and employers.
                  </p>
                </CardContent>
              </Card>

              {/* Value 6 */}
              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    <BrainCircuit className="h-12 w-12 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Transparency</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    We believe in clear communication about how our AI works, what data we collect, 
                    and how decisions are made.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* What We Do Section */}
        <section className="py-16 bg-secondary/5">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-12">What We Do</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* For Job Seekers */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">For Job Seekers</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong>AI Job Matching:</strong> Get personalized job recommendations based on your skills, 
                            experience, and career goals</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong>Interview Preparation:</strong> Practice with AI-powered mock interviews and 
                            receive detailed feedback</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong>Career Guidance:</strong> Access AI career coaching and personalized development 
                            recommendations</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong>Real-Time Interviews:</strong> Complete AI-conducted interviews at your convenience, 
                            24/7</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* For Employers */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">For Employers</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong>Intelligent Screening:</strong> AI-powered candidate screening reduces time-to-hire 
                            by up to 80%</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong>Scalable Interviews:</strong> Conduct hundreds of interviews simultaneously with 
                            consistent evaluation</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong>Data-Driven Insights:</strong> Comprehensive candidate analytics and performance 
                            predictions</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong>ATS Integration:</strong> Seamlessly integrate with your existing applicant 
                            tracking system</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-16 bg-secondary/5">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-4">Meet Our Expert Team</h2>
            <p className="text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
              Led by certified security professionals, AI specialists, and HR technology experts
            </p>
            {authors.length > 0 && (
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                {authors.map((author) => (
                  <AuthorCard key={author.id} author={author} variant="full" />
                ))}
              </div>
            )}
            <div className="text-center">
              <Link to="/authors" className="text-primary hover:underline font-medium">
                View All Team Members →
              </Link>
            </div>
          </div>
        </section>

        {/* Technology Section */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-12">Our Technology</h2>
            <Card>
              <CardContent className="pt-6">
                <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                  Apply AI is built on state-of-the-art artificial intelligence and machine learning technologies, 
                  including:
                </p>
                <ul className="space-y-3 text-muted-foreground ml-6">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong>Natural Language Processing (NLP):</strong> Understanding and analyzing candidate 
                          responses with human-like comprehension</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong>Conversational AI:</strong> Conducting natural, adaptive interviews powered by 
                          advanced language models</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong>Predictive Analytics:</strong> Machine learning models that predict candidate success 
                          and cultural fit</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong>Voice Analysis:</strong> Real-time voice interview processing with ElevenLabs integration</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong>Enterprise Security:</strong> SOC 2 compliant infrastructure with end-to-end encryption</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Contact CTA Section */}
        <section className="py-16 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold mb-6">Get in Touch</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Have questions about Apply AI? Want to partner with us or learn more about our technology? 
              We'd love to hear from you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button asChild size="lg" className="min-w-[200px]">
                <a href="mailto:support@aiapply.dev">
                  <Mail className="mr-2 h-5 w-5" />
                  Email Us
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="min-w-[200px]">
                <Link to="/employer-partnership">
                  <Users className="mr-2 h-5 w-5" />
                  Partner With Us
                </Link>
              </Button>
            </div>
            <div className="flex items-center justify-center gap-6 mt-8">
              <a
                href="https://www.linkedin.com/company/108142287"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-8 w-8" />
              </a>
              <a
                href="https://x.com/applyai_jobs"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="X (Twitter)"
              >
                <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>
                </svg>
              </a>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold mb-6">Ready to Get Started?</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of job seekers and employers already transforming their hiring experience with AI.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="min-w-[200px]">
                <Link to="/auth">Start Free Today</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="min-w-[200px]">
                <Link to="/features">Explore Features</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
