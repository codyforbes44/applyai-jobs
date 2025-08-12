import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic } from 'lucide-react';
import { PREP_MODULES } from '@/pages/InterviewPrep';
import MockInterviewSession from '@/components/interview/MockInterviewSession';

interface MockInterviewsTabProps {
  onRefreshModules: () => Promise<void>;
}

export const MockInterviewsTab = ({ onRefreshModules }: MockInterviewsTabProps) => {
  const [showMockInterview, setShowMockInterview] = useState(false);
  const [activeModule, setActiveModule] = useState<string>('behavioral');

  if (showMockInterview) {
    return (
      <div className="space-y-4">
        <Button 
          variant="outline" 
          onClick={() => setShowMockInterview(false)}
          className="mb-4"
        >
          ← Back to Sessions
        </Button>
        <MockInterviewSession
          moduleType={activeModule}
          questions={PREP_MODULES.find(m => m.type === activeModule)?.content.questions || []}
          onComplete={(score) => {
            setShowMockInterview(false);
            onRefreshModules();
          }}
        />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic className="h-5 w-5" />
          Mock Interview Sessions
        </CardTitle>
        <p className="text-muted-foreground">
          Practice with AI-powered mock interviews for each preparation module
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PREP_MODULES.map((module) => (
            <Card key={module.type} className="p-4 hover:shadow-md transition-all cursor-pointer hover-scale">
              <div className="flex items-center gap-3 mb-3">
                <div className="text-2xl">{module.icon}</div>
                <div>
                  <h3 className="font-semibold">{module.title}</h3>
                  <p className="text-sm text-muted-foreground">{module.description}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{module.content.questions?.length || 0} questions</span>
                  <span>~{(module.content.questions?.length || 0) * 3} minutes</span>
                </div>
                <Button 
                  className="w-full" 
                  onClick={() => {
                    setActiveModule(module.type);
                    setShowMockInterview(true);
                  }}
                >
                  Start Mock Interview
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};