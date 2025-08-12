import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { X, Send, Bot, User, Loader2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";
import { supabase } from "@/integrations/supabase/client";
import { useAnonymousUser } from "@/hooks/useAnonymousUser";

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ContactChatbotProps {
  onClose: () => void;
}

export const ContactChatbot = ({ onClose }: ContactChatbotProps) => {
  const isMobile = useIsMobile();
  const { anonymousUser } = useAnonymousUser();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! 👋 Welcome to our employer partnership program. \n\nTo connect you with the right team member, I'll need to collect three pieces of information:\n• Your full name\n• Company name\n• Email address\n\nPlease go ahead and share these details - you can provide them all at once or one at a time!",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [contactInfo, setContactInfo] = useState({
    name: "",
    company: "",
    email: ""
  });
  const [sessionId] = useState(() => `partnership_chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Store chat response function
  const storeChatResponse = async (userMessage: string, aiResponse?: string, messageType: 'user' | 'ai' = 'user') => {
    try {
      await supabase.functions.invoke('store-partnership-chat', {
        body: {
          sessionId,
          userMessage,
          aiResponse,
          messageType,
          userContext: {
            contactInfo,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
          },
          anonymousUserId: anonymousUser?.id,
        }
      });
    } catch (error) {
      console.error('Error storing chat response:', error);
      // Don't show error to user, just log it
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addMessage = (role: 'user' | 'assistant', content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
    return newMessage;
  };

  // Security: Input sanitization and validation
  const sanitizeInput = (input: string): string => {
    // Remove potential XSS characters and limit length
    return input
      .replace(/[<>'"&]/g, '') // Remove XSS characters
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim()
      .slice(0, 500); // Limit input length
  };

  const validateEmail = (email: string): boolean => {
    // More lenient email validation - accept any string with @ and .
    return email.includes('@') && email.includes('.') && email.length >= 5;
  };

  // Simplified information extraction - accept any reasonable input
  const extractContactInfo = (userMessage: string, currentInfo: typeof contactInfo) => {
    const sanitizedMessage = sanitizeInput(userMessage);
    const lowerMessage = sanitizedMessage.toLowerCase();
    
    // Simple email extraction - look for anything with @ and .
    const emailRegex = /\S+@\S+\.\S+/g;
    const emailMatches = sanitizedMessage.match(emailRegex);
    const email = emailMatches?.[0]; // Take first email found
    
    // Enhanced name extraction patterns
    const namePatterns = [
      /(?:my name is|i'm|i am|name['']?s?|call me|this is)\s+([a-zA-Z\s]{2,50})/i,
      /^([a-zA-Z\s]{2,50})\s+(?:from|at|with|here)/i,
      /hi\s+(?:i'm\s+)?([a-zA-Z\s]{2,50})/i,
      // If it's just a name at the start of message
      /^([a-zA-Z\s]{2,50})(?:\s*[,.]|\s+and|\s*$)/i
    ];
    
    // Enhanced company extraction patterns
    const companyPatterns = [
      /(?:company is|work at|from|with|at|for|representing)\s+([a-zA-Z0-9\s&.,-]{2,80})/i,
      /(?:i work at|employed at|i'm from|coming from)\s+([a-zA-Z0-9\s&.,-]{2,80})/i,
      // Company name after name
      /[a-zA-Z\s]+\s+(?:from|at)\s+([a-zA-Z0-9\s&.,-]{2,80})/i
    ];
    
    let extractedName = currentInfo.name;
    let extractedCompany = currentInfo.company;
    
    // Extract name - be more accepting
    if (!extractedName) {
      for (const pattern of namePatterns) {
        const match = sanitizedMessage.match(pattern);
        if (match?.[1]) {
          const nameCandidate = match[1].trim();
          // Accept most names, just filter out obvious non-names
          if (!['company', 'email', 'phone', 'contact', 'info', 'hello', 'hi'].includes(nameCandidate.toLowerCase())) {
            extractedName = nameCandidate;
            break;
          }
        }
      }
      
      // If no pattern matches and it looks like just a name, accept it
      if (!extractedName && sanitizedMessage.split(' ').length <= 4 && 
          sanitizedMessage.length > 2 && sanitizedMessage.length < 50 &&
          /^[a-zA-Z\s]+$/.test(sanitizedMessage)) {
        extractedName = sanitizedMessage;
      }
    }
    
    // Extract company - be more accepting
    if (!extractedCompany) {
      for (const pattern of companyPatterns) {
        const match = sanitizedMessage.match(pattern);
        if (match?.[1]) {
          const companyCandidate = match[1].trim();
          extractedCompany = companyCandidate;
          break;
        }
      }
      
      // If we have a name already and this doesn't look like a name, might be company
      if (!extractedCompany && extractedName && 
          !lowerMessage.includes('@') && 
          sanitizedMessage.length > 2 && sanitizedMessage.length < 80) {
        extractedCompany = sanitizedMessage;
      }
    }
    
    return {
      ...currentInfo,
      ...(extractedName && { name: extractedName }),
      ...(extractedCompany && { company: extractedCompany }),
      ...(email && { email })
    };
  };

  // Simplified response generation
  const generateResponse = async (userMessage: string) => {
    const updatedInfo = extractContactInfo(userMessage, contactInfo);
    setContactInfo(updatedInfo);

    // Check what we just received and acknowledge it
    const newInfo = [];
    if (updatedInfo.name && updatedInfo.name !== contactInfo.name) newInfo.push(`name: ${updatedInfo.name}`);
    if (updatedInfo.company && updatedInfo.company !== contactInfo.company) newInfo.push(`company: ${updatedInfo.company}`);
    if (updatedInfo.email && updatedInfo.email !== contactInfo.email) newInfo.push(`email: ${updatedInfo.email}`);

    let response = '';
    
    // Acknowledge any new information received
    if (newInfo.length > 0) {
      response = `✅ Thank you! I've captured your ${newInfo.join(', ')}. `;
    }

    // Check what we still need
    const stillNeed = [];
    if (!updatedInfo.name) stillNeed.push('full name');
    if (!updatedInfo.company) stillNeed.push('company name');
    if (!updatedInfo.email) stillNeed.push('email address');

    if (stillNeed.length === 0) {
      // All info collected
      setTimeout(() => {
        toast.success("Contact information collected successfully!");
        onClose();
      }, 3000);
      
      return `Perfect! I have all the information needed. Here's what I've collected:

📝 **Contact Information:**
• **Full Name:** ${updatedInfo.name}
• **Company:** ${updatedInfo.company}
• **Email:** ${updatedInfo.email}

Our partnership team will reach out within 24 hours to discuss how Apply AI can help streamline your hiring process. Thank you for your interest! 🚀`;
    } else {
      // Ask for missing information
      if (stillNeed.length === 3) {
        return "To get started, please provide your full name, company name, and email address. You can share them all at once or one at a time - whatever works best for you!";
      } else if (stillNeed.length === 1) {
        return response + `Just need your ${stillNeed[0]} to complete the process.`;
      } else {
        return response + `I still need your ${stillNeed.join(' and ')}.`;
      }
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    // Security: Sanitize user input before processing
    const userMessage = sanitizeInput(inputValue);
    
    // Security: Rate limiting check (basic client-side)
    const now = Date.now();
    const lastMessageTime = localStorage.getItem('lastChatbotMessage');
    if (lastMessageTime && now - parseInt(lastMessageTime) < 1000) {
      toast.error("Please wait a moment before sending another message.");
      return;
    }
    localStorage.setItem('lastChatbotMessage', now.toString());

    setInputValue("");
    setIsLoading(true);

    // Add user message (using sanitized version)
    addMessage('user', userMessage);

    // Store user message
    await storeChatResponse(userMessage, undefined, 'user');

    try {
      // Simulate API call with our conversation logic
      const response = await generateResponse(userMessage);
      
      // Add assistant response after a short delay
      setTimeout(async () => {
        addMessage('assistant', response);
        // Store AI response
        await storeChatResponse(userMessage, response, 'ai');
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error generating response:', error);
      const errorResponse = "I apologize, but I'm having trouble right now. Please try again or contact us directly at partnerships@aiapply.com";
      addMessage('assistant', errorResponse);
      await storeChatResponse(userMessage, errorResponse, 'ai');
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className={`fixed inset-0 bg-black/50 z-50 flex items-center justify-center ${isMobile ? 'p-0' : 'p-4'}`}>
      <Card className={`${isMobile ? 'w-full h-full rounded-none' : 'w-full max-w-2xl h-[600px]'} flex flex-col animate-scale-in`}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-primary/10 rounded-full">
              <Bot className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className={`${isMobile ? 'text-base' : 'text-lg'}`}>Partnership Assistant</CardTitle>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-muted-foreground">Online</span>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close chat">
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
          <ScrollArea className={`flex-1 ${isMobile ? 'p-3' : 'p-4'}`}>
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start space-x-2 ${isMobile ? 'max-w-[90%]' : 'max-w-[80%]'}`}>
                    {message.role === 'assistant' && (
                      <div className="p-1.5 bg-primary/10 rounded-full flex-shrink-0 mt-1">
                        <Bot className="h-3 w-3 text-primary" />
                      </div>
                    )}
                    <div
                      className={`${isMobile ? 'p-2.5 text-sm' : 'p-3'} rounded-lg whitespace-pre-wrap ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground ml-auto'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {message.content}
                    </div>
                    {message.role === 'user' && (
                      <div className="p-1.5 bg-secondary rounded-full flex-shrink-0 mt-1">
                        <User className="h-3 w-3 text-secondary-foreground" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex items-start space-x-2">
                    <div className="p-1.5 bg-primary/10 rounded-full">
                      <Bot className="h-3 w-3 text-primary" />
                    </div>
                    <div className={`${isMobile ? 'p-2.5' : 'p-3'} bg-muted rounded-lg`}>
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          <div className={`${isMobile ? 'p-3' : 'p-4'} border-t bg-background`}>
            <div className="flex space-x-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                disabled={isLoading}
                className={`flex-1 ${isMobile ? 'text-base' : ''}`}
              />
              <Button 
                onClick={handleSendMessage} 
                disabled={isLoading || !inputValue.trim()}
                size="icon"
                className={isMobile ? 'min-w-[44px] h-[44px]' : ''}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <div className={`flex flex-wrap gap-1.5 ${isMobile ? 'mt-2' : 'mt-3'}`}>
              {Object.entries(contactInfo).map(([key, value]) => 
                value && (
                  <Badge key={key} variant="secondary" className={`${isMobile ? 'text-xs px-2 py-1' : 'text-xs'}`}>
                    <span className="capitalize font-medium">
                      {key === 'name' ? 'Name' : key === 'company' ? 'Company' : 'Email'}:
                    </span>{' '}
                    {value.length > (isMobile ? 20 : 25) ? value.slice(0, isMobile ? 20 : 25) + '...' : value}
                  </Badge>
                )
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};