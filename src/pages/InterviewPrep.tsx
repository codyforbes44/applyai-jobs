import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { InterviewPrepPage } from '@/components/interview-prep/InterviewPrepPage';
import { Skeleton } from '@/components/ui/skeleton';
import { ResponsiveContainer, ResponsiveGrid } from '@/components/ui/responsive';

export interface PrepModule {
  id: string;
  preparation_type: string;
  content: any;
  progress: number;
  completed_at: string | null;
  created_at: string;
}

export const PREP_MODULES = [
  {
    type: 'behavioral',
    title: 'Behavioral Questions',
    description: 'Master the STAR method and common behavioral interview questions',
    icon: '🎭',
    content: {
      questions: [
        'Tell me about a time when you faced a challenging situation at work.',
        'Describe a time when you had to work with a difficult team member.',
        'Give me an example of when you had to learn something new quickly.',
        'Tell me about a time when you made a mistake and how you handled it.',
        'Describe a situation where you had to meet a tight deadline.',
      ],
      tips: [
        'Use the STAR method (Situation, Task, Action, Result)',
        'Be specific and quantify your achievements when possible',
        'Practice your stories beforehand but keep them natural',
        'Show what you learned from challenges and mistakes',
        'Focus on your role and contributions in team situations',
      ],
    }
  },
  {
    type: 'technical',
    title: 'Technical Questions',
    description: 'Prepare for technical assessments and problem-solving questions',
    icon: '💻',
    content: {
      questions: [
        'Walk me through your approach to debugging a complex issue.',
        'How do you ensure code quality in your projects?',
        'Explain a technical project you\'re particularly proud of.',
        'How do you stay updated with new technologies?',
        'Describe your experience with version control and collaboration.',
      ],
      tips: [
        'Think out loud during technical problems',
        'Ask clarifying questions before starting',
        'Consider edge cases and error handling',
        'Explain your reasoning and trade-offs',
        'Be honest about what you don\'t know',
      ],
    }
  },
  {
    type: 'culture_fit',
    title: 'Culture Fit',
    description: 'Understand company values and demonstrate cultural alignment',
    icon: '🤝',
    content: {
      questions: [
        'Why are you interested in working for our company?',
        'How do you handle feedback and criticism?',
        'Describe your ideal work environment.',
        'What motivates you in your work?',
        'How do you approach work-life balance?',
      ],
      tips: [
        'Research the company\'s mission and values',
        'Prepare specific examples that show cultural fit',
        'Be authentic about your working style',
        'Ask thoughtful questions about company culture',
        'Show enthusiasm for the role and company',
      ],
    }
  },
  {
    type: 'presentation',
    title: 'Presentation Skills',
    description: 'Perfect your communication and presentation abilities',
    icon: '📊',
    content: {
      questions: [
        'Present a project you\'ve worked on to a non-technical audience.',
        'Explain a complex concept in simple terms.',
        'How would you convince stakeholders to adopt your solution?',
        'Describe how you\'d present quarterly results to leadership.',
        'Walk through your problem-solving process step by step.',
      ],
      tips: [
        'Structure your presentation with clear beginning, middle, and end',
        'Use visual aids and examples to illustrate points',
        'Practice speaking clearly and at appropriate pace',
        'Anticipate questions and prepare responses',
        'Engage your audience with eye contact and interaction',
      ],
    }
  },
];

export default function InterviewPrep() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [modules, setModules] = useState<PrepModule[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      loadPrepModules();
    }
    // navigate is stable from react-router-dom, doesn't need to be in deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  const loadPrepModules = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('interview_preparation')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setModules(data || []);
    } catch (error) {
      console.error('Error loading prep modules:', error);
      toast({
        title: "Error",
        description: "Failed to load preparation modules",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createOrUpdateModule = async (type: string) => {
    if (!user) return;

    try {
      const moduleTemplate = PREP_MODULES.find(m => m.type === type);
      if (!moduleTemplate) return;

      const existingModule = modules.find(m => m.preparation_type === type);

      if (existingModule) {
        const newProgress = Math.min(existingModule.progress + 20, 100);
        const { error } = await supabase
          .from('interview_preparation')
          .update({
            progress: newProgress,
            completed_at: newProgress === 100 ? new Date().toISOString() : null,
          })
          .eq('id', existingModule.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('interview_preparation')
          .insert([{
            user_id: user.id,
            preparation_type: type,
            content: {
              title: moduleTemplate.title,
              description: moduleTemplate.description,
              questions: moduleTemplate.content.questions,
              tips: moduleTemplate.content.tips,
            },
            progress: 20,
          }]);

        if (error) throw error;
      }

      await loadPrepModules();
      
      toast({
        title: "Progress Updated",
        description: "Your preparation progress has been saved!",
      });
    } catch (error) {
      console.error('Error updating module:', error);
      toast({
        title: "Error",
        description: "Failed to update progress",
        variant: "destructive",
      });
    }
  };

  const getModuleProgress = (type: string) => {
    const module = modules.find(m => m.preparation_type === type);
    return module?.progress || 0;
  };

  const isModuleCompleted = (type: string) => {
    const module = modules.find(m => m.preparation_type === type);
    return module?.completed_at !== null;
  };

  const getOverallProgress = () => {
    if (modules.length === 0) return 0;
    const totalProgress = modules.reduce((sum, module) => sum + module.progress, 0);
    return Math.round(totalProgress / PREP_MODULES.length);
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Skeleton className="h-10 w-64 mx-auto mb-4" />
              <Skeleton className="h-4 w-96 mx-auto" />
            </div>
            <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2 }} gap="md">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-48 w-full rounded-lg" />
              ))}
            </ResponsiveGrid>
          </div>
        </ResponsiveContainer>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO 
        title="Interview Preparation - Apply AI"
        description="Master your interview skills with AI-powered preparation modules. Practice behavioral, technical, and culture fit questions."
        structuredData={{
          '@type': 'WebPage',
          name: 'Interview Preparation',
          description: 'AI-powered interview preparation and practice'
        }}
      />
      <InterviewPrepPage
        modules={modules}
        onUpdateModule={createOrUpdateModule}
        onRefreshModules={loadPrepModules}
        getModuleProgress={getModuleProgress}
        isModuleCompleted={isModuleCompleted}
        getOverallProgress={getOverallProgress}
      />
    </Layout>
  );
}