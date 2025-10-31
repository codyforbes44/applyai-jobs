import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock } from "lucide-react";

export const ImplementationTimeline = () => {
  const timeline = [
    {
      week: "Week 1",
      title: "Onboarding & Account Setup",
      tasks: [
        "Account creation and team setup",
        "Initial security configuration",
        "Workspace customization",
        "Introduction call with success team",
      ],
      badge: "Setup",
    },
    {
      week: "Week 2",
      title: "ATS Integration & Customization",
      tasks: [
        "Connect your ATS or HRIS system",
        "Configure data sync preferences",
        "Customize screening questions",
        "Set up job posting templates",
      ],
      badge: "Integration",
    },
    {
      week: "Week 3",
      title: "Team Training & Testing",
      tasks: [
        "Team training sessions (live & recorded)",
        "Test AI interviews with sample candidates",
        "Review and refine AI screening criteria",
        "Configure notification preferences",
      ],
      badge: "Training",
    },
    {
      week: "Week 4",
      title: "Go Live & Ongoing Support",
      tasks: [
        "Post first live job openings",
        "Monitor initial candidate flow",
        "Dedicated support check-ins",
        "Performance analytics review",
      ],
      badge: "Launch",
    },
  ];

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <CardTitle className="text-3xl">Implementation Timeline</CardTitle>
          <Badge variant="secondary" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Typical: 4 Weeks to Full Deployment
          </Badge>
        </div>
        <p className="text-muted-foreground mt-2">
          Our proven onboarding process gets you up and running quickly with dedicated support at every step.
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {timeline.map((phase, index) => (
            <div key={index} className="relative pl-8 pb-6 border-l-2 border-primary/30 last:border-l-0 last:pb-0">
              <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary border-2 border-background" />
              
              <div className="space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <Badge variant="outline" className="font-semibold">
                    {phase.week}
                  </Badge>
                  <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
                    {phase.badge}
                  </Badge>
                </div>
                
                <h3 className="text-xl font-semibold text-foreground">{phase.title}</h3>
                
                <ul className="space-y-2 mt-3">
                  {phase.tasks.map((task, taskIndex) => (
                    <li key={taskIndex} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Average time to first hire:</strong> Most customers complete their first hire within 2 weeks of going live. 
            Enterprise implementations may vary based on complexity and integration requirements.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
