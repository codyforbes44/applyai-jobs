import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star, Quote } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Software Engineer",
      company: "Tech Corp",
      content: "I was applying for 6 months with no luck. With AI Apply, I got 3 interview requests in the first week and accepted an offer within 2 weeks!",
      rating: 5,
      beforeAfter: "6 months → 2 weeks",
    },
    {
      name: "Michael Rodriguez",
      role: "Product Manager",
      company: "Innovation Labs",
      content: "The AI interview helped me practice and refine my responses. I felt so much more confident in my real interviews. Got my dream job!",
      rating: 5,
      beforeAfter: "Landed dream role",
    },
    {
      name: "Emily Thompson",
      role: "Data Analyst",
      company: "Analytics Pro",
      content: "The instant feedback after each AI interview was invaluable. I could see exactly what I needed to improve. Highly recommend!",
      rating: 5,
      beforeAfter: "23% salary increase",
    },
    {
      name: "James Park",
      role: "Marketing Director",
      company: "Brand Solutions",
      content: "AI Apply matched me with roles I wouldn't have found on my own. The personalized job recommendations were spot-on.",
      rating: 5,
      beforeAfter: "Found hidden opportunities",
    },
    {
      name: "Lisa Anderson",
      role: "UX Designer",
      company: "Design Studio",
      content: "The 24/7 availability meant I could practice interviews at midnight after my kids went to bed. Game changer for working parents!",
      rating: 5,
      beforeAfter: "Flexible scheduling",
    },
    {
      name: "David Kumar",
      role: "Sales Executive",
      company: "Enterprise Sales",
      content: "I've used other job platforms, but nothing comes close to AI Apply. The AI interviewer felt incredibly natural and helped me showcase my skills.",
      rating: 5,
      beforeAfter: "Better than competitors",
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-accent/5 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <Star className="h-3 w-3 mr-1 fill-primary text-primary" />
            4.9/5 Average Rating
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Trusted by{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              50,000+ Professionals
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join thousands of job seekers who accelerated their careers with AI-powered interviews
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="hover:shadow-lg transition-all hover:-translate-y-1">
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  <Avatar>
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h4 className="font-semibold">{testimonial.name}</h4>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    <p className="text-xs text-muted-foreground">{testimonial.company}</p>
                  </div>
                </div>
                
                <div className="flex mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>

                <div className="relative mb-3">
                  <Quote className="absolute -top-1 -left-1 h-6 w-6 text-primary/20" />
                  <p className="text-sm text-muted-foreground pl-6">
                    {testimonial.content}
                  </p>
                </div>

                <Badge variant="outline" className="text-xs">
                  {testimonial.beforeAfter}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-primary/5 rounded-xl p-8 border border-primary/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">95%</div>
              <p className="text-sm text-muted-foreground">
                Get interview requests within 7 days
              </p>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">2.3 days</div>
              <p className="text-sm text-muted-foreground">
                Average time to first interview
              </p>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">34%</div>
              <p className="text-sm text-muted-foreground">
                Interview-to-offer conversion rate
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
