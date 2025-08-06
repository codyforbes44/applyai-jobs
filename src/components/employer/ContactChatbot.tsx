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
      content: "Hello! 👋 I'm here to help you learn about our employer partnership program. I'll collect some basic information to connect you with the right team member. \n\nTo get started, could you please share your name and company?",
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

  // Enhanced information extraction with better NLP
  const extractContactInfo = (userMessage: string, currentInfo: typeof contactInfo) => {
    const sanitizedMessage = sanitizeInput(userMessage);
    const lowerMessage = sanitizedMessage.toLowerCase();
    
    // Enhanced email extraction
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const phoneRegex = /(?:\+1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g;
    
    const emailMatches = sanitizedMessage.match(emailRegex);
    const phoneMatches = sanitizedMessage.match(phoneRegex);
    
    // Validate extracted data
    const email = emailMatches?.find(e => validateEmail(e));
    const phone = phoneMatches?.find(p => validatePhone(p));
    
    // Enhanced name extraction patterns
    const namePatterns = [
      /(?:my name is|i'm|i am|name['']?s?|call me)\s+([a-zA-Z\s]{2,40})/i,
      /^([a-zA-Z\s]{2,40})\s+(?:from|at|with|here)/i,
      /hi\s+(?:i'm\s+)?([a-zA-Z\s]{2,40})/i,
      /(?:this is|it's)\s+([a-zA-Z\s]{2,40})/i
    ];
    
    // Enhanced company extraction patterns
    const companyPatterns = [
      /(?:company is|work at|from|with|at|for)\s+([a-zA-Z0-9\s&.,-]{2,60})/i,
      /(?:i work at|employed at|representing)\s+([a-zA-Z0-9\s&.,-]{2,60})/i,
      /(?:i'm from|coming from)\s+([a-zA-Z0-9\s&.,-]{2,60})/i
    ];

    // Job volume extraction
    const volumePatterns = [
      /(?:hire|hiring|recruit|recruiting)\s+(?:about\s+)?(\d+)\s*(?:people|positions|roles|candidates|employees)?(?:\s+per\s+month)?/i,
      /(\d+)\s*(?:hires?|positions?|roles?|openings?)\s*(?:per\s+month|monthly|a\s+month)/i,
      /(?:monthly\s+hiring\s+volume|hiring\s+\d+|need\s+to\s+fill)\s*(?:is\s+)?(\d+)/i,
      /(?:around|about|approximately)\s+(\d+)\s*(?:hires?|positions?)/i
    ];

    // Industry extraction
    const industryKeywords = {
      'technology': ['tech', 'software', 'it', 'saas', 'technology', 'startup', 'ai', 'fintech'],
      'healthcare': ['healthcare', 'medical', 'hospital', 'pharma', 'biotech', 'health'],
      'finance': ['finance', 'banking', 'investment', 'insurance', 'financial'],
      'retail': ['retail', 'ecommerce', 'e-commerce', 'shopping', 'consumer'],
      'manufacturing': ['manufacturing', 'production', 'factory', 'industrial'],
      'education': ['education', 'school', 'university', 'academic', 'learning'],
      'consulting': ['consulting', 'advisory', 'professional services'],
      'real estate': ['real estate', 'property', 'construction', 'development']
    };
    
    let extractedName = currentInfo.name;
    let extractedCompany = currentInfo.company;
    let extractedVolume = currentInfo.jobVolume;
    let extractedIndustry = currentInfo.industry;
    
    // Extract name
    if (!extractedName) {
      for (const pattern of namePatterns) {
        const match = sanitizedMessage.match(pattern);
        if (match?.[1]) {
          const nameCandidate = match[1].trim();
          // Filter out common non-names
          if (!['company', 'from', 'with', 'at', 'here', 'looking', 'interested'].includes(nameCandidate.toLowerCase())) {
            extractedName = nameCandidate;
            break;
          }
        }
      }
    }
    
    // Extract company
    if (!extractedCompany) {
      for (const pattern of companyPatterns) {
        const match = sanitizedMessage.match(pattern);
        if (match?.[1]) {
          const companyCandidate = match[1].trim();
          // Clean up common suffixes and prefixes
          const cleanCompany = companyCandidate
            .replace(/\b(inc|llc|corp|corporation|ltd|limited|co|company)\b\.?/gi, '')
            .trim();
          if (cleanCompany.length > 1) {
            extractedCompany = cleanCompany;
            break;
          }
        }
      }
    }

    // Extract job volume
    if (!extractedVolume) {
      for (const pattern of volumePatterns) {
        const match = sanitizedMessage.match(pattern);
        if (match?.[1]) {
          const volume = parseInt(match[1]);
          if (volume > 0 && volume < 10000) { // Reasonable range
            extractedVolume = `${volume} positions per month`;
            break;
          }
        }
      }
      
      // Handle text-based numbers
      const textNumbers = {
        'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
        'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
        'few': '3-5', 'several': '5-10', 'many': '10+'
      };
      
      for (const [text, num] of Object.entries(textNumbers)) {
        if (lowerMessage.includes(text) && (lowerMessage.includes('hire') || lowerMessage.includes('position'))) {
          extractedVolume = `${num} positions per month`;
          break;
        }
      }
    }

    // Extract industry
    if (!extractedIndustry) {
      for (const [industry, keywords] of Object.entries(industryKeywords)) {
        if (keywords.some(keyword => lowerMessage.includes(keyword))) {
          extractedIndustry = industry;
          break;
        }
      }
    }
    
    return {
      ...currentInfo,
      ...(extractedName && { name: extractedName }),
      ...(extractedCompany && { company: extractedCompany }),
      ...(email && { email }),
      ...(phone && { phone }),
      ...(extractedVolume && { jobVolume: extractedVolume }),
      ...(extractedIndustry && { industry: extractedIndustry })
    };
  };

  // Enhanced response generation with better conversation flow
  const generateResponse = async (userMessage: string) => {
    const updatedInfo = extractContactInfo(userMessage, contactInfo);
    setContactInfo(updatedInfo);

    // Check what information we have and what we still need
    const missingInfo = [];
    if (!updatedInfo.name) missingInfo.push('name');
    if (!updatedInfo.company) missingInfo.push('company');
    if (!updatedInfo.email) missingInfo.push('email');
    if (!updatedInfo.phone) missingInfo.push('phone');
    if (!updatedInfo.jobVolume) missingInfo.push('hiring volume');
    if (!updatedInfo.industry) missingInfo.push('industry');

    // Acknowledge what we received and ask for what we need
    let response = '';
    
    // If we just received some info, acknowledge it
    const newInfo = [];
    if (updatedInfo.name && updatedInfo.name !== contactInfo.name) newInfo.push(`name (${updatedInfo.name})`);
    if (updatedInfo.company && updatedInfo.company !== contactInfo.company) newInfo.push(`company (${updatedInfo.company})`);
    if (updatedInfo.email && updatedInfo.email !== contactInfo.email) newInfo.push(`email (${updatedInfo.email})`);
    if (updatedInfo.phone && updatedInfo.phone !== contactInfo.phone) newInfo.push(`phone (${updatedInfo.phone})`);
    if (updatedInfo.jobVolume && updatedInfo.jobVolume !== contactInfo.jobVolume) newInfo.push(`hiring volume (${updatedInfo.jobVolume})`);
    if (updatedInfo.industry && updatedInfo.industry !== contactInfo.industry) newInfo.push(`industry (${updatedInfo.industry})`);

    if (newInfo.length > 0) {
      response += `Great! I've got your ${newInfo.join(', ')}. `;
    }

    // Generate appropriate next question based on what's missing
    if (missingInfo.length === 0) {
      // All info collected
      setTimeout(() => {
        toast.success("Contact information collected successfully!");
        onClose();
      }, 3000);
      
      return `Perfect! I have all the information I need. Here's what I've collected:

📝 **Contact Summary:**
• **Name:** ${updatedInfo.name}
• **Company:** ${updatedInfo.company}
• **Email:** ${updatedInfo.email}
• **Phone:** ${updatedInfo.phone}
• **Monthly hiring volume:** ${updatedInfo.jobVolume}
• **Industry:** ${updatedInfo.industry}

Our partnership team will reach out within 24 hours to discuss how AI Apply can transform your hiring process. We'll provide you with a custom demo and pricing based on your specific needs.

Thank you for your interest in partnering with us! 🚀`;
    } else if (missingInfo.length === 6) {
      // First interaction - be welcoming
      return "Thank you for your interest in our employer partnership program! To help connect you with the right team member, could you please share your name and company?";
    } else {
      // Ask for the next most important missing info
      if (!updatedInfo.name || !updatedInfo.company) {
        return response + "Could you please provide your full name and company name?";
      } else if (!updatedInfo.email) {
        return response + `Nice to meet you, ${updatedInfo.name}! What's the best email address to reach you at?`;
      } else if (!updatedInfo.phone) {
        return response + "Great! Could you also share your phone number for follow-up calls?";
      } else if (!updatedInfo.jobVolume) {
        return response + "Perfect! How many positions do you typically hire for per month? This helps us recommend the right partnership tier.";
      } else if (!updatedInfo.industry) {
        return response + "Almost done! What industry is your company in? This helps us provide relevant case studies and examples.";
      }
    }
    
    return response + "Is there anything else you'd like to share about your hiring needs?";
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
                    <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>: {
                      key === 'email' ? value.slice(0, 20) + (value.length > 20 ? '...' : '') : 
                      key === 'phone' ? value.slice(0, 15) + (value.length > 15 ? '...' : '') :
                      value.slice(0, 30) + (value.length > 30 ? '...' : '')
                    }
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