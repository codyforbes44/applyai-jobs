import { Card, CardContent } from "@/components/ui/card";
import { Plug, Webhook, RefreshCw, Link2, Cloud, Code, Mail, Calendar } from "lucide-react";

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
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Seamless Integrations
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Connect Apply AI with your existing tools and workflows for a unified experience
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {integrations.map((integration, idx) => (
            <Card 
              key={idx}
              className="group hover:shadow-lg transition-all duration-300 hover:scale-105 animate-fade-in border-primary/10 hover:border-primary/30"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <integration.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-foreground mb-2">
                      {integration.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {integration.description}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {integration.systems.map((system, systemIdx) => (
                    <span 
                      key={systemIdx}
                      className="text-xs px-3 py-1 rounded-full bg-secondary/20 text-foreground hover:bg-secondary/30 transition-colors"
                    >
                      {system}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* API Documentation CTA */}
        <div className="mt-12 text-center">
          <Card className="inline-block hover:shadow-lg transition-all duration-300">
            <CardContent className="p-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Plug className="h-6 w-6 text-primary" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-semibold text-foreground mb-1">
                    Need a Custom Integration?
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Our API makes it easy to build custom integrations for your specific needs
                  </p>
                </div>
              </div>
              <div className="flex gap-3 justify-center">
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
      </div>
    </section>
  );
}
