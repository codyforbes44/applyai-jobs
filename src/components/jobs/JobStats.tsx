import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary_range?: string;
  job_type: string;
  description: string;
  requirements: string[];
  benefits: string[];
  status: string;
  created_at: string;
  application_count?: number;
}

interface JobStatsProps {
  jobs: Job[];
}

export const JobStats = ({ jobs }: JobStatsProps) => {
  const avgApplications = Math.round(jobs.reduce((acc, job) => acc + (job.application_count || 0), 0) / jobs.length) || 0;

  return (
    <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-0">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">Job Market Insights</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{jobs.length}</div>
            <div className="text-xs text-muted-foreground">Available Jobs</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-secondary">{avgApplications}</div>
            <div className="text-xs text-muted-foreground">Avg. Applications</div>
          </div>
        </div>
        
        <div className="pt-4 border-t border-border/50">
          <div className="text-sm font-medium mb-2">Popular Job Types</div>
          <div className="space-y-2">
            {['full-time', 'contract', 'part-time'].map(type => {
              const count = jobs.filter(job => job.job_type === type).length;
              return count > 0 ? (
                <div key={type} className="flex justify-between text-xs">
                  <span className="capitalize">{type.replace('_', ' ')}</span>
                  <span className="text-muted-foreground">{count}</span>
                </div>
              ) : null;
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};