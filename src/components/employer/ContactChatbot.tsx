import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { X, Send, Bot, User, Loader2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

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
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm here to help you learn about our employer partnership program. I'll collect some basic information to connect you with the right team member. What's your name and company?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [contactInfo, setContactInfo] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    jobVolume: "",
    industry: ""
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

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
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email) && email.length <= 254;
  };

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^[\d\s\-\.\(\)\+]{10,}$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
  };

  const extractContactInfo = (userMessage: string, currentInfo: typeof contactInfo) => {
    const sanitizedMessage = sanitizeInput(userMessage);
    
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
    const phoneRegex = /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/;
    
    const emailMatch = sanitizedMessage.match(emailRegex)?.[0];
    const phoneMatch = sanitizedMessage.match(phoneRegex)?.[0];
    
    // Validate extracted data
    const email = emailMatch && validateEmail(emailMatch) ? emailMatch : undefined;
    const phone = phoneMatch && validatePhone(phoneMatch) ? phoneMatch : undefined;
    
    // Extract name and company from message context
    const namePatterns = [
      /(?:my name is|i'm|i am|name['']?s?)\s+([a-zA-Z\s]{2,30})/i,
      /^([a-zA-Z\s]{2,30})\s+(?:from|at|with)/i
    ];
    
    const companyPatterns = [
      /(?:company is|work at|from|with)\s+([a-zA-Z0-9\s&.-]{2,50})/i,
      /(?:at|from)\s+([a-zA-Z0-9\s&.-]{2,50})$/i
    ];
    
    let extractedName = currentInfo.name;
    let extractedCompany = currentInfo.company;
    
    if (!extractedName) {
      for (const pattern of namePatterns) {
        const match = sanitizedMessage.match(pattern);
        if (match?.[1] && match[1].trim().length > 1) {
          extractedName = match[1].trim();
          break;
        }
      }
    }
    
    if (!extractedCompany) {
      for (const pattern of companyPatterns) {
        const match = sanitizedMessage.match(pattern);
        if (match?.[1] && match[1].trim().length > 1) {
          extractedCompany = match[1].trim();
          break;
        }
      }
    }
    
    return {
      ...currentInfo,
      ...(extractedName && { name: extractedName }),
      ...(extractedCompany && { company: extractedCompany }),
      ...(email && { email }),
      ...(phone && { phone })
    };
  };

  const generateResponse = async (userMessage: string) => {
    const updatedInfo = extractContactInfo(userMessage, contactInfo);
    setContactInfo(updatedInfo);

    // Simple conversation flow based on collected information
    if (!updatedInfo.name && !updatedInfo.company) {
      return "Thank you! Could you please provide your full name and company name so I can personalize our conversation?";
    } else if (!updatedInfo.email) {
      return `Nice to meet you${updatedInfo.name ? `, ${updatedInfo.name}` : ''}! What's the best email address to reach you at?`;
    } else if (!updatedInfo.phone) {
      return "Great! Could you also share your phone number for follow-up calls?";
    } else if (!updatedInfo.jobVolume) {
      return "Perfect! How many positions do you typically hire for per month? This helps us recommend the right partnership tier.";
    } else if (!updatedInfo.industry) {
      return "Almost done! What industry is your company in? This helps us provide relevant case studies.";
    } else {
      // All info collected, provide summary and next steps
      setTimeout(() => {
        toast.success("Contact information collected successfully!");
        onClose();
      }, 3000);
      
      return `Thank you for providing all the information! Here's what I've collected:
      
📝 **Contact Summary:**
• Name: ${updatedInfo.name}
• Company: ${updatedInfo.company}
• Email: ${updatedInfo.email}
• Phone: ${updatedInfo.phone}
• Monthly hiring volume: ${updatedInfo.jobVolume}
• Industry: ${updatedInfo.industry}

Our partnership team will reach out within 24 hours to discuss how AI Apply can transform your hiring process. We'll provide you with a custom demo and pricing based on your specific needs.

Is there anything specific about our platform you'd like to know more about?`;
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

    try {
      // Simulate API call with our conversation logic
      const response = await generateResponse(userMessage);
      
      // Add assistant response after a short delay
      setTimeout(() => {
        addMessage('assistant', response);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error generating response:', error);
      addMessage('assistant', "I apologize, but I'm having trouble right now. Please try again or contact us directly at partnerships@aiapply.com");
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
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl h-[600px] flex flex-col animate-scale-in">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-primary/10 rounded-full">
              <Bot className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Partnership Assistant</CardTitle>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-muted-foreground">Online</span>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start space-x-2 max-w-[80%]`}>
                    {message.role === 'assistant' && (
                      <div className="p-1.5 bg-primary/10 rounded-full flex-shrink-0 mt-1">
                        <Bot className="h-3 w-3 text-primary" />
                      </div>
                    )}
                    <div
                      className={`p-3 rounded-lg whitespace-pre-wrap ${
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
                    <div className="p-3 bg-muted rounded-lg">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          <div className="p-4 border-t">
            <div className="flex space-x-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                disabled={isLoading}
                className="flex-1"
              />
              <Button 
                onClick={handleSendMessage} 
                disabled={isLoading || !inputValue.trim()}
                size="icon"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {Object.entries(contactInfo).map(([key, value]) => 
                value && (
                  <Badge key={key} variant="secondary" className="text-xs">
                    {key}: {value}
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