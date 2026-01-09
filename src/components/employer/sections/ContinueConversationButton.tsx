import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { ResponsiveContainer } from "@/components/ui/responsive";

interface ContinueConversationButtonProps {
  isVisible: boolean;
  onClick: () => void;
}

export default function ContinueConversationButton({ isVisible, onClick }: ContinueConversationButtonProps) {
  if (!isVisible) return null;

  return (
    <ResponsiveContainer maxWidth="xl" padding="md" className="pb-12 sm:pb-16">
      <div className="text-center">
        <Button 
          onClick={onClick}
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg min-h-[44px]"
          size="lg"
        >
          <MessageCircle className="h-5 w-5 mr-2" />
          Continue Conversation
        </Button>
      </div>
    </ResponsiveContainer>
  );
}
