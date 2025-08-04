
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Eye, MessageSquare, Clock, Star, Calendar } from "lucide-react";

interface InterviewSession {
  id: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  score?: number;
  feedback?: string;
  duration_minutes?: number;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  application: {
    id: string;
    name: string;
    email: string;
    job: {
      title: string;
      company: string;
    };
  };
}

interface InterviewQuestion {
  id: string;
  question_text: string;
  question_type: 'technical' | 'behavioral' | 'situational' | 'general';
  difficulty_level: 'easy' | 'medium' | 'hard';
  job_category: string;
  is_active: boolean;
  created_at: string;
}

interface VoiceInteraction {
  id: string;
  interview_session_id: string;
  conversation_id?: string;
  agent_id?: string;
  interaction_type: string;
  speaker: 'agent' | 'candidate' | 'system';
  content?: string;
  timestamp: string;
  metadata: any;
  created_at: string;
}

const InterviewManager = () => {
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [voiceInteractions, setVoiceInteractions] = useState<VoiceInteraction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<InterviewSession | null>(null);
  const [selectedSessionInteractions, setSelectedSessionInteractions] = useState<VoiceInteraction[]>([]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [questionDialogOpen, setQuestionDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<InterviewQuestion | null>(null);
  const { toast } = useToast();

  const [questionForm, setQuestionForm] = useState({
    question_text: "",
    question_type: "general" as 'technical' | 'behavioral' | 'situational' | 'general',
    difficulty_level: "medium" as 'easy' | 'medium' | 'hard',
    job_category: "",
    is_active: true,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      console.log('Loading interview data...');
      
      // Load sessions with better error handling
      const sessionsResult = await supabase
        .from('interview_sessions')
        .select(`
          *,
          applications!interview_sessions_application_id_fkey(
            id, name, email,
            jobs!applications_job_id_fkey(title, company)
          )
        `)
        .order('created_at', { ascending: false });

      console.log('Sessions query result:', sessionsResult);

      // Load questions with enhanced debugging
      const questionsResult = await supabase
        .from('interview_questions')
        .select('*')
        .order('created_at', { ascending: false });

      // Load voice interactions
      const voiceInteractionsResult = await supabase
        .from('voice_agent_interactions')
        .select('*')
        .order('timestamp', { ascending: false });

      console.log('Sessions query result:', sessionsResult);
      console.log('Questions query result:', questionsResult);
      console.log('Voice interactions query result:', voiceInteractionsResult);
      console.log('Questions data length:', questionsResult.data?.length || 0);
      console.log('Voice interactions data length:', voiceInteractionsResult.data?.length || 0);
      
      // Check current user session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      console.log('Current user session:', { session: !!session, sessionError });

      if (sessionsResult.error) {
        console.error('Sessions error:', sessionsResult.error);
        throw sessionsResult.error;
      }
      
      if (questionsResult.error) {
        console.error('Questions error:', questionsResult.error);
        throw questionsResult.error;
      }

      if (voiceInteractionsResult.error) {
        console.error('Voice interactions error:', voiceInteractionsResult.error);
        throw voiceInteractionsResult.error;
      }

      // Transform sessions data to match interface
      const transformedSessions = sessionsResult.data?.map(session => ({
        ...session,
        application: session.applications ? {
          ...session.applications,
          job: session.applications.jobs
        } : null,
        status: session.status as InterviewSession['status']
      })) || [];

      // Transform questions data to match interface
      const transformedQuestions = questionsResult.data?.map(question => ({
        ...question,
        question_type: question.question_type as InterviewQuestion['question_type'],
        difficulty_level: question.difficulty_level as InterviewQuestion['difficulty_level']
      })) || [];

      // Transform voice interactions data
      const transformedVoiceInteractions = voiceInteractionsResult.data?.map(interaction => ({
        ...interaction,
        speaker: interaction.speaker as VoiceInteraction['speaker']
      })) || [];

      console.log('Transformed sessions:', transformedSessions.length);
      console.log('Transformed questions:', transformedQuestions.length);
      console.log('Transformed voice interactions:', transformedVoiceInteractions.length);
      console.log('Questions data preview:', transformedQuestions.slice(0, 2));

      setSessions(transformedSessions);
      setQuestions(transformedQuestions);
      setVoiceInteractions(transformedVoiceInteractions);
      
      // Show success message with counts
      toast({
        title: "Data Loaded",
        description: `Loaded ${transformedSessions.length} sessions, ${transformedQuestions.length} questions, and ${transformedVoiceInteractions.length} voice interactions`,
      });
      
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load interview data. Check console for details.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      scheduled: { variant: "outline" as const, label: "Scheduled" },
      in_progress: { variant: "default" as const, label: "In Progress" },
      completed: { variant: "success" as const, label: "Completed" },
      cancelled: { variant: "destructive" as const, label: "Cancelled" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.scheduled;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getDifficultyBadge = (difficulty: string) => {
    const difficultyConfig = {
      easy: { variant: "secondary" as const, label: "Easy" },
      medium: { variant: "default" as const, label: "Medium" },
      hard: { variant: "destructive" as const, label: "Hard" },
    };

    const config = difficultyConfig[difficulty as keyof typeof difficultyConfig] || difficultyConfig.medium;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    const typeConfig = {
      technical: { variant: "default" as const, label: "Technical" },
      behavioral: { variant: "secondary" as const, label: "Behavioral" },
      situational: { variant: "outline" as const, label: "Situational" },
      general: { variant: "secondary" as const, label: "General" },
    };

    const config = typeConfig[type as keyof typeof typeConfig] || typeConfig.general;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const showSessionDetails = (session: InterviewSession) => {
    setSelectedSession(session);
    // Load interactions for this session
    const sessionInteractions = voiceInteractions.filter(
      interaction => interaction.interview_session_id === session.id
    );
    setSelectedSessionInteractions(sessionInteractions);
    setDetailsOpen(true);
  };

  const openQuestionDialog = (question?: InterviewQuestion) => {
    if (question) {
      setEditingQuestion(question);
      setQuestionForm({
        question_text: question.question_text,
        question_type: question.question_type,
        difficulty_level: question.difficulty_level,
        job_category: question.job_category,
        is_active: question.is_active,
      });
    } else {
      setEditingQuestion(null);
      setQuestionForm({
        question_text: "",
        question_type: "general",
        difficulty_level: "medium",
        job_category: "",
        is_active: true,
      });
    }
    setQuestionDialogOpen(true);
  };

  const saveQuestion = async () => {
    try {
      if (editingQuestion) {
        const { error } = await supabase
          .from('interview_questions')
          .update(questionForm)
          .eq('id', editingQuestion.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('interview_questions')
          .insert([questionForm]);
        if (error) throw error;
      }

      toast({
        title: "Success",
        description: `Question ${editingQuestion ? 'updated' : 'created'} successfully`,
      });

      setQuestionDialogOpen(false);
      loadData();
    } catch (error) {
      console.error('Error saving question:', error);
      toast({
        title: "Error",
        description: `Failed to ${editingQuestion ? 'update' : 'create'} question`,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="sessions" className="w-full">
        <TabsList>
          <TabsTrigger value="sessions">Interview Sessions ({sessions.length})</TabsTrigger>
          <TabsTrigger value="questions">Question Bank ({questions.length})</TabsTrigger>
          <TabsTrigger value="interactions">Voice Interactions ({voiceInteractions.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="sessions" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Interview Sessions</h3>
              <p className="text-sm text-muted-foreground">
                Monitor ongoing and completed interviews ({sessions.length} found)
              </p>
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Job</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Scheduled</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.map((session) => (
                    <TableRow key={session.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{session.application.name}</div>
                          <div className="text-sm text-muted-foreground">{session.application.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{session.application.job.title}</div>
                          <div className="text-sm text-muted-foreground">{session.application.job.company}</div>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(session.status)}</TableCell>
                      <TableCell>
                        {session.score ? (
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-warning text-warning" />
                            {session.score}/100
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {session.duration_minutes ? (
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {session.duration_minutes}m
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(session.created_at).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => showSessionDetails(session)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="questions" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Question Bank</h3>
              <p className="text-sm text-muted-foreground">
                Manage interview questions used by AI ({questions.length} questions found)
              </p>
            </div>
            <Button onClick={() => openQuestionDialog()} variant="gradient">
              <Plus className="h-4 w-4 mr-2" />
              Add Question
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              {questions.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h4 className="font-medium mb-2">No questions found</h4>
                  <p className="text-sm">
                    There are 8 entries in the database but they're not loading. 
                    Check the console for debugging information.
                  </p>
                  <Button 
                    onClick={loadData} 
                    variant="outline" 
                    className="mt-4"
                  >
                    Retry Loading
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Question</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Difficulty</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {questions.map((question) => (
                      <TableRow key={question.id}>
                        <TableCell className="max-w-md">
                          <p className="truncate">{question.question_text}</p>
                        </TableCell>
                        <TableCell>{getTypeBadge(question.question_type)}</TableCell>
                        <TableCell>{getDifficultyBadge(question.difficulty_level)}</TableCell>
                        <TableCell>{question.job_category || 'General'}</TableCell>
                        <TableCell>
                          <Badge variant={question.is_active ? "success" : "secondary"}>
                            {question.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openQuestionDialog(question)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="interactions" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Voice Agent Interactions</h3>
              <p className="text-sm text-muted-foreground">
                View all ElevenLabs voice agent interactions across all interviews ({voiceInteractions.length} interactions)
              </p>
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              {voiceInteractions.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h4 className="font-medium mb-2">No voice interactions found</h4>
                  <p className="text-sm">
                    Voice interactions will appear here when candidates start interviews with ElevenLabs voice agents.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Session</TableHead>
                      <TableHead>Speaker</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Content</TableHead>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Conversation ID</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {voiceInteractions.map((interaction) => {
                      const session = sessions.find(s => s.id === interaction.interview_session_id);
                      return (
                        <TableRow key={interaction.id}>
                          <TableCell>
                            {session ? (
                              <div>
                                <div className="font-medium">{session.application.name}</div>
                                <div className="text-sm text-muted-foreground">{session.application.job.title}</div>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">Unknown Session</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant={
                              interaction.speaker === 'agent' ? 'default' : 
                              interaction.speaker === 'candidate' ? 'secondary' : 'outline'
                            }>
                              {interaction.speaker}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{interaction.interaction_type}</Badge>
                          </TableCell>
                          <TableCell className="max-w-md">
                            <p className="truncate">{interaction.content || '-'}</p>
                          </TableCell>
                          <TableCell>
                            {new Date(interaction.timestamp).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <span className="text-sm font-mono">
                              {interaction.conversation_id ? interaction.conversation_id.slice(0, 8) + '...' : '-'}
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Session Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Interview Session Details</DialogTitle>
            <DialogDescription>
              Detailed information about this interview session
            </DialogDescription>
          </DialogHeader>
          
          {selectedSession && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Session Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>Status: {getStatusBadge(selectedSession.status)}</div>
                    {selectedSession.score && (
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 fill-warning text-warning" />
                        Score: {selectedSession.score}/100
                      </div>
                    )}
                    {selectedSession.duration_minutes && (
                      <div>Duration: {selectedSession.duration_minutes} minutes</div>
                    )}
                    {selectedSession.started_at && (
                      <div>Started: {new Date(selectedSession.started_at).toLocaleString()}</div>
                    )}
                    {selectedSession.completed_at && (
                      <div>Completed: {new Date(selectedSession.completed_at).toLocaleString()}</div>
                    )}
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Candidate</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>Name: {selectedSession.application.name}</div>
                    <div>Email: {selectedSession.application.email}</div>
                    <div>Position: {selectedSession.application.job.title}</div>
                    <div>Company: {selectedSession.application.job.company}</div>
                  </CardContent>
                </Card>
              </div>

              {selectedSession.feedback && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">AI Feedback</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{selectedSession.feedback}</p>
                  </CardContent>
                </Card>
              )}

              {selectedSessionInteractions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Voice Agent Conversation</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {selectedSessionInteractions.length} interactions recorded
                    </p>
                  </CardHeader>
                  <CardContent className="max-h-64 overflow-y-auto">
                    <div className="space-y-3">
                      {selectedSessionInteractions
                        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
                        .map((interaction) => (
                          <div key={interaction.id} className={`flex gap-3 ${
                            interaction.speaker === 'agent' ? 'justify-start' : 'justify-end'
                          }`}>
                            <div className={`max-w-[80%] p-3 rounded-lg ${
                              interaction.speaker === 'agent' 
                                ? 'bg-muted text-foreground' 
                                : 'bg-primary text-primary-foreground'
                            }`}>
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant={interaction.speaker === 'agent' ? 'secondary' : 'outline'} className="text-xs">
                                  {interaction.speaker}
                                </Badge>
                                <span className="text-xs opacity-70">
                                  {new Date(interaction.timestamp).toLocaleTimeString()}
                                </span>
                              </div>
                              {interaction.content && (
                                <p className="text-sm">{interaction.content}</p>
                              )}
                              {interaction.interaction_type !== 'message' && (
                                <p className="text-xs opacity-70 mt-1">
                                  {interaction.interaction_type}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Question Dialog */}
      <Dialog open={questionDialogOpen} onOpenChange={setQuestionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingQuestion ? 'Edit Question' : 'Add New Question'}
            </DialogTitle>
            <DialogDescription>
              {editingQuestion ? 'Update question details' : 'Create a new interview question'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Question Text</Label>
              <Textarea
                value={questionForm.question_text}
                onChange={(e) => setQuestionForm({...questionForm, question_text: e.target.value})}
                placeholder="Enter the interview question..."
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Question Type</Label>
                <Select 
                  value={questionForm.question_type} 
                  onValueChange={(value: any) => setQuestionForm({...questionForm, question_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="behavioral">Behavioral</SelectItem>
                    <SelectItem value="situational">Situational</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Difficulty Level</Label>
                <Select 
                  value={questionForm.difficulty_level} 
                  onValueChange={(value: any) => setQuestionForm({...questionForm, difficulty_level: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Job Category</Label>
              <Input
                value={questionForm.job_category}
                onChange={(e) => setQuestionForm({...questionForm, job_category: e.target.value})}
                placeholder="e.g., Software Engineering, Marketing, Sales"
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setQuestionDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveQuestion} variant="gradient">
                {editingQuestion ? 'Update Question' : 'Add Question'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InterviewManager;
