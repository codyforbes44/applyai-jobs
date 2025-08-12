import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Target } from 'lucide-react';
import { PREP_MODULES } from '@/pages/InterviewPrep';
import { ModuleGrid } from './ModuleGrid';
import { ModuleDetails } from './ModuleDetails';

interface StudyModulesTabProps {
  getOverallProgress: () => number;
  getModuleProgress: (type: string) => number;
  isModuleCompleted: (type: string) => boolean;
  onUpdateModule: (type: string) => Promise<void>;
}

export const StudyModulesTab = ({
  getOverallProgress,
  getModuleProgress,
  isModuleCompleted,
  onUpdateModule
}: StudyModulesTabProps) => {
  const [activeModule, setActiveModule] = useState<string>('behavioral');

  return (
    <>
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Overall Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Interview Readiness</span>
              <span>{getOverallProgress()}%</span>
            </div>
            <Progress value={getOverallProgress()} className="h-2" />
            <p className="text-xs text-muted-foreground">
              Complete all modules to maximize your interview success rate
            </p>
          </div>
        </CardContent>
      </Card>

      <ModuleGrid
        modules={PREP_MODULES}
        activeModule={activeModule}
        getModuleProgress={getModuleProgress}
        isModuleCompleted={isModuleCompleted}
        onModuleSelect={setActiveModule}
      />

      <ModuleDetails
        module={PREP_MODULES.find(m => m.type === activeModule)}
        progress={getModuleProgress(activeModule)}
        onUpdateModule={onUpdateModule}
      />
    </>
  );
};