import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import PracticeRecording from '@/components/interview/PracticeRecording';
import MockInterviewSession from '@/components/interview/MockInterviewSession';
import PrepProgress from '@/components/interview/PrepProgress';
import InterviewTipsCategories from '@/components/interview/InterviewTipsCategories';
import { BookOpen, Target, CheckCircle, PlayCircle, Clock, Star, TrendingUp, Mic } from 'lucide-react';

interface PrepModule {
  id: string;
  preparation_type: string;
  content: any;
  progress: number;
  completed_at: string | null;
  created_at: string;
}

const PREP_MODULES = [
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
  const [activeModule, setActiveModule] = useState<string>('behavioral');
  const [activeTab, setActiveTab] = useState<string>('modules');
  const [showMockInterview, setShowMockInterview] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      loadPrepModules();
    }
  }, [user, authLoading, navigate]);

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
        // Update progress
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
        // Create new module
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Interview Preparation</h1>
              <p className="text-muted-foreground">Master your interview skills with AI-powered guidance</p>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="modules" className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Study Modules
              </TabsTrigger>
              <TabsTrigger value="practice" className="flex items-center gap-2">
                <Mic className="h-4 w-4" />
                Mock Interviews
              </TabsTrigger>
              <TabsTrigger value="progress" className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                My Progress
              </TabsTrigger>
              <TabsTrigger value="tips" className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                Interview Tips
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {activeTab === 'modules' && (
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
          )}
        </div>

        {activeTab === 'modules' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
              {PREP_MODULES.map((module) => {
                const progress = getModuleProgress(module.type);
                const completed = isModuleCompleted(module.type);
                
                return (
                  <Card
                    key={module.type}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      activeModule === module.type ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setActiveModule(module.type)}
                  >
                    <CardHeader className="text-center pb-2">
                      <div className="text-3xl mb-2">{module.icon}</div>
                      <CardTitle className="text-sm">{module.title}</CardTitle>
                      <div className="flex items-center justify-center gap-1">
                        {completed ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <Clock className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className="text-xs text-muted-foreground">
                          {progress}% Complete
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <Progress value={progress} className="h-1" />
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>
                  {PREP_MODULES.find(m => m.type === activeModule)?.title}
                </CardTitle>
                <p className="text-muted-foreground">
                  {PREP_MODULES.find(m => m.type === activeModule)?.description}
                </p>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="questions" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="questions">Practice Questions</TabsTrigger>
                    <TabsTrigger value="tips">Expert Tips</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="questions" className="space-y-4 mt-6">
                    <div className="space-y-4">
                      {PREP_MODULES.find(m => m.type === activeModule)?.content.questions?.map((question, index) => (
                        <Card key={index} className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="p-2 bg-primary/10 rounded-full">
                              <span className="text-xs font-bold text-primary">{index + 1}</span>
                            </div>
                            <div className="flex-1">
                              <p className="font-medium mb-2">{question}</p>
                              <Button size="sm" variant="outline">
                                <PlayCircle className="h-4 w-4 mr-2" />
                                Practice Answer
                              </Button>
                            </div>
                          </div>
                        </Card>
                      )) || []}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="tips" className="space-y-4 mt-6">
                    <div className="space-y-3">
                      {PREP_MODULES.find(m => m.type === activeModule)?.content.tips?.map((tip, index) => (
                        <div key={index} className="flex items-start gap-3 p-4 bg-accent/50 rounded-lg">
                          <Star className="h-5 w-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                          <p className="text-sm">{tip}</p>
                        </div>
                      )) || []}
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="mt-6 pt-6 border-t">
                  <Button 
                    onClick={() => createOrUpdateModule(activeModule)}
                    className="w-full"
                    size="lg"
                  >
                    {getModuleProgress(activeModule) === 0 ? 'Start Module' : 'Continue Practice'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === 'practice' && (
          <div className="space-y-6">
            {!showMockInterview ? (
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
                      <Card key={module.type} className="p-4 hover:shadow-md transition-all cursor-pointer">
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
            ) : (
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
                    loadPrepModules();
                  }}
                />
              </div>
            )}
          </div>
        )}

        {activeTab === 'progress' && <PrepProgress />}

        {activeTab === 'tips' && <InterviewTipsCategories />}
      </div>
    </Layout>
  );
}