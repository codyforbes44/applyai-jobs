import { Card, CardContent } from "@/components/ui/card";
import { Plug, Link2, Webhook, Mail, Calendar, Cloud, Code } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText, ResponsiveStack } from "@/components/ui/responsive";

export default function IntegrationFeatures() {
  const integrations = [
    {
      icon: Link2,
      title: "ATS Integration",
      description: "Connect with leading Applicant Tracking Systems",
      systems: ["Greenhouse", "Lever", "Workday", "BambooHR"]
    },
    {
      icon: Webhook,
      title: "Webhooks & APIs",
      description: "Real-time notifications and custom integrations",
      systems: ["REST API", "Webhooks", "GraphQL", "Zapier"]
    },
    {
      icon: Mail,
      title: "Email Integration",
      description: "Automated email workflows and notifications",
      systems: ["Gmail", "Outlook", "SendGrid", "Postmark"]
    },
    {
      icon: Calendar,
      title: "Calendar Sync",
      description: "Seamless interview scheduling integration",
      systems: ["Google Calendar", "Outlook", "iCal", "Calendly"]
    },
    {
      icon: Cloud,
      title: "Cloud Storage",
      description: "Store and share documents securely",
      systems: ["Google Drive", "Dropbox", "OneDrive", "Box"]
    },
    {
      icon: Code,
      title: "Developer Tools",
      description: "Git integration for technical assessments",
      systems: ["GitHub", "GitLab", "Bitbucket", "CodeSandbox"]
    }
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-background">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <div className="text-center mb-10 sm:mb-12 lg:mb-16 animate-fade-in">
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            className="font-bold text-foreground mb-3 sm:mb-4"
          >
            Seamless Integrations
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', desktop: 'lg' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            Connect Apply AI with your existing tools and workflows for a unified experience
          </ResponsiveText>
        </div>

        <ResponsiveGrid
          cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }}
          gap="md"
        >
          {integrations.map((integration, idx) => (
            <Card 
              key={idx}
              className="group hover:shadow-lg transition-all duration-300 hover:scale-105 animate-fade-in border-primary/10 hover:border-primary/30"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-start gap-3 sm:gap-4 mb-3 sm:mb-4">
                  <div className="p-2 sm:p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <integration.icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-1 sm:mb-2">
                      {integration.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {integration.description}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {integration.systems.map((system, systemIdx) => (
                    <span 
                      key={systemIdx}
                      className="text-xs px-2 sm:px-3 py-1 rounded-full bg-secondary/20 text-foreground hover:bg-secondary/30 transition-colors"
                    >
                      {system}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </ResponsiveGrid>

        {/* API Documentation CTA */}
        <div className="mt-8 sm:mt-12 text-center">
          <Card className="inline-block hover:shadow-lg transition-all duration-300 max-w-full">
            <CardContent className="p-4 sm:p-6 lg:p-8">
              <ResponsiveStack
                direction={{ mobile: 'col', tabletPortrait: 'row' }}
                gap="md"
                align="center"
                className="mb-3 sm:mb-4"
              >
                <div className="p-2 sm:p-3 rounded-lg bg-primary/10">
                  <Plug className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                </div>
                <div className="text-center sm:text-left">
                  <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-1">
                    Need a Custom Integration?
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Our API makes it easy to build custom integrations for your specific needs
                  </p>
                </div>
              </ResponsiveStack>
              <div className="flex justify-center">
                <a 
                  href="/integrations" 
                  className="text-sm font-medium text-primary hover:underline"
                >
                  View API Documentation →
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </ResponsiveContainer>
    </section>
  );
}
