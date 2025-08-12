import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, MessageCircle, Calendar, User, Building, Mail, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";

interface PartnershipChatResponse {
  id: string;
  user_id: string | null;
  anonymous_user_id: string | null;
  session_id: string;
  user_message: string;
  ai_response: string | null;
  message_type: string;
  timestamp: string;
  user_context: any;
  ip_address: unknown;
  user_agent: string | null;
  created_at: string;
}

interface SessionSummary {
  session_id: string;
  first_message: string;
  last_message: string;
  message_count: number;
  contact_info: {
    name?: string;
    company?: string;
    email?: string;
  };
  created_at: string;
  last_activity: string;
}

export default function PartnershipChatManager() {
  const isMobile = useIsMobile();
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [selectedSession, setSelectedSession] = useState<PartnershipChatResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('partnership_chat_responses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Group by session and create summaries
      const sessionMap = new Map<string, PartnershipChatResponse[]>();
      
      data?.forEach((response: any) => {
        if (!sessionMap.has(response.session_id)) {
          sessionMap.set(response.session_id, []);
        }
        sessionMap.get(response.session_id)?.push(response);
      });

      const sessionSummaries: SessionSummary[] = [];
      
      sessionMap.forEach((responses, sessionId) => {
        // Sort responses by timestamp
        responses.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        
        const firstResponse = responses[0];
        const lastResponse = responses[responses.length - 1];
        
        // Extract contact info from user context
        const contactInfo = responses.reduce((acc, response) => {
          if (response.user_context?.contactInfo) {
            return { ...acc, ...response.user_context.contactInfo };
          }
          return acc;
        }, {} as { name?: string; company?: string; email?: string });

        sessionSummaries.push({
          session_id: sessionId,
          first_message: firstResponse.user_message || '',
          last_message: lastResponse.user_message || '',
          message_count: responses.length,
          contact_info: contactInfo,
          created_at: firstResponse.created_at,
          last_activity: lastResponse.created_at,
        });
      });

      // Sort by last activity
      sessionSummaries.sort((a, b) => new Date(b.last_activity).getTime() - new Date(a.last_activity).getTime());
      
      setSessions(sessionSummaries);
    } catch (error) {
      console.error('Error fetching partnership chat sessions:', error);
      toast.error('Failed to load chat sessions');
    } finally {
      setLoading(false);
    }
  };

  const fetchSessionDetails = async (sessionId: string) => {
    try {
      const { data, error } = await supabase
        .from('partnership_chat_responses')
        .select('*')
        .eq('session_id', sessionId)
        .order('timestamp', { ascending: true });

      if (error) throw error;

      setSelectedSession((data as any) || []);
      setSelectedSessionId(sessionId);
    } catch (error) {
      console.error('Error fetching session details:', error);
      toast.error('Failed to load session details');
    }
  };

  const filteredSessions = sessions.filter((session) => {
    const matchesSearch = 
      session.contact_info.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.contact_info.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.contact_info.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.first_message.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = 
      filterType === "all" ||
      (filterType === "completed" && session.contact_info.name && session.contact_info.company && session.contact_info.email) ||
      (filterType === "incomplete" && (!session.contact_info.name || !session.contact_info.company || !session.contact_info.email));

    return matchesSearch && matchesFilter;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (contactInfo: SessionSummary['contact_info']) => {
    const hasAllInfo = contactInfo.name && contactInfo.company && contactInfo.email;
    return (
      <Badge variant={hasAllInfo ? "default" : "secondary"}>
        {hasAllInfo ? "Complete" : "Incomplete"}
      </Badge>
    );
  };

  if (isMobile) {
    return (
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageCircle className="h-5 w-5" />
              <span>Partnership Chat Responses</span>
            </CardTitle>
            <CardDescription>
              View and manage partnership team chat conversations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Input
                placeholder="Search by name, company, or message..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter sessions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sessions</SelectItem>
                  <SelectItem value="completed">Complete Info</SelectItem>
                  <SelectItem value="incomplete">Incomplete Info</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading sessions...</div>
            ) : (
              <div className="space-y-3">
                {filteredSessions.map((session) => (
                  <Card key={session.session_id} className="p-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        {getStatusBadge(session.contact_info)}
                        <span className="text-xs text-muted-foreground">
                          {session.message_count} messages
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        {session.contact_info.name && (
                          <div className="flex items-center space-x-2 text-sm">
                            <User className="h-3 w-3" />
                            <span>{session.contact_info.name}</span>
                          </div>
                        )}
                        {session.contact_info.company && (
                          <div className="flex items-center space-x-2 text-sm">
                            <Building className="h-3 w-3" />
                            <span>{session.contact_info.company}</span>
                          </div>
                        )}
                        {session.contact_info.email && (
                          <div className="flex items-center space-x-2 text-sm">
                            <Mail className="h-3 w-3" />
                            <span>{session.contact_info.email}</span>
                          </div>
                        )}
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {session.first_message}
                      </p>

                      <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-muted-foreground">
                          {formatDate(session.last_activity)}
                        </span>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => fetchSessionDetails(session.session_id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-full h-[90vh]">
                            <DialogHeader>
                              <DialogTitle>Chat Session Details</DialogTitle>
                            </DialogHeader>
                            <ScrollArea className="h-full">
                              <div className="space-y-4">
                                {selectedSession.map((message, index) => (
                                  <div key={index} className={`p-3 rounded-lg ${
                                    message.message_type === 'user' 
                                      ? 'bg-primary text-primary-foreground ml-4' 
                                      : 'bg-muted mr-4'
                                  }`}>
                                    <div className="text-sm">
                                      <strong>{message.message_type === 'user' ? 'User' : 'AI'}:</strong>
                                    </div>
                                    <p className="text-sm mt-1">{message.user_message}</p>
                                    {message.ai_response && (
                                      <p className="text-sm mt-2 opacity-90">{message.ai_response}</p>
                                    )}
                                    <div className="text-xs opacity-75 mt-2">
                                      {formatDate(message.timestamp)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </ScrollArea>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5" />
            <span>Partnership Chat Responses</span>
          </CardTitle>
          <CardDescription>
            View and manage partnership team chat conversations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, company, email, or message content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter sessions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sessions</SelectItem>
                <SelectItem value="completed">Complete Information</SelectItem>
                <SelectItem value="incomplete">Incomplete Information</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading chat sessions...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Contact Info</TableHead>
                  <TableHead>First Message</TableHead>
                  <TableHead>Messages</TableHead>
                  <TableHead>Last Activity</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSessions.map((session) => (
                  <TableRow key={session.session_id}>
                    <TableCell>
                      {getStatusBadge(session.contact_info)}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {session.contact_info.name && (
                          <div className="flex items-center space-x-1 text-sm">
                            <User className="h-3 w-3" />
                            <span>{session.contact_info.name}</span>
                          </div>
                        )}
                        {session.contact_info.company && (
                          <div className="flex items-center space-x-1 text-sm">
                            <Building className="h-3 w-3" />
                            <span>{session.contact_info.company}</span>
                          </div>
                        )}
                        {session.contact_info.email && (
                          <div className="flex items-center space-x-1 text-sm">
                            <Mail className="h-3 w-3" />
                            <span>{session.contact_info.email}</span>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <p className="text-sm text-muted-foreground truncate">
                        {session.first_message}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{session.message_count}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1 text-sm">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(session.last_activity)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => fetchSessionDetails(session.session_id)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View Chat
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh]">
                          <DialogHeader>
                            <DialogTitle>Chat Session Details</DialogTitle>
                            <DialogDescription>
                              Session ID: {selectedSessionId}
                            </DialogDescription>
                          </DialogHeader>
                          <ScrollArea className="h-[60vh] pr-4">
                            <div className="space-y-4">
                              {selectedSession.map((message, index) => (
                                <div key={index} className={`p-4 rounded-lg ${
                                  message.message_type === 'user' 
                                    ? 'bg-primary text-primary-foreground ml-8' 
                                    : 'bg-muted mr-8'
                                }`}>
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                      {message.message_type === 'user' ? (
                                        <User className="h-4 w-4" />
                                      ) : (
                                        <MessageCircle className="h-4 w-4" />
                                      )}
                                      <span className="font-medium">
                                        {message.message_type === 'user' ? 'User' : 'Partnership Assistant'}
                                      </span>
                                    </div>
                                    <span className="text-xs opacity-75">
                                      {formatDate(message.timestamp)}
                                    </span>
                                  </div>
                                  <p className="whitespace-pre-wrap">{message.user_message}</p>
                                  {message.ai_response && (
                                    <div className="mt-3 pt-3 border-t border-current/20">
                                      <p className="whitespace-pre-wrap opacity-90">{message.ai_response}</p>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}