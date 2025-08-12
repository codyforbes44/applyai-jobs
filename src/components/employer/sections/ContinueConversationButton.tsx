import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";

interface ContinueConversationButtonProps {
  isVisible: boolean;
  onClick: () => void;
}

export default function ContinueConversationButton({ isVisible, onClick }: ContinueConversationButtonProps) {
  if (!isVisible) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      <div className="text-center">
        <Button 
          onClick={onClick}
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
          size="lg"
        >
          <MessageCircle className="h-5 w-5 mr-2" />
          Continue Conversation
        </Button>
      </div>
    </div>
  );
}