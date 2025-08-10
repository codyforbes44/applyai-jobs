import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Lightbulb, 
  Clock, 
  Mic, 
  Eye, 
  Brain, 
  CheckCircle, 
  Star,
  Target,
  MessageCircle,
  Volume2
} from 'lucide-react';

interface InterviewTip {
  category: string;
  title: string;
  description: string;
  icon: any;
  tips: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

const interviewTips: InterviewTip[] = [
  {
    category: 'Communication',
    title: 'Clear Communication',
    description: 'Master the art of clear and confident communication',
    icon: MessageCircle,
    difficulty: 'beginner',
    tips: [
      'Speak at a moderate pace - not too fast or too slow',
      'Use clear pronunciation and avoid mumbling',
      'Pause briefly before answering to collect your thoughts',
      'Make eye contact with the camera, not the screen',
      'Use hand gestures naturally to emphasize points',
      'Practice active listening and ask clarifying questions'
    ]
  },
  {
    category: 'Voice & Audio',
    title: 'Voice Optimization',
    description: 'Optimize your voice for AI and human interviewers',
    icon: Volume2,
    difficulty: 'intermediate',
    tips: [
      'Test your microphone quality before the interview',
      'Speak directly towards your microphone',
      'Avoid background noise and distractions',
      'Use a consistent volume level throughout',
      'Practice voice warm-ups before important interviews',
      'Record yourself to identify areas for improvement'
    ]
  },
  {
    category: 'Technical Setup',
    title: 'Technical Preparation',
    description: 'Ensure your technology works flawlessly',
    icon: Mic,
    difficulty: 'beginner',
    tips: [
      'Test camera and microphone 30 minutes before',
      'Have a backup device ready in case of issues',
      'Ensure stable internet connection',
      'Close unnecessary applications to improve performance',
      'Have the interview link and any required passwords ready',
      'Familiarize yourself with the platform being used'
    ]
  },
  {
    category: 'Body Language',
    title: 'Professional Presence',
    description: 'Project confidence through body language',
    icon: Eye,
    difficulty: 'intermediate',
    tips: [
      'Sit up straight with good posture',
      'Keep your hands visible and use natural gestures',
      'Maintain a slight forward lean to show engagement',
      'Smile naturally when appropriate',
      'Avoid fidgeting or excessive movement',
      'Practice maintaining focus and attention'
    ]
  },
  {
    category: 'Mental Preparation',
    title: 'Mental Readiness',
    description: 'Prepare your mindset for success',
    icon: Brain,
    difficulty: 'advanced',
    tips: [
      'Practice meditation or deep breathing exercises',
      'Visualize successful interview scenarios',
      'Prepare for unexpected questions or technical issues',
      'Have examples ready using the STAR method',
      'Research the company and role thoroughly',
      'Practice positive self-talk and confidence building'
    ]
  },
  {
    category: 'Time Management',
    title: 'Effective Timing',
    description: 'Master the timing of your responses',
    icon: Clock,
    difficulty: 'intermediate',
    tips: [
      'Keep answers concise but comprehensive (1-2 minutes)',
      'Practice timing your responses to common questions',
      'Leave time for questions at the end',
      'Don\'t rush through your answers',
      'Take appropriate pauses to think',
      'Manage time wisely across all interview sections'
    ]
  }
];

interface InterviewTipsEnhancedProps {
  selectedCategory?: string;
  onCategoryChange?: (category: string) => void;
}

export default function InterviewTipsEnhanced({ 
  selectedCategory, 
  onCategoryChange 
}: InterviewTipsEnhancedProps) {
  const categories = [...new Set(interviewTips.map(tip => tip.category))];
  const selectedTip = selectedCategory 
    ? interviewTips.find(tip => tip.category === selectedCategory)
    : interviewTips[0];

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
    return Math.floor(Math.random() * 100); // Placeholder
  };

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Interview Readiness
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm text-muted-foreground">{getOverallProgress()}%</span>
            </div>
            <Progress value={getOverallProgress()} className="h-2" />
            <p className="text-xs text-muted-foreground">
              Practice these tips to improve your interview performance
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Category Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            Interview Tips Categories
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {categories.map((category) => {
              const tip = interviewTips.find(t => t.category === category)!;
              const Icon = tip.icon;
              const isSelected = selectedCategory === category || (!selectedCategory && category === categories[0]);
              
              return (
                <Button
                  key={category}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  onClick={() => onCategoryChange?.(category)}
                  className="h-auto p-3 flex flex-col items-center space-y-2"
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-xs font-medium">{category}</span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected Category Details */}
      {selectedTip && (
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <selectedTip.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle>{selectedTip.title}</CardTitle>
                  <p className="text-muted-foreground text-sm">{selectedTip.description}</p>
                </div>
              </div>
              <Badge 
                className={`${getDifficultyColor(selectedTip.difficulty)} border`}
                variant="outline"
              >
                {selectedTip.difficulty}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-500" />
                Key Tips:
              </h4>
              {selectedTip.tips.map((tip, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-accent/30 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-1 flex-shrink-0" />
                  <p className="text-sm">{tip}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Quick Reference Guide
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Before the Interview:</h4>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li>• Test all technology 30 minutes early</li>
                <li>• Practice common questions out loud</li>
                <li>• Research the company and role</li>
                <li>• Prepare your STAR method examples</li>
                <li>• Set up good lighting and background</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">During the Interview:</h4>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li>• Maintain eye contact with camera</li>
                <li>• Speak clearly and at moderate pace</li>
                <li>• Use specific examples in answers</li>
                <li>• Ask thoughtful questions</li>
                <li>• Stay calm and confident</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}