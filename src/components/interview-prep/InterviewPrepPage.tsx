import { useState } from 'react';
import { PrepModule, PREP_MODULES } from '@/pages/InterviewPrep';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { InterviewPrepHeader } from './InterviewPrepHeader';
import { StudyModulesTab } from './StudyModulesTab';
import { MockInterviewsTab } from './MockInterviewsTab';
import { ProgressTab } from './ProgressTab';
import { TipsTab } from './TipsTab';
import { ResponsiveContainer } from '@/components/ui/responsive';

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
    <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
      <InterviewPrepHeader />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 min-h-[44px]">
          <TabsTrigger value="modules" className="flex items-center gap-2 min-h-[44px]">
            Study Modules
          </TabsTrigger>
          <TabsTrigger value="practice" className="flex items-center gap-2 min-h-[44px]">
            Mock Interviews
          </TabsTrigger>
          <TabsTrigger value="progress" className="flex items-center gap-2 min-h-[44px]">
            My Progress
          </TabsTrigger>
          <TabsTrigger value="tips" className="flex items-center gap-2 min-h-[44px]">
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
    </ResponsiveContainer>
  );
};
