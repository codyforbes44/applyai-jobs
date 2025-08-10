import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from '@/components/ui/sidebar';
import { 
  MessageCircle, 
  Volume2, 
  Mic, 
  Eye, 
  Brain, 
  Clock, 
  Target,
  Star,
  CheckCircle,
  PlayCircle,
  BookOpen,
  Lightbulb,
  TrendingUp,
  Users,
  Camera,
  Settings,
  FileText,
  Award
} from 'lucide-react';

interface InterviewTip {
  id: string;
  category: string;
  subcategory?: string;
  title: string;
  description: string;
  icon: any;
  tips: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  keywords: string[];
  practiceExercises?: string[];
  commonMistakes?: string[];
}

const interviewTipsData: InterviewTip[] = [
  // Communication Category
  {
    id: 'comm-verbal',
    category: 'Communication',
    subcategory: 'Verbal Communication',
    title: 'Clear Verbal Communication',
    description: 'Master the art of speaking clearly and confidently',
    icon: MessageCircle,
    difficulty: 'beginner',
    estimatedTime: '15 mins',
    keywords: ['speaking', 'clarity', 'pace', 'articulation'],
    tips: [
      'Speak at a moderate pace - not too fast or too slow',
      'Use clear pronunciation and avoid mumbling',
      'Pause briefly before answering to collect your thoughts',
      'Vary your tone to keep the conversation engaging',
      'Use simple, professional language without jargon',
      'Practice speaking exercises daily to improve clarity'
    ],
    practiceExercises: [
      'Record yourself reading a paragraph and listen back',
      'Practice tongue twisters to improve articulation',
      'Read news articles aloud for 5 minutes daily',
      'Practice explaining complex topics in simple terms'
    ],
    commonMistakes: [
      'Speaking too quickly when nervous',
      'Using filler words like "um" and "uh" excessively',
      'Not pausing to think before responding',
      'Mumbling or speaking too quietly'
    ]
  },
  {
    id: 'comm-nonverbal',
    category: 'Communication',
    subcategory: 'Non-Verbal Communication',
    title: 'Body Language & Presence',
    description: 'Project confidence through effective body language',
    icon: Eye,
    difficulty: 'intermediate',
    estimatedTime: '20 mins',
    keywords: ['body language', 'presence', 'confidence', 'gestures'],
    tips: [
      'Maintain eye contact with the camera, not the screen',
      'Sit up straight with good posture throughout',
      'Use natural hand gestures to emphasize points',
      'Keep your hands visible and avoid fidgeting',
      'Smile naturally when appropriate',
      'Lean slightly forward to show engagement'
    ],
    practiceExercises: [
      'Practice maintaining eye contact in a mirror',
      'Record video calls to observe your body language',
      'Practice sitting with good posture for extended periods',
      'Work on natural gesture coordination while speaking'
    ],
    commonMistakes: [
      'Looking at the screen instead of the camera',
      'Slouching or poor posture',
      'Excessive fidgeting or nervous movements',
      'Crossing arms or appearing closed off'
    ]
  },

  // Technical Setup Category
  {
    id: 'tech-audio',
    category: 'Technical Setup',
    subcategory: 'Audio Optimization',
    title: 'Voice & Audio Quality',
    description: 'Optimize your audio setup for crystal-clear communication',
    icon: Volume2,
    difficulty: 'beginner',
    estimatedTime: '10 mins',
    keywords: ['audio', 'microphone', 'voice', 'quality'],
    tips: [
      'Test your microphone quality 30 minutes before',
      'Position microphone 6-8 inches from your mouth',
      'Eliminate background noise and distractions',
      'Use a headset for better audio quality if available',
      'Speak directly towards your microphone',
      'Practice voice warm-ups before interviews'
    ],
    practiceExercises: [
      'Record short audio clips to test quality',
      'Practice speaking at consistent volume levels',
      'Test different microphone positions',
      'Practice breathing exercises for voice control'
    ],
    commonMistakes: [
      'Not testing audio equipment beforehand',
      'Poor microphone positioning',
      'Background noise interference',
      'Inconsistent voice volume'
    ]
  },
  {
    id: 'tech-video',
    category: 'Technical Setup',
    subcategory: 'Video Setup',
    title: 'Camera & Lighting Setup',
    description: 'Create a professional visual presentation',
    icon: Camera,
    difficulty: 'beginner',
    estimatedTime: '15 mins',
    keywords: ['camera', 'lighting', 'background', 'professional'],
    tips: [
      'Position camera at eye level to avoid awkward angles',
      'Ensure good lighting from the front, avoid backlighting',
      'Use a clean, professional background',
      'Test your camera angle and framing beforehand',
      'Maintain consistent distance from the camera',
      'Check for any distracting elements in the background'
    ],
    practiceExercises: [
      'Test different lighting setups and times of day',
      'Practice maintaining good posture on camera',
      'Record test videos to check your setup',
      'Experiment with camera angles and distances'
    ],
    commonMistakes: [
      'Poor lighting making you appear dark or washed out',
      'Camera positioned too low or too high',
      'Distracting background elements',
      'Being too close or too far from camera'
    ]
  },

  // Mental Preparation Category
  {
    id: 'mental-confidence',
    category: 'Mental Preparation',
    subcategory: 'Confidence Building',
    title: 'Building Interview Confidence',
    description: 'Develop unshakeable confidence for interviews',
    icon: Brain,
    difficulty: 'intermediate',
    estimatedTime: '25 mins',
    keywords: ['confidence', 'mindset', 'preparation', 'anxiety'],
    tips: [
      'Practice positive self-talk and affirmations',
      'Visualize successful interview scenarios',
      'Prepare thoroughly to boost natural confidence',
      'Use breathing exercises to manage anxiety',
      'Focus on your accomplishments and strengths',
      'Remember that the interview is a two-way conversation'
    ],
    practiceExercises: [
      'Daily confidence affirmations in the mirror',
      'Visualization exercises before sleep',
      'Power posing for 2 minutes before interviews',
      'Practice describing your achievements confidently'
    ],
    commonMistakes: [
      'Negative self-talk before interviews',
      'Focusing on weaknesses instead of strengths',
      'Over-rehearsing to the point of sounding robotic',
      'Not preparing for unexpected questions'
    ]
  },
  {
    id: 'mental-stress',
    category: 'Mental Preparation',
    subcategory: 'Stress Management',
    title: 'Managing Interview Stress',
    description: 'Techniques to stay calm under pressure',
    icon: Target,
    difficulty: 'advanced',
    estimatedTime: '30 mins',
    keywords: ['stress', 'anxiety', 'calm', 'pressure'],
    tips: [
      'Practice deep breathing exercises regularly',
      'Use progressive muscle relaxation techniques',
      'Develop a pre-interview routine that calms you',
      'Accept that some nervousness is normal and beneficial',
      'Focus on the conversation, not the outcome',
      'Prepare backup plans for technical difficulties'
    ],
    practiceExercises: [
      '4-7-8 breathing technique practice',
      'Progressive muscle relaxation sessions',
      'Mindfulness meditation practice',
      'Mock interview stress simulations'
    ],
    commonMistakes: [
      'Trying to eliminate all nervousness completely',
      'Not having coping strategies for unexpected situations',
      'Overthinking potential negative outcomes',
      'Not practicing stress management techniques regularly'
    ]
  },

  // Content Preparation Category
  {
    id: 'content-star',
    category: 'Content Preparation',
    subcategory: 'STAR Method',
    title: 'STAR Method Mastery',
    description: 'Structure compelling behavioral interview responses',
    icon: Star,
    difficulty: 'intermediate',
    estimatedTime: '40 mins',
    keywords: ['STAR', 'behavioral', 'examples', 'structure'],
    tips: [
      'Situation: Set the scene with relevant context',
      'Task: Describe your responsibility in the situation',
      'Action: Explain specific steps you took',
      'Result: Share measurable outcomes and learnings',
      'Prepare 5-7 STAR examples covering different skills',
      'Practice timing to keep responses under 2 minutes'
    ],
    practiceExercises: [
      'Write out 5 complete STAR examples',
      'Practice delivering STAR responses with a timer',
      'Role-play behavioral questions with friends',
      'Record yourself telling STAR stories'
    ],
    commonMistakes: [
      'Focusing too much on team achievements vs. personal contributions',
      'Making up or exaggerating examples',
      'Being too vague about specific actions taken',
      'Forgetting to mention measurable results'
    ]
  },
  {
    id: 'content-research',
    category: 'Content Preparation',
    subcategory: 'Company Research',
    title: 'Company & Role Research',
    description: 'Thoroughly prepare by understanding the company and position',
    icon: BookOpen,
    difficulty: 'beginner',
    estimatedTime: '60 mins',
    keywords: ['research', 'company', 'role', 'preparation'],
    tips: [
      'Study the company website, mission, and recent news',
      'Understand the job description and required skills',
      'Research the interviewer(s) on LinkedIn if possible',
      'Learn about company culture and values',
      'Prepare thoughtful questions about the role and company',
      'Understand the industry and competitive landscape'
    ],
    practiceExercises: [
      'Create a company research document',
      'Write 10 thoughtful questions to ask interviewers',
      'Practice explaining why you want to work there',
      'Connect your experience to the job requirements'
    ],
    commonMistakes: [
      'Not researching the company beforehand',
      'Having no questions to ask the interviewer',
      'Not understanding how your skills match the role',
      'Appearing uninterested in the company or industry'
    ]
  },

  // Time Management Category
  {
    id: 'time-structure',
    category: 'Time Management',
    subcategory: 'Response Structure',
    title: 'Structuring Interview Responses',
    description: 'Master the timing and flow of your answers',
    icon: Clock,
    difficulty: 'intermediate',
    estimatedTime: '20 mins',
    keywords: ['timing', 'structure', 'responses', 'flow'],
    tips: [
      'Keep most answers between 1-2 minutes',
      'Start with a brief overview, then dive into details',
      'Use signposting to guide the interviewer through your answer',
      'Practice transitioning smoothly between points',
      'Leave time for follow-up questions',
      'Know when to elaborate and when to be concise'
    ],
    practiceExercises: [
      'Practice answers with a timer',
      'Record responses and analyze pacing',
      'Use the pyramid principle for structuring answers',
      'Practice transitional phrases between points'
    ],
    commonMistakes: [
      'Rambling without a clear structure',
      'Rushing through answers due to nerves',
      'Not leaving time for interviewer questions',
      'Being too brief and not providing enough detail'
    ]
  },

  // Follow-up & Closing Category
  {
    id: 'followup-questions',
    category: 'Follow-up & Closing',
    subcategory: 'Asking Questions',
    title: 'Strategic Question Asking',
    description: 'Ask thoughtful questions that demonstrate your interest',
    icon: Users,
    difficulty: 'intermediate',
    estimatedTime: '15 mins',
    keywords: ['questions', 'engagement', 'interest', 'strategic'],
    tips: [
      'Prepare 5-8 thoughtful questions in advance',
      'Ask about the role, team, and company culture',
      'Inquire about growth opportunities and challenges',
      'Show genuine curiosity about the interviewer\'s experience',
      'Avoid questions easily answered by the website',
      'Listen actively and ask follow-up questions'
    ],
    practiceExercises: [
      'Prepare questions for different types of interviewers',
      'Practice active listening and follow-up questioning',
      'Research industry-specific questions to ask',
      'Practice transitioning from answering to asking questions'
    ],
    commonMistakes: [
      'Not preparing any questions to ask',
      'Only asking about salary and benefits',
      'Asking questions with obvious answers',
      'Not showing genuine interest in the responses'
    ]
  }
];

interface InterviewTipsCategoriesProps {
  selectedCategory?: string;
  onCategoryChange?: (category: string) => void;
}

export default function InterviewTipsCategories({ 
  selectedCategory, 
  onCategoryChange 
}: InterviewTipsCategoriesProps) {
  const [selectedTip, setSelectedTip] = useState<InterviewTip>(interviewTipsData[0]);
  const [activeTab, setActiveTab] = useState('tips');

  const categories = [...new Set(interviewTipsData.map(tip => tip.category))];
  
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 border-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getOverallProgress = () => {
    // This could be connected to user progress data
    return 65; // Placeholder
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Communication': return MessageCircle;
      case 'Technical Setup': return Settings;
      case 'Mental Preparation': return Brain;
      case 'Content Preparation': return FileText;
      case 'Time Management': return Clock;
      case 'Follow-up & Closing': return Award;
      default: return Lightbulb;
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <SidebarProvider>
        <div className="flex min-h-screen w-full">
          <Sidebar className="w-80">
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>Interview Tips Categories</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {categories.map((category) => {
                      const Icon = getCategoryIcon(category);
                      const categoryTips = interviewTipsData.filter(tip => tip.category === category);
                      
                      return (
                        <div key={category} className="mb-4">
                          <div className="flex items-center gap-2 p-2 font-semibold text-sm">
                            <Icon className="h-4 w-4" />
                            {category}
                          </div>
                          {categoryTips.map((tip) => (
                            <SidebarMenuItem key={tip.id}>
                              <SidebarMenuButton 
                                onClick={() => setSelectedTip(tip)}
                                className={`w-full justify-start ${selectedTip.id === tip.id ? 'bg-primary/10 text-primary' : ''}`}
                              >
                                <tip.icon className="h-4 w-4 mr-2" />
                                <div className="flex-1 text-left">
                                  <div className="text-xs font-medium">{tip.title}</div>
                                  <div className="text-xs text-muted-foreground">{tip.estimatedTime}</div>
                                </div>
                              </SidebarMenuButton>
                            </SidebarMenuItem>
                          ))}
                        </div>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>

          <main className="flex-1 p-6">
            <div className="space-y-6">
              {/* Progress Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Interview Readiness Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Overall Mastery</span>
                      <span className="text-sm text-muted-foreground">{getOverallProgress()}%</span>
                    </div>
                    <Progress value={getOverallProgress()} className="h-3" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{categories.length} categories</span>
                      <span>{interviewTipsData.length} total tips</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Selected Tip Details */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <selectedTip.icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <CardTitle className="text-xl">{selectedTip.title}</CardTitle>
                          <Badge 
                            className={`${getDifficultyColor(selectedTip.difficulty)} border text-xs`}
                            variant="outline"
                          >
                            {selectedTip.difficulty}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground">{selectedTip.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {selectedTip.estimatedTime}
                          </span>
                          <span>{selectedTip.category}</span>
                          {selectedTip.subcategory && <span>• {selectedTip.subcategory}</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="tips">Tips</TabsTrigger>
                      <TabsTrigger value="practice">Practice</TabsTrigger>
                      <TabsTrigger value="mistakes">Common Mistakes</TabsTrigger>
                      <TabsTrigger value="keywords">Keywords</TabsTrigger>
                    </TabsList>

                    <TabsContent value="tips" className="space-y-4 mt-6">
                      <div className="space-y-3">
                        <h4 className="font-semibold flex items-center gap-2">
                          <Star className="h-4 w-4 text-yellow-500" />
                          Key Tips:
                        </h4>
                        {selectedTip.tips.map((tip, index) => (
                          <div key={index} className="flex items-start gap-3 p-4 bg-accent/30 rounded-lg">
                            <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                            <p className="text-sm leading-relaxed">{tip}</p>
                          </div>
                        ))}
                      </div>
                    </TabsContent>

                    <TabsContent value="practice" className="space-y-4 mt-6">
                      <div className="space-y-3">
                        <h4 className="font-semibold flex items-center gap-2">
                          <PlayCircle className="h-4 w-4 text-blue-500" />
                          Practice Exercises:
                        </h4>
                        {selectedTip.practiceExercises?.map((exercise, index) => (
                          <div key={index} className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-xs font-bold text-blue-600">{index + 1}</span>
                            </div>
                            <p className="text-sm leading-relaxed">{exercise}</p>
                          </div>
                        )) || (
                          <p className="text-muted-foreground text-sm">No practice exercises available for this tip.</p>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="mistakes" className="space-y-4 mt-6">
                      <div className="space-y-3">
                        <h4 className="font-semibold flex items-center gap-2">
                          <Target className="h-4 w-4 text-red-500" />
                          Common Mistakes to Avoid:
                        </h4>
                        {selectedTip.commonMistakes?.map((mistake, index) => (
                          <div key={index} className="flex items-start gap-3 p-4 bg-red-50 rounded-lg">
                            <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                            <p className="text-sm leading-relaxed">{mistake}</p>
                          </div>
                        )) || (
                          <p className="text-muted-foreground text-sm">No common mistakes listed for this tip.</p>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="keywords" className="space-y-4 mt-6">
                      <div className="space-y-3">
                        <h4 className="font-semibold flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-purple-500" />
                          Related Keywords:
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedTip.keywords.map((keyword, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
}