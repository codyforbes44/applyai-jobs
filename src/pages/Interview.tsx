import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useParams, useNavigate } from "react-router-dom";
import { Video, Mic, MicOff, VideoOff, Clock, MessageSquare, CheckCircle, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";

const Interview = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes in seconds
  const [phase, setPhase] = useState<'setup' | 'interview' | 'questions' | 'complete'>('setup');
  const [interviewStarted, setInterviewStarted] = useState(false);

  const questions = [
    {
      id: 1,
      text: "Tell me about yourself and your professional background.",
      timeLimit: 300, // 5 minutes
      type: "introduction"
    },
    {
      id: 2, 
      text: "Describe a challenging project you've worked on and how you overcame obstacles.",
      timeLimit: 480, // 8 minutes
      type: "behavioral"
    },
    {
      id: 3,
      text: "Walk me through your approach to solving a complex technical problem.",
      timeLimit: 600, // 10 minutes
      type: "technical"
    },
    {
      id: 4,
      text: "How do you stay updated with the latest technologies and industry trends?",
      timeLimit: 300, // 5 minutes
      type: "growth"
    },
    {
      id: 5,
      text: "Describe a time when you had to work with a difficult team member or stakeholder.",
      timeLimit: 420, // 7 minutes
      type: "collaboration"
    }
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (interviewStarted && timeRemaining > 0 && phase !== 'complete') {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setPhase('complete');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [interviewStarted, timeRemaining, phase]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const startInterview = () => {
    setInterviewStarted(true);
    setPhase('interview');
    setIsRecording(true);
    toast({
      title: "Interview Started",
      description: "Good luck! Remember to speak clearly and take your time.",
    });
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      setPhase('questions');
    }
  };

  const completeInterview = () => {
    setPhase('complete');
    setIsRecording(false);
    toast({
      title: "Interview Completed!",
      description: "Thank you for your time. You'll hear back within 48 hours.",
      variant: "default"
    });
    
    setTimeout(() => {
      navigate('/interview-complete', { 
        state: { jobId, completedAt: new Date().toISOString() }
      });
    }, 3000);
  };

  const jobTitles: { [key: string]: string } = {
    "1": "Senior Software Engineer",
    "2": "Product Manager"
  };

  if (phase === 'setup') {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="shadow-xl">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">AI Interview Setup</CardTitle>
              <CardDescription>
                {jobTitles[jobId || "1"]} • Let's make sure everything is working properly
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Camera/Mic Test */}
              <div className="bg-black rounded-lg aspect-video flex items-center justify-center relative">
                <div className="text-white text-center">
                  <Video className="h-12 w-12 mx-auto mb-2" />
                  <p>Camera Preview</p>
                  <p className="text-sm opacity-75">Make sure you can see yourself clearly</p>
                </div>
                
                <div className="absolute bottom-4 left-4 flex gap-2">
                  <Button
                    size="sm"
                    variant={videoEnabled ? "default" : "destructive"}
                    onClick={() => setVideoEnabled(!videoEnabled)}
                  >
                    {videoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant={audioEnabled ? "default" : "destructive"}
                    onClick={() => setAudioEnabled(!audioEnabled)}
                  >
                    {audioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              {/* Setup Checklist */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3">Technical Requirements</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span>Camera working</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span>Microphone working</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span>Stable internet connection</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-3">Environment Check</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span>Quiet space secured</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span>Good lighting</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span>Phone on silent</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interview Overview */}
              <div className="bg-accent/30 rounded-lg p-4">
                <h3 className="font-semibold mb-2">Interview Overview</h3>
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="font-medium">Duration</p>
                    <p className="text-muted-foreground">less than 10 minutes</p>
                  </div>
                  <div>
                    <p className="font-medium">Questions</p>
                    <p className="text-muted-foreground">{questions.length} structured questions</p>
                  </div>
                  <div>
                    <p className="font-medium">Format</p>
                    <p className="text-muted-foreground">Video responses + Q&A</p>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <Button 
                  size="lg" 
                  variant="gradient"
                  onClick={startInterview}
                  className="px-8"
                >
                  Start AI Interview
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">AI Interview in Progress</h1>
              <p className="text-muted-foreground">{jobTitles[jobId || "1"]}</p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant={isRecording ? "destructive" : "secondary"} className="px-3 py-1">
                {isRecording ? "● Recording" : "Paused"}
              </Badge>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span className="font-mono">{formatTime(timeRemaining)}</span>
              </div>
            </div>
          </div>
          
          {phase === 'interview' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  Question {currentQuestion + 1} of {questions.length}
                </span>
                <span className="text-sm text-muted-foreground">
                  {questions[currentQuestion].type}
                </span>
              </div>
              <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-2" />
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Interview Area */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              {phase === 'interview' && (
                <>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Question {currentQuestion + 1}
                    </CardTitle>
                    <CardDescription>
                      Take your time and answer thoroughly. You have {formatTime(questions[currentQuestion].timeLimit)} for this question.
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    <div className="bg-primary/10 border border-primary/20 rounded-lg p-6">
                      <p className="text-lg leading-relaxed">
                        {questions[currentQuestion].text}
                      </p>
                    </div>

                    {/* Video Area */}
                    <div className="bg-black rounded-lg aspect-video flex items-center justify-center relative">
                      <div className="text-white text-center">
                        <Video className="h-8 w-8 mx-auto mb-2" />
                        <p>You are being recorded</p>
                      </div>
                      
                      <div className="absolute bottom-4 left-4 flex gap-2">
                        <Button
                          size="sm"
                          variant={videoEnabled ? "default" : "destructive"}
                          onClick={() => setVideoEnabled(!videoEnabled)}
                        >
                          {videoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                        </Button>
                        <Button
                          size="sm"
                          variant={audioEnabled ? "default" : "destructive"}
                          onClick={() => setAudioEnabled(!audioEnabled)}
                        >
                          {audioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="flex justify-between">
                      <Button variant="outline" disabled={currentQuestion === 0}>
                        Previous Question
                      </Button>
                      <Button onClick={nextQuestion} variant="default">
                        {currentQuestion === questions.length - 1 ? "Move to Q&A" : "Next Question"}
                      </Button>
                    </div>
                  </CardContent>
                </>
              )}

              {phase === 'questions' && (
                <>
                  <CardHeader>
                    <CardTitle>Your Questions</CardTitle>
                    <CardDescription>
                      Now it's your turn! Ask any questions you have about the role, company, or team.
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    <div className="bg-accent/30 rounded-lg p-6 text-center">
                      <MessageSquare className="h-12 w-12 mx-auto mb-4 text-primary" />
                      <h3 className="font-semibold mb-2">Ask Your Questions</h3>
                      <p className="text-muted-foreground mb-4">
                        This is your opportunity to learn more about the role and company. 
                        Ask anything that would help you make an informed decision.
                      </p>
                      <p className="text-sm text-muted-foreground">
                        You have up to 10 minutes for questions. When you're done, click "Complete Interview" below.
                      </p>
                    </div>

                    <div className="text-center">
                      <Button onClick={completeInterview} variant="gradient" size="lg">
                        Complete Interview
                      </Button>
                    </div>
                  </CardContent>
                </>
              )}

              {phase === 'complete' && (
                <CardContent className="text-center py-12">
                  <CheckCircle className="h-16 w-16 text-success mx-auto mb-4" />
                  <h2 className="text-2xl font-bold mb-2">Interview Completed!</h2>
                  <p className="text-muted-foreground mb-4">
                    Thank you for your time. Our AI is now analyzing your responses.
                  </p>
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <RotateCcw className="h-4 w-4 animate-spin" />
                    Processing your interview...
                  </div>
                </CardContent>
              )}
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {questions.map((q, index) => (
                    <div key={q.id} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                        index < currentQuestion ? 'bg-success text-success-foreground' :
                        index === currentQuestion ? 'bg-primary text-primary-foreground' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {index < currentQuestion ? '✓' : index + 1}
                      </div>
                      <span className={`text-sm ${
                        index <= currentQuestion ? 'text-foreground' : 'text-muted-foreground'
                      }`}>
                        {q.type}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                      phase === 'questions' || phase === 'complete' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    }`}>
                      Q&A
                    </div>
                    <span className={`text-sm ${
                      phase === 'questions' || phase === 'complete' ? 'text-foreground' : 'text-muted-foreground'
                    }`}>
                      Your Questions
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Interview Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>• Speak clearly and at a moderate pace</p>
                <p>• Look directly at the camera when speaking</p>
                <p>• Take your time to think before answering</p>
                <p>• Use specific examples from your experience</p>
                <p>• Be honest and authentic in your responses</p>
              </CardContent>
            </Card>

            {/* Technical Info */}
            <Card className="border-muted">
              <CardHeader>
                <CardTitle className="text-lg">Technical Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Connection:</span>
                  <Badge variant="success">Stable</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Video Quality:</span>
                  <Badge variant="default">HD</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Audio Quality:</span>
                  <Badge variant="default">Clear</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Interview;