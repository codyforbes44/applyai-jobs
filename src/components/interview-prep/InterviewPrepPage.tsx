import { useState } from 'react';
import { PrepModule, PREP_MODULES } from '@/pages/InterviewPrep';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { InterviewPrepHeader } from './InterviewPrepHeader';
import { StudyModulesTab } from './StudyModulesTab';
import { MockInterviewsTab } from './MockInterviewsTab';
import { ProgressTab } from './ProgressTab';
import { TipsTab } from './TipsTab';

interface InterviewPrepPageProps {
  modules: PrepModule[];
  onUpdateModule: (type: string) => Promise<void>;
  onRefreshModules: () => Promise<void>;
  getModuleProgress: (type: string) => number;
  isModuleCompleted: (type: string) => boolean;
  getOverallProgress: () => number;
}

export const InterviewPrepPage = ({
  modules,
  onUpdateModule,
  onRefreshModules,
  getModuleProgress,
  isModuleCompleted,
  getOverallProgress
}: InterviewPrepPageProps) => {
  const [activeTab, setActiveTab] = useState<string>('modules');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <InterviewPrepHeader />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="modules" className="flex items-center gap-2">
            Study Modules
          </TabsTrigger>
          <TabsTrigger value="practice" className="flex items-center gap-2">
            Mock Interviews
          </TabsTrigger>
          <TabsTrigger value="progress" className="flex items-center gap-2">
            My Progress
          </TabsTrigger>
          <TabsTrigger value="tips" className="flex items-center gap-2">
            Interview Tips
          </TabsTrigger>
        </TabsList>

        <TabsContent value="modules">
          <StudyModulesTab
            getOverallProgress={getOverallProgress}
            getModuleProgress={getModuleProgress}
            isModuleCompleted={isModuleCompleted}
            onUpdateModule={onUpdateModule}
          />
        </TabsContent>

        <TabsContent value="practice">
          <MockInterviewsTab onRefreshModules={onRefreshModules} />
        </TabsContent>

        <TabsContent value="progress">
          <ProgressTab />
        </TabsContent>

        <TabsContent value="tips">
          <TipsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};